-- CADAS media production registry for Voice Studio app-to-app jobs.
-- Generated media is operator-only until explicitly approved for publication.
CREATE TABLE IF NOT EXISTS cadas.media_generation_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE,
  lesson_code text NOT NULL CHECK (length(lesson_code) BETWEEN 2 AND 100),
  video_code text NOT NULL CHECK (length(video_code) BETWEEN 1 AND 40),
  job_type text NOT NULL CHECK (job_type IN ('tts','voiceover')),
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','generating','generated','reviewing','approved','rejected','failed')),
  source_text text NOT NULL,
  source_sha256 text NOT NULL CHECK (source_sha256 ~ '^[a-f0-9]{64}$'),
  provider text,
  model text,
  voice text,
  asset_url text,
  asset_pathname text,
  asset_sha256 text,
  asset_size_bytes bigint CHECK (asset_size_bytes IS NULL OR asset_size_bytes > 0),
  duration_ms integer CHECK (duration_ms IS NULL OR duration_ms > 0),
  error_code text,
  created_by uuid NOT NULL REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  approved_by uuid REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((status NOT IN ('generated','reviewing','approved') OR
          (asset_url IS NOT NULL AND asset_sha256 ~ '^[a-f0-9]{64}$' AND asset_size_bytes > 0))),
  CHECK ((status <> 'approved') OR (approved_by IS NOT NULL AND approved_at IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS media_generation_jobs_lesson_idx
  ON cadas.media_generation_jobs (lesson_code, video_code, created_at DESC);
CREATE INDEX IF NOT EXISTS media_generation_jobs_status_idx
  ON cadas.media_generation_jobs (status, updated_at DESC);

ALTER TABLE cadas.media_generation_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadas.media_generation_jobs FORCE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON cadas.media_generation_jobs TO cadas_app_runtime;

DROP POLICY IF EXISTS media_jobs_select_privileged ON cadas.media_generation_jobs;
CREATE POLICY media_jobs_select_privileged ON cadas.media_generation_jobs
  FOR SELECT USING (cadas.is_privileged_actor());

DROP POLICY IF EXISTS media_jobs_insert_privileged ON cadas.media_generation_jobs;
CREATE POLICY media_jobs_insert_privileged ON cadas.media_generation_jobs
  FOR INSERT WITH CHECK (
    cadas.is_privileged_actor()
    AND created_by = cadas.current_actor_id()
  );

DROP POLICY IF EXISTS media_jobs_update_privileged ON cadas.media_generation_jobs;
CREATE POLICY media_jobs_update_privileged ON cadas.media_generation_jobs
  FOR UPDATE USING (cadas.is_privileged_actor())
  WITH CHECK (cadas.is_privileged_actor());

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0021_media_generation_jobs', 'Add RLS-protected Voice Studio media job and asset registry')
ON CONFLICT (version) DO NOTHING;
