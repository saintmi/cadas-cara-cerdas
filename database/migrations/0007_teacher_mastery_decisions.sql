-- Teacher-owned final mastery decision history
-- Migration: 0007_teacher_mastery_decisions
CREATE TABLE IF NOT EXISTS cadas.mastery_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  competency_id uuid NOT NULL REFERENCES cadas.competencies(id) ON DELETE RESTRICT,
  teacher_user_id uuid NOT NULL REFERENCES cadas.teacher_profiles(user_id) ON DELETE RESTRICT,
  decision text NOT NULL CHECK (decision IN ('teacher_confirmed','developing')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mastery_decisions_student_competency
  ON cadas.mastery_decisions(student_user_id,competency_id,created_at DESC);

INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0007_teacher_mastery_decisions',
        'Auditable teacher-owned final competency mastery decisions')
ON CONFLICT (version) DO NOTHING;
