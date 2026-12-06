-- Add the documented read-only academic operations role.
-- Additive role expansion; no existing account or learning data is changed.
ALTER TABLE cadas.app_users DROP CONSTRAINT IF EXISTS app_users_role_check;
ALTER TABLE cadas.app_users
  ADD CONSTRAINT app_users_role_check
  CHECK (role IN ('super_admin','admin','academic','teacher','guardian','student'));

CREATE TABLE IF NOT EXISTS cadas.academic_profiles (
  user_id uuid PRIMARY KEY REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  employee_code text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0008_academic_dashboard_role','Read-only academic operations role and profile')
ON CONFLICT (version) DO NOTHING;
