-- CADAS MVLA baseline schema
-- Migration: 0001_initial_learning_core
-- Additive, rerunnable baseline. No existing user data is dropped.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE SCHEMA IF NOT EXISTS cadas;

CREATE TABLE IF NOT EXISTS cadas.app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_provider text NOT NULL,
  auth_subject text NOT NULL,
  email text,
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (auth_provider, auth_subject)
);

CREATE TABLE IF NOT EXISTS cadas.student_profiles (
  user_id uuid PRIMARY KEY REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  student_code text UNIQUE,
  date_of_birth date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.teacher_profiles (
  user_id uuid PRIMARY KEY REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  employee_code text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.guardian_profiles (
  user_id uuid PRIMARY KEY REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  phone text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.guardian_students (
  guardian_user_id uuid NOT NULL REFERENCES cadas.guardian_profiles(user_id) ON DELETE RESTRICT,
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  relationship text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (guardian_user_id, student_user_id)
);

CREATE TABLE IF NOT EXISTS cadas.subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  program_type text NOT NULL CHECK (program_type IN ('regular','tka','other')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.academic_levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  education_level text NOT NULL CHECK (education_level IN ('SD','SMP','SMA','OTHER')),
  grade smallint NOT NULL CHECK (grade BETWEEN 1 AND 12),
  UNIQUE (education_level, grade)
);
CREATE TABLE IF NOT EXISTS cadas.academic_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  starts_on date,
  ends_on date,
  CHECK (ends_on IS NULL OR starts_on IS NULL OR ends_on >= starts_on)
);
CREATE TABLE IF NOT EXISTS cadas.competencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  subject_id uuid NOT NULL REFERENCES cadas.subjects(id) ON DELETE RESTRICT,
  academic_level_id uuid REFERENCES cadas.academic_levels(id) ON DELETE RESTRICT,
  parent_id uuid REFERENCES cadas.competencies(id) ON DELETE RESTRICT,
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cadas.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  program_id uuid NOT NULL REFERENCES cadas.programs(id) ON DELETE RESTRICT,
  subject_id uuid NOT NULL REFERENCES cadas.subjects(id) ON DELETE RESTRICT,
  academic_level_id uuid NOT NULL REFERENCES cadas.academic_levels(id) ON DELETE RESTRICT,
  academic_term_id uuid REFERENCES cadas.academic_terms(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('draft','active','completed','archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.class_members (
  class_id uuid NOT NULL REFERENCES cadas.classes(id) ON DELETE RESTRICT,
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  joined_at timestamptz NOT NULL DEFAULT now(),
  left_at timestamptz,
  PRIMARY KEY (class_id, student_user_id),
  CHECK (left_at IS NULL OR left_at >= joined_at)
);
CREATE TABLE IF NOT EXISTS cadas.class_teachers (
  class_id uuid NOT NULL REFERENCES cadas.classes(id) ON DELETE RESTRICT,
  teacher_user_id uuid NOT NULL REFERENCES cadas.teacher_profiles(user_id) ON DELETE RESTRICT,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (class_id, teacher_user_id)
);
CREATE TABLE IF NOT EXISTS cadas.class_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES cadas.classes(id) ON DELETE RESTRICT,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  delivery_mode text NOT NULL CHECK (delivery_mode IN ('online','offline')),
  location text,
  CHECK (ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS cadas.learning_packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_code text NOT NULL UNIQUE,
  subject_id uuid NOT NULL REFERENCES cadas.subjects(id) ON DELETE RESTRICT,
  academic_level_id uuid NOT NULL REFERENCES cadas.academic_levels(id) ON DELETE RESTRICT,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.package_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id uuid NOT NULL REFERENCES cadas.learning_packages(id) ON DELETE RESTRICT,
  version text NOT NULL,
  package_type text NOT NULL CHECK (package_type IN ('core_learning','game_practice','teacher_test','mastery','reinforcement_bridge')),
  manifest jsonb NOT NULL,
  content_uri text,
  content_sha256 text,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft','review','approved','published','retired')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (package_id, version),
  CHECK ((publication_status <> 'published') OR published_at IS NOT NULL)
);
CREATE TABLE IF NOT EXISTS cadas.package_competencies (
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  competency_id uuid NOT NULL REFERENCES cadas.competencies(id) ON DELETE RESTRICT,
  is_primary boolean NOT NULL DEFAULT false,
  PRIMARY KEY (package_version_id, competency_id)
);

CREATE TABLE IF NOT EXISTS cadas.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id uuid NOT NULL REFERENCES cadas.classes(id) ON DELETE RESTRICT,
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  title text NOT NULL,
  available_at timestamptz,
  due_at timestamptz,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','scheduled','available','closed','cancelled')),
  created_by uuid NOT NULL REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (due_at IS NULL OR available_at IS NULL OR due_at >= available_at)
);
CREATE TABLE IF NOT EXISTS cadas.assignment_targets (
  assignment_id uuid NOT NULL REFERENCES cadas.assignments(id) ON DELETE RESTRICT,
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  PRIMARY KEY (assignment_id, student_user_id)
);
CREATE TABLE IF NOT EXISTS cadas.learning_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid NOT NULL REFERENCES cadas.assignments(id) ON DELETE RESTRICT,
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','submitted','assessed','completed','needs_teacher_review')),
  started_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  client_resume_state jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE IF NOT EXISTS cadas.learning_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL UNIQUE,
  session_id uuid NOT NULL REFERENCES cadas.learning_sessions(id) ON DELETE RESTRICT,
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  event_type text NOT NULL,
  occurred_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  payload jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE TABLE IF NOT EXISTS cadas.answer_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES cadas.learning_sessions(id) ON DELETE RESTRICT,
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  question_id text NOT NULL,
  attempt_no integer NOT NULL CHECK (attempt_no > 0),
  idempotency_key text NOT NULL UNIQUE,
  response jsonb NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, question_id, attempt_no)
);
CREATE TABLE IF NOT EXISTS cadas.assessment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES cadas.answer_submissions(id) ON DELETE RESTRICT,
  evaluator_type text NOT NULL CHECK (evaluator_type IN ('deterministic','rubric','ai_assisted','teacher')),
  evaluator_version text,
  score numeric(8,3),
  outcome text NOT NULL CHECK (outcome IN ('correct','partially_correct','incorrect','unverified','needs_review')),
  confidence numeric(5,4) CHECK (confidence IS NULL OR confidence BETWEEN 0 AND 1),
  rationale jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.teacher_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_result_id uuid REFERENCES cadas.assessment_results(id) ON DELETE RESTRICT,
  submission_id uuid NOT NULL REFERENCES cadas.answer_submissions(id) ON DELETE RESTRICT,
  teacher_user_id uuid NOT NULL REFERENCES cadas.teacher_profiles(user_id) ON DELETE RESTRICT,
  decision text NOT NULL CHECK (decision IN ('confirmed','corrected','needs_follow_up')),
  corrected_score numeric(8,3),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS cadas.student_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_user_id uuid NOT NULL REFERENCES cadas.student_profiles(user_id) ON DELETE RESTRICT,
  competency_id uuid NOT NULL REFERENCES cadas.competencies(id) ON DELETE RESTRICT,
  status text NOT NULL CHECK (status IN ('not_started','in_progress','developing','ready_for_review','teacher_confirmed')),
  evidence_count integer NOT NULL DEFAULT 0 CHECK (evidence_count >= 0),
  last_evidence_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_user_id, competency_id)
);
CREATE TABLE IF NOT EXISTS cadas.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_class_members_student ON cadas.class_members(student_user_id);
CREATE INDEX IF NOT EXISTS idx_class_teachers_teacher ON cadas.class_teachers(teacher_user_id);
CREATE INDEX IF NOT EXISTS idx_assignments_class_status ON cadas.assignments(class_id, status);
CREATE INDEX IF NOT EXISTS idx_sessions_student_activity ON cadas.learning_sessions(student_user_id, last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_events_session_time ON cadas.learning_events(session_id, occurred_at);
CREATE INDEX IF NOT EXISTS idx_events_student_type ON cadas.learning_events(student_user_id, event_type, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_session_question ON cadas.answer_submissions(session_id, question_id, attempt_no);
CREATE INDEX IF NOT EXISTS idx_assessment_submission ON cadas.assessment_results(submission_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_progress_student_status ON cadas.student_progress(student_user_id, status);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON cadas.audit_logs(entity_type, entity_id, created_at DESC);


-- Migration ledger: record applied schema version.
CREATE TABLE IF NOT EXISTS cadas.schema_migrations (
  version text PRIMARY KEY,
  description text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO cadas.schema_migrations (version, description)
VALUES ('0001_initial_learning_core', 'Initial CADAS MVLA learning schema')
ON CONFLICT (version) DO NOTHING;
