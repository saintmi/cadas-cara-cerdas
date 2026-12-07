-- The assessment executor evaluates a student's submission under the student's actor
-- context. RLS policies on answer_submissions/package_versions call these visibility
-- helpers; grant only those two EXECUTE rights, not PUBLIC access.
GRANT cadas_rls_guard TO CURRENT_USER;
SET ROLE cadas_rls_guard;
GRANT EXECUTE ON FUNCTION cadas.can_access_student(uuid) TO cadas_assessment_executor;
GRANT EXECUTE ON FUNCTION cadas.can_access_class(uuid) TO cadas_assessment_executor;
RESET ROLE;
REVOKE cadas_rls_guard FROM CURRENT_USER;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0016_assessment_executor_visibility_helpers', 'Grant evaluator only the RLS visibility helpers required by its SELECT policies')
ON CONFLICT (version) DO NOTHING;
