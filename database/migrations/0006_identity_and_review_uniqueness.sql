-- CADAS identity and review uniqueness safeguards
-- Migration: 0006_identity_and_review_uniqueness
CREATE UNIQUE INDEX IF NOT EXISTS student_profiles_student_code_lower_key
  ON cadas.student_profiles (lower(student_code))
  WHERE student_code IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS app_users_email_lower_key
  ON cadas.app_users (lower(email))
  WHERE email IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname='teacher_reviews_submission_teacher_key'
       AND conrelid='cadas.teacher_reviews'::regclass
  ) THEN
    ALTER TABLE cadas.teacher_reviews
      ADD CONSTRAINT teacher_reviews_submission_teacher_key
      UNIQUE (submission_id, teacher_user_id);
  END IF;
END $$;

INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0006_identity_and_review_uniqueness',
        'Case-insensitive identity uniqueness and per-teacher review uniqueness')
ON CONFLICT (version) DO NOTHING;
