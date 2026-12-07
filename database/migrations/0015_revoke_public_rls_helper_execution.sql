-- Correct ACLs on SECURITY DEFINER helpers after ownership was transferred to the
-- NOLOGIN guard role. The function owner must revoke PUBLIC execution itself.
GRANT cadas_rls_guard TO CURRENT_USER;
SET ROLE cadas_rls_guard;

REVOKE ALL ON FUNCTION cadas.resolve_auth_actor(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_assign_student_to_class(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_manage_student_competency(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_access_student(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_access_class(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION cadas.resolve_auth_actor(text) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_assign_student_to_class(uuid,uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_manage_student_competency(uuid,uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_access_student(uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_access_class(uuid) TO cadas_app_runtime;
-- The isolated evaluator runs inside the student's actor transaction. Its table RLS
-- policies call these two visibility helpers, so grant only the required EXECUTE rights.
GRANT EXECUTE ON FUNCTION cadas.can_access_student(uuid) TO cadas_assessment_executor;
GRANT EXECUTE ON FUNCTION cadas.can_access_class(uuid) TO cadas_assessment_executor;

RESET ROLE;
REVOKE cadas_rls_guard FROM CURRENT_USER;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0015_revoke_public_rls_helper_execution', 'Remove PUBLIC execute grants from restricted SECURITY DEFINER helpers')
ON CONFLICT (version) DO NOTHING;
