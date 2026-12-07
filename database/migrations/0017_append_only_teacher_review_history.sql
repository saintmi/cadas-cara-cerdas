-- Teacher review records are append-only audit events. A teacher must be able to
-- revisit a submission after needs_follow_up and record a later decision without
-- overwriting the original review. Latest decision is resolved by created_at/id.
ALTER TABLE cadas.teacher_reviews
  DROP CONSTRAINT IF EXISTS teacher_reviews_submission_teacher_key;

CREATE INDEX IF NOT EXISTS teacher_reviews_submission_latest_idx
  ON cadas.teacher_reviews(submission_id, created_at DESC, id DESC);

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0017_append_only_teacher_review_history', 'Allow append-only teacher review revisions and index latest decision')
ON CONFLICT (version) DO NOTHING;
