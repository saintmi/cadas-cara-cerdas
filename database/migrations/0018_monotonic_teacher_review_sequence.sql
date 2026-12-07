-- created_at defaults to transaction_timestamp() and therefore can be identical
-- for several review events written in one transaction. Use a monotonic identity
-- sequence as the authoritative ordering for the append-only review history.
ALTER TABLE cadas.teacher_reviews
  ADD COLUMN IF NOT EXISTS review_sequence bigint GENERATED ALWAYS AS IDENTITY;

CREATE UNIQUE INDEX IF NOT EXISTS teacher_reviews_review_sequence_key
  ON cadas.teacher_reviews(review_sequence);

CREATE INDEX IF NOT EXISTS teacher_reviews_submission_sequence_idx
  ON cadas.teacher_reviews(submission_id, review_sequence DESC);

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0018_monotonic_teacher_review_sequence', 'Add monotonic sequence for deterministic latest teacher review')
ON CONFLICT (version) DO NOTHING;
