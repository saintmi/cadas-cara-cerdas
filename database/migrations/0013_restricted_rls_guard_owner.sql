-- CADAS P0: remove the privileged Neon owner from application SECURITY DEFINER functions.
-- A dedicated NOLOGIN role can read only the tables required by narrow authorization helpers.
-- RLS stays enabled; explicit policies grant this role SELECT-only access to those tables.

DO $role$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cadas_rls_guard') THEN
    CREATE ROLE cadas_rls_guard NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;
  ELSE
    ALTER ROLE cadas_rls_guard NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
$role$;

GRANT USAGE ON SCHEMA cadas TO cadas_rls_guard;
GRANT SELECT ON
  cadas.app_users,
  cadas.student_profiles,
  cadas.classes,
  cadas.class_teachers,
  cadas.class_members,
  cadas.assignments,
  cadas.learning_sessions,
  cadas.package_competencies,
  cadas.package_versions
TO cadas_rls_guard;

DROP POLICY IF EXISTS p0_rls_guard_select_app_users ON cadas.app_users;
CREATE POLICY p0_rls_guard_select_app_users ON cadas.app_users
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_student_profiles ON cadas.student_profiles;
CREATE POLICY p0_rls_guard_select_student_profiles ON cadas.student_profiles
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_classes ON cadas.classes;
CREATE POLICY p0_rls_guard_select_classes ON cadas.classes
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_class_teachers ON cadas.class_teachers;
CREATE POLICY p0_rls_guard_select_class_teachers ON cadas.class_teachers
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_class_members ON cadas.class_members;
CREATE POLICY p0_rls_guard_select_class_members ON cadas.class_members
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_assignments ON cadas.assignments;
CREATE POLICY p0_rls_guard_select_assignments ON cadas.assignments
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_learning_sessions ON cadas.learning_sessions;
CREATE POLICY p0_rls_guard_select_learning_sessions ON cadas.learning_sessions
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_package_competencies ON cadas.package_competencies;
CREATE POLICY p0_rls_guard_select_package_competencies ON cadas.package_competencies
  FOR SELECT TO cadas_rls_guard USING (true);
DROP POLICY IF EXISTS p0_rls_guard_select_package_versions ON cadas.package_versions;
CREATE POLICY p0_rls_guard_select_package_versions ON cadas.package_versions
  FOR SELECT TO cadas_rls_guard USING (true);

-- Do not disable RLS inside these helpers. The guard role sees only the explicit
-- SELECT policies above and has no write privileges or login capability.
ALTER FUNCTION cadas.resolve_auth_actor(text) SET row_security = on;
ALTER FUNCTION cadas.can_assign_student_to_class(uuid,uuid) SET row_security = on;
ALTER FUNCTION cadas.can_manage_student_competency(uuid,uuid) SET row_security = on;
ALTER FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) SET row_security = on;

-- Remove PUBLIC execution while the migration owner still owns the helpers, then
-- transfer ownership away from the elevated migration/database role.
REVOKE ALL ON FUNCTION cadas.resolve_auth_actor(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_assign_student_to_class(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_manage_student_competency(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.resolve_auth_actor(text) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_assign_student_to_class(uuid,uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_manage_student_competency(uuid,uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) TO cadas_app_runtime;

GRANT cadas_rls_guard TO CURRENT_USER;
GRANT CREATE ON SCHEMA cadas TO cadas_rls_guard;
ALTER FUNCTION cadas.resolve_auth_actor(text) OWNER TO cadas_rls_guard;
ALTER FUNCTION cadas.can_assign_student_to_class(uuid,uuid) OWNER TO cadas_rls_guard;
ALTER FUNCTION cadas.can_manage_student_competency(uuid,uuid) OWNER TO cadas_rls_guard;
ALTER FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) OWNER TO cadas_rls_guard;
REVOKE CREATE ON SCHEMA cadas FROM cadas_rls_guard;
REVOKE cadas_rls_guard FROM CURRENT_USER;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0013_restricted_rls_guard_owner', 'Transfer SECURITY DEFINER authorization helpers to a NOLOGIN read-only role')
ON CONFLICT (version) DO NOTHING;
