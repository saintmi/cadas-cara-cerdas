-- CADAS first-login policy for adult accounts
-- Migration: 0004_account_password_onboarding
ALTER TABLE cadas.app_users
  ADD COLUMN IF NOT EXISTS must_change_password boolean NOT NULL DEFAULT false;

UPDATE cadas.app_users au
   SET must_change_password = sp.must_change_password
  FROM cadas.student_profiles sp
 WHERE sp.user_id = au.id
   AND sp.must_change_password = true;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0004_account_password_onboarding', 'Unified first-login password change flag')
ON CONFLICT (version) DO NOTHING;
