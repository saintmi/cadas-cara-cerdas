import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { z } from "zod";
import { pool } from "../../src/lib/auth.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";
import { validateCanonicalManifest } from "../../src/lib/learning-contract.js";

function stableJson(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(stableJson).join(",") + "]";
  if (value && typeof value === "object") {
    const entries = Object.entries(value).sort(([a],[b]) => a.localeCompare(b));
    return "{" + entries.map(([key,item]) => JSON.stringify(key) + ":" + stableJson(item)).join(",") + "}";
  }
  return JSON.stringify(value) ?? "null";
}

const schema = z.object({
  sessionId: z.string().uuid(),
  drafts: z.record(z.string().trim().min(1).max(160), z.unknown()).refine(value => Object.keys(value).length <= 500),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (actor.role !== "student") return res.status(403).json({ error: "student_only" });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
  const serialized = JSON.stringify(parsed.data.drafts);
  if (Buffer.byteLength(serialized, "utf8") > 100_000) return res.status(413).json({ error: "checkpoint_too_large" });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const session = await client.query(
      `SELECT ls.id,ls.status,ls.client_resume_state,pv.manifest
         FROM cadas.learning_sessions ls
         JOIN cadas.package_versions pv ON pv.id=ls.package_version_id
        WHERE ls.id=$1 AND ls.student_user_id=$2
        FOR UPDATE OF ls`,
      [parsed.data.sessionId,actor.appUserId],
    );
    if (!session.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "session_not_found" });
    }
    if (session.rows[0].status !== "in_progress") {
      const savedDrafts = session.rows[0].client_resume_state?.drafts ?? {};
      if (session.rows[0].status === "submitted" && stableJson(savedDrafts) === stableJson(parsed.data.drafts)) {
        await client.query("COMMIT");
        return res.status(200).json({ saved: true, duplicate: true, draftCount: Object.keys(parsed.data.drafts).length });
      }
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "session_not_accepting_checkpoints" });
    }
    const manifest = validateCanonicalManifest(session.rows[0].manifest);
    if (!manifest.success) {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "session_manifest_invalid" });
    }
    const allowedQuestions = new Set(manifest.data.questions.map(question => question.id));
    if (Object.keys(parsed.data.drafts).some(questionId => !allowedQuestions.has(questionId))) {
      await client.query("ROLLBACK");
      return res.status(422).json({ error: "unknown_checkpoint_question" });
    }
    await client.query(
      `UPDATE cadas.learning_sessions
          SET client_resume_state=jsonb_set(
                COALESCE(client_resume_state,'{}'::jsonb),
                '{drafts}',$2::jsonb,true
              ),
              last_activity_at=now()
        WHERE id=$1`,
      [parsed.data.sessionId,serialized],
    );
    await client.query("COMMIT");
    return res.status(200).json({ saved: true, draftCount: Object.keys(parsed.data.drafts).length });
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    return res.status(500).json({ error: "checkpoint_save_failed" });
  } finally {
    client.release();
  }
}
