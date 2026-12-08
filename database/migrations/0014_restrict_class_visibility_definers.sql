-- Extend the restricted RLS guard owner to the two class/student visibility helpers
-- originally created by migration 0010. They must not remain owned by the Neon admin role.
GRANT SELECT ON cadas.guardian_students TO cadas_rls_guard;
DROP POLICY IF EXISTS p0_rls_guard_select_guardian_students ON cadas.guardian_students;
CREATE POLICY p0_rls_guard_select_guardian_students ON cadas.guardian_students
  FOR SELECT TO cadas_rls_guard USING (true);

ALTER FUNCTION cadas.can_access_student(uuid) SET row_security = on;
ALTER FUNCTION cadas.can_access_class(uuid) SET row_security = on;

-- Revoke PUBLIC execution before ownership changes; the migration owner still
-- owns these functions at this point.
REVOKE ALL ON FUNCTION cadas.can_access_student(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_access_class(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.can_access_student(uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_access_class(uuid) TO cadas_app_runtime;

GRANT cadas_rls_guard TO CURRENT_USER;
GRANT CREATE ON SCHEMA cadas TO cadas_rls_guard;
ALTER FUNCTION cadas.can_access_student(uuid) OWNER TO cadas_rls_guard;
ALTER FUNCTION cadas.can_access_class(uuid) OWNER TO cadas_rls_guard;
REVOKE CREATE ON SCHEMA cadas FROM cadas_rls_guard;
REVOKE cadas_rls_guard FROM CURRENT_USER;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0014_restrict_class_visibility_definers', 'Transfer class/student visibility helpers to the restricted RLS guard owner')
ON CONFLICT (version) DO NOTHING;
