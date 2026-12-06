-- Private scoring rubrics are server-side only; student manifests remain answer-key free.
CREATE TABLE IF NOT EXISTS cadas.assessment_rubrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  question_id text NOT NULL,
  rubric jsonb NOT NULL,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(package_version_id, question_id, version),
  CHECK (jsonb_typeof(rubric)='object')
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_assessment_rubrics_active
  ON cadas.assessment_rubrics(package_version_id,question_id) WHERE active;
ALTER TABLE cadas.assessment_results
  ADD COLUMN IF NOT EXISTS max_score numeric(8,3),
  ADD COLUMN IF NOT EXISTS rubric_version integer;
CREATE INDEX IF NOT EXISTS idx_assessment_rubrics_package
  ON cadas.assessment_rubrics(package_version_id,question_id) WHERE active;
INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0009_private_assessment_rubrics','Private versioned answer rubrics and assessment score bounds')
ON CONFLICT(version) DO NOTHING;
