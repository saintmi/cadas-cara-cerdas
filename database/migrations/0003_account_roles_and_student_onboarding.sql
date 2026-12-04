-- CADAS account roles and student first-login policy
-- Migration: 0003_account_roles_and_student_onboarding
-- Additive changes only.

ALTER TABLE cadas.app_users
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'student';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'app_users_role_check'
      AND conrelid = 'cadas.app_users'::regclass
  ) THEN
    ALTER TABLE cadas.app_users
      ADD CONSTRAINT app_users_role_check
      CHECK (role IN ('super_admin','admin','teacher','guardian','student'));
  END IF;
END $$;

ALTER TABLE cadas.student_profiles
  ADD COLUMN IF NOT EXISTS must_change_password boolean NOT NULL DEFAULT true;

CREATE INDEX IF NOT EXISTS idx_app_users_role_status
  ON cadas.app_users(role, status);

CREATE TABLE IF NOT EXISTS cadas.account_provisioning_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  created_by uuid NOT NULL REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  target_class_id uuid REFERENCES cadas.classes(id) ON DELETE RESTRICT,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0003_account_roles_and_student_onboarding',
        'CADAS roles and student first-login password policy')
ON CONFLICT (version) DO NOTHING;
