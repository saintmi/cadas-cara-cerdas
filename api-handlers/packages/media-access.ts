import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { issueSignedToken, presignUrl } from "@vercel/blob";
import { z } from "zod";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

const querySchema = z.object({
  packageCode: z.string().trim().min(3).max(80).regex(/^[A-Za-z0-9_-]+$/),
  version: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9._-]+$/),
  sha256: z.string().trim().toLowerCase().regex(/^[a-f0-9]{64}$/),
});
const SIGNED_URL_TTL_MS = 2 * 60 * 1000;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function pathnameFor(input: z.infer<typeof querySchema>): string {
  return `cadas/packages/${input.packageCode}/${input.version}/media/${input.sha256}.mp4`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });

  const parsed = querySchema.safeParse({
    packageCode: first(req.query.packageCode),
    version: first(req.query.version),
    sha256: first(req.query.sha256),
  });
  if (!parsed.success) return res.status(400).json({ error: "invalid_media_reference" });

  const storeId = process.env.CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID?.trim();
  if (!storeId) return res.status(503).json({ error: "private_package_storage_not_configured" });

  try {
    return await withActor(actor, async (client) => {
      const result = await client.query(
        `SELECT pv.id, pv.publication_status, pv.trial_safety_status,
                EXISTS (
                  SELECT 1
                    FROM cadas.assignments a
                    JOIN cadas.class_members cm ON cm.class_id=a.class_id
                   WHERE a.package_version_id=pv.id
                     AND cm.student_user_id=$3
                     AND cm.left_at IS NULL
                     AND a.status='available'
                     AND (a.available_at IS NULL OR a.available_at <= now())
                     AND (a.due_at IS NULL OR a.due_at >= now())
                     AND (
                       NOT EXISTS (SELECT 1 FROM cadas.assignment_targets t WHERE t.assignment_id=a.id)
                       OR EXISTS (SELECT 1 FROM cadas.assignment_targets t
                                   WHERE t.assignment_id=a.id AND t.student_user_id=$3)
                     )
                ) AS student_assignment_access,
                EXISTS (
                  SELECT 1
                    FROM cadas.assignments a
                    JOIN cadas.class_teachers ct ON ct.class_id=a.class_id
                   WHERE a.package_version_id=pv.id
                     AND ct.teacher_user_id=$3
                     AND a.status='available'
                     AND (a.available_at IS NULL OR a.available_at <= now())
                     AND (a.due_at IS NULL OR a.due_at >= now())
                ) AS teacher_assignment_access,
                EXISTS (
                  SELECT 1
                    FROM cadas.package_trial_reviewers r
                    JOIN cadas.package_trial_access ta
                      ON ta.package_version_id=pv.id
                     AND ta.reviewer_user_id=r.user_id
                   WHERE r.user_id=$3
                     AND r.enabled=true
                     AND r.trial_role=CASE WHEN $4='teacher' THEN 'trial_teacher'
                                           WHEN $4='student' THEN 'trial_student'
                                           ELSE 'no_matching_trial_role' END
                     AND lower(ta.artifact_sha256)=lower(pv.content_sha256)
                ) AS trial_reviewer_access
           FROM cadas.package_versions pv
           JOIN cadas.learning_packages lp ON lp.id=pv.package_id
          WHERE lp.package_code=$1 AND pv.version=$2
          LIMIT 1`,
        [parsed.data.packageCode, parsed.data.version, actor.appUserId, actor.role],
      );
      if (!result.rowCount) return res.status(404).json({ error: "package_media_not_found" });
      const row = result.rows[0] as {
        publication_status: string;
        trial_safety_status: string | null;
        student_assignment_access: boolean;
        teacher_assignment_access: boolean;
        trial_reviewer_access: boolean;
      };

      const privileged = ["super_admin", "admin", "academic"].includes(actor.role);
      const trialReady = row.publication_status === "trial_available" &&
        row.trial_safety_status === "safe" &&
        (privileged || ((actor.role === "teacher" || actor.role === "student") && row.trial_reviewer_access));
      const publishedAccess = row.publication_status === "published" &&
        (privileged ||
          (actor.role === "student" && row.student_assignment_access) ||
          (actor.role === "teacher" && row.teacher_assignment_access));

      if (!trialReady && !publishedAccess) {
        return res.status(403).json({ error: "package_media_access_denied" });
      }

      const pathname = pathnameFor(parsed.data);
      const validUntil = Date.now() + SIGNED_URL_TTL_MS;
      const token = await issueSignedToken({
        storeId,
        pathname,
        operations: ["get"],
        validUntil,
      });
      const signed = await presignUrl(token, {
        pathname,
        operation: "get",
        access: "private",
        validUntil,
        useCache: false,
      });
      res.setHeader("Location", signed.presignedUrl);
      res.setHeader("Referrer-Policy", "no-referrer");
      return res.status(302).end();
    });
  } catch {
    return res.status(503).json({ error: "package_media_delivery_failed" });
  }
}
