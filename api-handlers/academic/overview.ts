import type { VercelRequest, VercelResponse } from "../../src/lib/vercel-types.js";
import { withActor } from "../../src/lib/app-db.js";
import { getCadasActor, toRequestHeaders } from "../../src/lib/server-auth.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "method_not_allowed" });
  }
  const actor = await getCadasActor(toRequestHeaders(req.headers));
  if (!actor) return res.status(401).json({ error: "unauthorized" });
  if (actor.role !== "academic") return res.status(403).json({ error: "academic_only" });

  return withActor(actor, async (client) => {
    const [people, classes, packages, submissions, progress, competencies] = await Promise.all([
      client.query(
        `SELECT
           COUNT(*) FILTER (WHERE role='student' AND status='active')::int AS active_students,
           COUNT(*) FILTER (WHERE role='teacher' AND status='active')::int AS active_teachers
         FROM cadas.app_users`,
      ),
      client.query(
        `SELECT COUNT(*)::int AS active_classes
           FROM cadas.classes WHERE status='active'`,
      ),
      client.query(
        `SELECT publication_status,COUNT(*)::int AS total
           FROM cadas.package_versions GROUP BY publication_status ORDER BY publication_status`,
      ),
      client.query(
        `SELECT COUNT(*)::int AS pending_submissions
           FROM cadas.answer_submissions s
           LEFT JOIN LATERAL (
             SELECT decision FROM cadas.teacher_reviews tr
              WHERE tr.submission_id=s.id
              ORDER BY tr.review_sequence DESC LIMIT 1
           ) latest ON true
          WHERE latest.decision IS NULL OR latest.decision='needs_follow_up'`,
      ),
      client.query(
        `SELECT
           COUNT(*) FILTER (WHERE status='ready_for_review')::int AS awaiting_mastery_review,
           COUNT(*) FILTER (WHERE status='teacher_confirmed')::int AS teacher_confirmed,
           COUNT(*) FILTER (WHERE status='developing')::int AS developing
         FROM cadas.student_progress`,
      ),
      client.query(`SELECT COUNT(*)::int AS active_competencies FROM cadas.competencies`),
    ]);
  
    return res.status(200).json({
      overview: {
        ...people.rows[0],
        ...classes.rows[0],
        ...submissions.rows[0],
        ...progress.rows[0],
        ...competencies.rows[0],
        packageStatuses: packages.rows,
      },
      generatedAt: new Date().toISOString(),
    });
  });
}
