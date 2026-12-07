-- CADAS P0 hardening: safe Better Auth identity resolution and class-scoped provisioning.
-- Apply after 0011_private_assessment_executor.sql. Idempotent by design.

-- The auth pool must never query cadas.app_users directly. This function exposes only the
-- minimum identity tuple needed to establish an application actor and is callable by the
-- restricted runtime role. It is SECURITY DEFINER because app_users is FORCE RLS protected.
CREATE OR REPLACE FUNCTION cadas.resolve_auth_actor(p_auth_subject text)
RETURNS TABLE (
  app_user_id uuid,
  display_name text,
  role text,
  status text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, cadas
SET row_security = off
AS $function$
  SELECT au.id, au.display_name, au.role, au.status
    FROM cadas.app_users au
   WHERE au.auth_provider = 'better-auth'
     AND au.auth_subject = p_auth_subject
   LIMIT 1
$function$;

REVOKE ALL ON FUNCTION cadas.resolve_auth_actor(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.resolve_auth_actor(text) TO cadas_app_runtime;

-- A teacher may provision a student only within a class they actually teach. The
-- provisioning endpoint sets this transaction-local class id after checking the active
-- class; class_members INSERT has its own independent class_teachers policy.
DROP POLICY IF EXISTS p0_insert_app_users ON cadas.app_users;
CREATE POLICY p0_insert_app_users ON cadas.app_users FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (
      cadas.current_actor_role() = 'teacher'
      AND role = 'student'
      AND NULLIF(current_setting('cadas.provisioning_class_id', true), '') IS NOT NULL
      AND cadas.can_access_class(
        NULLIF(current_setting('cadas.provisioning_class_id', true), '')::uuid
      )
    )
  );

DROP POLICY IF EXISTS p0_insert_student_profiles ON cadas.student_profiles;
CREATE POLICY p0_insert_student_profiles ON cadas.student_profiles FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (
      cadas.current_actor_role() = 'teacher'
      AND NULLIF(current_setting('cadas.provisioning_class_id', true), '') IS NOT NULL
      AND cadas.can_access_class(
        NULLIF(current_setting('cadas.provisioning_class_id', true), '')::uuid
      )
    )
  );

-- Reassert that no runtime application role can delete identities or profiles.
REVOKE DELETE ON cadas.app_users, cadas.student_profiles FROM cadas_app_runtime;

-- Fail closed for every current application table, including tables added after 0010's
-- explicit inventory. A newly introduced cadas.* table must never silently bypass RLS.
DO $rls$
DECLARE
  target_table text;
BEGIN
  FOR target_table IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'cadas'
  LOOP
    EXECUTE format('ALTER TABLE cadas.%I ENABLE ROW LEVEL SECURITY', target_table);
    EXECUTE format('ALTER TABLE cadas.%I FORCE ROW LEVEL SECURITY', target_table);
  END LOOP;
END
$rls$;
