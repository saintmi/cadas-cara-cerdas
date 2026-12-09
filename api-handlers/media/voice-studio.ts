import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { createHash, randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const generateSchema = z.object({
  idempotencyKey: z.string().uuid(),
  lessonCode: z.string().trim().min(2).max(100).regex(/^[A-Za-z0-9._/-]+$/),
  videoCode: z.string().trim().min(1).max(40).regex(/^[A-Za-z0-9_-]+$/),
  jobType: z.enum(["tts", "voiceover"]),
  sourceText: z.string().trim().min(1).max(30_000),
  model: z.string().trim().min(1).max(100).optional(),
  voice: z.string().trim().min(1).max(80).default("Charon"),
  credentialSlot: z.number().int().min(1).max(152).optional(),
});

const decisionSchema = z.object({
  jobId: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
});

type JobRow = {
  id: string;
  status: string;
  asset_url: string | null;
  asset_sha256: string | null;
  asset_size_bytes: number | null;
  voice: string | null;
  model: string | null;
  provider: string | null;
  lesson_code: string;
  video_code: string;
  source_sha256: string;
  job_type: string;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (!["super_admin", "admin", "academic"].includes(actor.role)) {
    return res.status(403).json({ error: "forbidden" });
  }

  if (req.method === "GET") {
    const id = typeof req.query.id === "string" ? req.query.id : null;
    return withActor(actor, async (client) => {
      if (id) {
        const result = await client.query(
          "SELECT id, lesson_code, video_code, job_type, status, provider, model, voice, asset_url, asset_sha256, asset_size_bytes, duration_ms, error_code, created_at, updated_at, approved_at FROM cadas.media_generation_jobs WHERE id=$1",
          [id],
        );
        if (!result.rowCount) return res.status(404).json({ error: "job_not_found" });
        return res.status(200).json({ job: result.rows[0] });
      }
      const result = await client.query(
        "SELECT id, lesson_code, video_code, job_type, status, provider, model, voice, asset_url, asset_sha256, asset_size_bytes, duration_ms, error_code, created_at, updated_at, approved_at FROM cadas.media_generation_jobs ORDER BY created_at DESC LIMIT 50",
      );
      return res.status(200).json({ jobs: result.rows });
    });
  }

  if (req.method === "PATCH") {
    const parsed = decisionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "invalid_input" });
    return withActor(actor, async (client) => {
      const result = await client.query(
        `UPDATE cadas.media_generation_jobs
            SET status=$2,
                approved_by=CASE WHEN $2='approved' THEN $3::uuid ELSE NULL END,
                approved_at=CASE WHEN $2='approved' THEN now() ELSE NULL END,
                updated_at=now()
          WHERE id=$1 AND status IN ('generated','reviewing')
            AND asset_url IS NOT NULL AND asset_sha256 ~ '^[a-f0-9]{64}$'
          RETURNING id, status, asset_url, asset_sha256, approved_at`,
        [parsed.data.jobId, parsed.data.decision, actor.appUserId],
      );
      if (!result.rowCount) return res.status(409).json({ error: "job_not_reviewable" });
      await client.query(
        "INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,$2,'media_generation_job',$3,$4::jsonb)",
        [actor.appUserId, parsed.data.decision === "approved" ? "media.approved" : "media.rejected", parsed.data.jobId, JSON.stringify({ source: "voice_studio" })],
      );
      return res.status(200).json({ job: result.rows[0] });
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST, PATCH");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "invalid_input", details: z.flattenError(parsed.error) });
  const input = parsed.data;
  const baseUrl = process.env.CADAS_VOICE_STUDIO_URL?.trim().replace(/\/+$/, "");
  const serviceToken = process.env.CADAS_VOICE_STUDIO_TOKEN;
  const protectionBypass = process.env.CADAS_VOICE_STUDIO_BYPASS;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (!baseUrl || !serviceToken || !protectionBypass) {
    return res.status(503).json({ error: "voice_studio_service_not_configured" });
  }
  if (!blobToken) return res.status(503).json({ error: "media_storage_not_configured" });

  const sourceSha256 = createHash("sha256").update(input.sourceText, "utf8").digest("hex");
  const jobId = randomUUID();
  const created = await withActor(actor, async (client) => {
    const existing = await client.query(
      "SELECT id, status, asset_url, asset_sha256, asset_size_bytes, voice, model, provider, lesson_code, video_code, source_sha256, job_type FROM cadas.media_generation_jobs WHERE idempotency_key=$1",
      [input.idempotencyKey],
    );
    if (existing.rowCount) return { existing: existing.rows[0] as JobRow };
    const inserted = await client.query(
      `INSERT INTO cadas.media_generation_jobs
        (id, idempotency_key, lesson_code, video_code, job_type, status, source_text, source_sha256, model, voice, created_by)
       VALUES ($1,$2,$3,$4,$5,'generating',$6,$7,$8,$9,$10)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id`,
      [jobId, input.idempotencyKey, input.lessonCode, input.videoCode, input.jobType, input.sourceText, sourceSha256, input.model ?? null, input.voice, actor.appUserId],
    );
    if (!inserted.rowCount) {
      const retry = await client.query(
        "SELECT id, status, asset_url, asset_sha256, asset_size_bytes, voice, model, provider, lesson_code, video_code, source_sha256, job_type FROM cadas.media_generation_jobs WHERE idempotency_key=$1",
        [input.idempotencyKey],
      );
      return { existing: retry.rows[0] as JobRow };
    }
    return { id: jobId };
  });

  if ("existing" in created) {
    const existing = created.existing;
    if (!existing) return res.status(409).json({ error: "idempotency_key_conflict" });
    if (existing.source_sha256 !== sourceSha256 || existing.lesson_code !== input.lessonCode ||
        existing.video_code !== input.videoCode || existing.job_type !== input.jobType ||
        (input.model && existing.model && existing.model !== input.model) ||
        (existing.voice && existing.voice !== input.voice) || existing.status === "failed") {
      return res.status(409).json({ error: "idempotency_key_conflict", jobId: existing.id, status: existing.status });
    }
    if (existing.status === "generated" || existing.status === "approved") {
      return res.status(200).json({ job: existing, reused: true });
    }
    return res.status(409).json({ error: "idempotency_key_already_used", jobId: existing.id, status: existing.status });
  }

  try {
    const endpoint = input.jobType === "voiceover" ? "/api/voiceover" : "/api/tts";
    const requestBody = input.jobType === "voiceover"
      ? { srtText: input.sourceText, model: input.model, voice: input.voice, credentialSlot: input.credentialSlot }
      : { text: input.sourceText, model: input.model, voice: input.voice, credentialSlot: input.credentialSlot };
    const response = await fetch(baseUrl + endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-cadas-automation-token": serviceToken,
        "x-vercel-protection-bypass": protectionBypass,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(280_000),
    });
    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({})) as { error?: string };
      throw Object.assign(new Error(errorBody.error || "voice_studio_generation_failed"), { status: response.status });
    }

    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 44 || bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE") {
      throw new Error("voice_studio_returned_invalid_wav");
    }
    const checksum = createHash("sha256").update(bytes).digest("hex");
    const expectedChecksum = response.headers.get("x-cadas-asset-sha256");
    if (!expectedChecksum || checksum !== expectedChecksum) throw new Error("voice_studio_checksum_mismatch");

    const provider = response.headers.get("x-tts-provider") || "gemini";
    const model = response.headers.get("x-tts-model") || input.model || null;
    const voice = response.headers.get("x-tts-voice") || input.voice;
    const durationHeader = input.jobType === "voiceover"
      ? response.headers.get("x-tts-total-duration-ms")
      : null;
    const durationMs = durationHeader && /^\d+$/.test(durationHeader) ? Number(durationHeader) : null;
    const pathname = `cadas/media/voice-studio/${input.lessonCode}/${input.videoCode}/${jobId}.wav`;
    const blob = await put(pathname, bytes, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: false,
      contentType: "audio/wav",
      token: blobToken,
    });

    const job = await withActor(actor, async (client) => {
      const result = await client.query(
        `UPDATE cadas.media_generation_jobs
            SET status='generated', provider=$2, model=$3, voice=$4,
                asset_url=$5, asset_pathname=$6, asset_sha256=$7,
                asset_size_bytes=$8, duration_ms=$9, updated_at=now()
          WHERE id=$1 AND status='generating'
          RETURNING id, lesson_code, video_code, job_type, status, provider, model, voice,
                    asset_url, asset_sha256, asset_size_bytes, duration_ms, created_at`,
        [jobId, provider, model, voice, blob.url, blob.pathname, checksum, bytes.length, durationMs],
      );
      await client.query(
        "INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,'media.generated','media_generation_job',$2,$3::jsonb)",
        [actor.appUserId, jobId, JSON.stringify({ jobType: input.jobType, provider, model, voice, assetSha256: checksum, assetSizeBytes: bytes.length })],
      );
      return result.rows[0];
    });
    return res.status(201).json({ job });
  } catch (error) {
    const status = error && typeof error === "object" && "status" in error ? Number((error as { status: unknown }).status) : 502;
    const safeCode = error instanceof Error ? error.message.slice(0, 160) : "voice_studio_generation_failed";
    await withActor(actor, async (client) => {
      await client.query(
        "UPDATE cadas.media_generation_jobs SET status='failed', error_code=$2, updated_at=now() WHERE id=$1 AND status='generating'",
        [jobId, safeCode],
      );
      await client.query(
        "INSERT INTO cadas.audit_logs(actor_user_id,action,entity_type,entity_id,metadata) VALUES($1,'media.generation_failed','media_generation_job',$2,$3::jsonb)",
        [actor.appUserId, jobId, JSON.stringify({ errorCode: safeCode })],
      );
    });
    return res.status(status >= 400 && status < 500 ? status : 502).json({ error: "media_generation_failed", jobId, detail: safeCode });
  }
}
