-- Ensure one resumable learning session per student and assignment.
-- Migration: 0005_unique_assignment_student_session
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
     WHERE conname='learning_sessions_assignment_student_key'
       AND conrelid='cadas.learning_sessions'::regclass
  ) THEN
    ALTER TABLE cadas.learning_sessions
      ADD CONSTRAINT learning_sessions_assignment_student_key
      UNIQUE (assignment_id, student_user_id);
  END IF;
END $$;

INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0005_unique_assignment_student_session',
        'One resumable session per student and assignment')
ON CONFLICT (version) DO NOTHING;
