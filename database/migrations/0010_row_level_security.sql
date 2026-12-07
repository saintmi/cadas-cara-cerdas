-- CADAS P0 security: Row-Level Security across the entire cadas schema.
-- Migration: 0010_row_level_security
--
-- This migration is the authoritative, git-tracked source for RLS. It is written to be
-- idempotent/rerunnable (CREATE OR REPLACE, DROP POLICY IF EXISTS + CREATE POLICY, DO blocks
-- guarding role creation) so it can be applied cleanly to a fresh database and re-applied
-- safely to an environment where parts of this were already built out-of-band.
--
-- Design:
--   * cadas_app_runtime is the ONLY role the application's post-authentication request
--     handling connects as for cadas.* data. It is NOT a superuser and does NOT have
--     BYPASSRLS. It has no access at all to the `auth` schema (Better Auth owns that
--     schema on a separate, privileged connection — see src/lib/database.ts).
--   * Every actor-identifying value (who is making the request, and their role) is carried
--     exclusively as transaction-local session state (`SET LOCAL cadas.user_id`,
--     `SET LOCAL cadas.user_role`), set once per request transaction by the application after
--     Better Auth session verification. It is never trusted from request body/query/headers,
--     and never leaks between requests because it is transaction-local on a pooled connection.
--   * FORCE ROW LEVEL SECURITY is set on every application table, so even the table owner
--     cannot read/write through it without BYPASSRLS. Only the schema-owner/migration role
--     (cadas_test in non-prod) has BYPASSRLS, for running migrations and seed scripts.
--   * Policies are per-command (SELECT/INSERT/UPDATE/DELETE) and mirror the ownership rules
--     already enforced in application code (api-handlers/**), so they are a real, independent
--     enforcement layer rather than a rubber stamp. No table gets a blanket "true" policy for
--     a write command unless the application genuinely allows that command unconditionally.

-- ---------------------------------------------------------------------------
-- 1. Runtime role. No password is set here (secrets do not belong in a committed migration);
--    the role's password/login is managed out-of-band via the Neon API/console.
-- ---------------------------------------------------------------------------
-- Only CREATE when missing: a non-superuser owner (as used here and on Neon generally)
-- cannot ALTER ROLE ... NOSUPERUSER/NOBYPASSRLS even to a no-op value, so this does not
-- attempt to touch attributes on a role that already exists. If this role already exists
-- with rolsuper/rolbypassrls = true, that is itself a P0 finding to fix via the Neon
-- console/API (which can act with full account privilege), not from inside a migration.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cadas_app_runtime') THEN
    CREATE ROLE cadas_app_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END $$;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cadas_app_runtime' AND (rolsuper OR rolbypassrls)) THEN
    RAISE EXCEPTION 'cadas_app_runtime has rolsuper or rolbypassrls set; fix via Neon role management before continuing (migration refuses to proceed with an unsafe runtime role).';
  END IF;
END $$;

GRANT USAGE ON SCHEMA cadas TO cadas_app_runtime;

-- Let whichever role runs this migration (the schema owner, whatever it's named in this
-- environment) explicitly `SET ROLE cadas_app_runtime` (membership is required for SET ROLE
-- in Postgres; this does NOT give cadas_app_runtime any access to anything the owner has —
-- it is one-directional). This exists specifically so the owner/migration role can verify,
-- from one session, that switching current_user into the restricted role really does make RLS
-- apply (BYPASSRLS is keyed off current_user, not session_user, so merely being a member does
-- nothing on its own — the point is to make SET ROLE itself possible for that proof).
DO $$
BEGIN
  EXECUTE format('GRANT cadas_app_runtime TO %I', current_user);
END $$;
-- Explicitly no USAGE on schema auth: Better Auth tables are out of scope for this role.

-- Defensive: strip membership in any other role. This is not paranoia — it was found to
-- matter in practice. An earlier ad-hoc exploration session had granted ALL privileges on
-- every cadas table to a throwaway role (cadas_runtime_test) and made cadas_app_runtime a
-- member of it; because PostgreSQL privilege checks follow role inheritance, this silently
-- gave the "restricted" runtime role DELETE and unrestricted write privilege on every table
-- via membership, invisible to a plain `information_schema.role_table_grants` query against
-- cadas_app_runtime itself (has_table_privilege() is what actually surfaces it). RLS's
-- default-deny-without-a-policy happened to still block the exploit for tables with no
-- write policy, but that is a lucky accident, not a design guarantee, and it fully defeated
-- the intended GRANT-level defense-in-depth for every table that does have a write policy.
-- Revoking here makes the only privilege path the explicit GRANTs below, every time this
-- migration runs, regardless of what any other out-of-band session has done.
DO $$
DECLARE other_role text;
BEGIN
  FOR other_role IN
    SELECT r.rolname FROM pg_auth_members m
    JOIN pg_roles r ON r.oid = m.roleid
    JOIN pg_roles mem ON mem.oid = m.member
    WHERE mem.rolname = 'cadas_app_runtime'
  LOOP
    EXECUTE format('REVOKE %I FROM cadas_app_runtime', other_role);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 2. Actor-context helper functions. STABLE, read transaction-local GUCs only.
--    current_actor_id()/current_actor_role() are plain SQL (no elevated rights needed).
--    can_access_student()/can_access_class()/is_privileged_actor() are SECURITY DEFINER so
--    they can look up class/guardian/teacher relationships regardless of the calling role's
--    own row-visibility, while still only ever returning a boolean (no data leak surface).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION cadas.current_actor_id()
RETURNS uuid
LANGUAGE sql STABLE PARALLEL SAFE
AS $function$ SELECT NULLIF(current_setting('cadas.user_id', true), '')::uuid $function$;

CREATE OR REPLACE FUNCTION cadas.current_actor_role()
RETURNS text
LANGUAGE sql STABLE PARALLEL SAFE
AS $function$ SELECT NULLIF(current_setting('cadas.user_role', true), '') $function$;

CREATE OR REPLACE FUNCTION cadas.is_privileged_actor()
RETURNS boolean
LANGUAGE sql STABLE PARALLEL SAFE
AS $function$ SELECT COALESCE(cadas.current_actor_role() IN ('admin','super_admin','academic'), false) $function$;

CREATE OR REPLACE FUNCTION cadas.can_access_student(target_student uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, cadas
AS $function$
  SELECT CASE
    WHEN cadas.current_actor_id() IS NULL OR target_student IS NULL THEN false
    WHEN cadas.is_privileged_actor() THEN true
    WHEN cadas.current_actor_role() = 'student' THEN target_student = cadas.current_actor_id()
    WHEN cadas.current_actor_role() = 'guardian' THEN EXISTS (
      SELECT 1 FROM cadas.guardian_students gs
       WHERE gs.guardian_user_id = cadas.current_actor_id() AND gs.student_user_id = target_student
    )
    WHEN cadas.current_actor_role() = 'teacher' THEN EXISTS (
      SELECT 1 FROM cadas.class_members cm
      JOIN cadas.class_teachers ct ON ct.class_id = cm.class_id
      WHERE cm.student_user_id = target_student AND cm.left_at IS NULL
        AND ct.teacher_user_id = cadas.current_actor_id()
    )
    ELSE false
  END
$function$;

CREATE OR REPLACE FUNCTION cadas.can_access_class(target_class uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, cadas
AS $function$
  SELECT CASE
    WHEN cadas.current_actor_id() IS NULL OR target_class IS NULL THEN false
    WHEN cadas.is_privileged_actor() THEN true
    WHEN cadas.current_actor_role() = 'teacher' THEN EXISTS (
      SELECT 1 FROM cadas.class_teachers ct
       WHERE ct.class_id = target_class AND ct.teacher_user_id = cadas.current_actor_id()
    )
    WHEN cadas.current_actor_role() = 'student' THEN EXISTS (
      SELECT 1 FROM cadas.class_members cm
       WHERE cm.class_id = target_class AND cm.student_user_id = cadas.current_actor_id() AND cm.left_at IS NULL
    )
    WHEN cadas.current_actor_role() = 'guardian' THEN EXISTS (
      SELECT 1 FROM cadas.class_members cm
      JOIN cadas.guardian_students gs ON gs.student_user_id = cm.student_user_id
       WHERE cm.class_id = target_class AND gs.guardian_user_id = cadas.current_actor_id() AND cm.left_at IS NULL
    )
    ELSE false
  END
$function$;

GRANT EXECUTE ON FUNCTION
  cadas.current_actor_id(), cadas.current_actor_role(), cadas.is_privileged_actor(),
  cadas.can_access_student(uuid), cadas.can_access_class(uuid)
TO cadas_app_runtime;

-- ---------------------------------------------------------------------------
-- 3. Enable + FORCE RLS on every application table.
-- ---------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'app_users','student_profiles','teacher_profiles','guardian_profiles','academic_profiles',
    'guardian_students','subjects','programs','academic_levels','academic_terms','competencies',
    'classes','class_members','class_teachers','class_schedules',
    'learning_packages','package_versions','package_competencies',
    'assignments','assignment_targets','learning_sessions','learning_events',
    'answer_submissions','assessment_results','assessment_rubrics','teacher_reviews',
    'student_progress','mastery_decisions','audit_logs','account_provisioning_tokens',
    'schema_migrations'
  ]
  LOOP
    EXECUTE format('ALTER TABLE cadas.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE cadas.%I FORCE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- 4. Reset grants to a known-minimal baseline, then grant exactly what each table needs.
--    (Re-running this migration re-asserts the baseline even if someone granted more by hand.)
-- ---------------------------------------------------------------------------
REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA cadas FROM cadas_app_runtime;

-- Every table is at least readable by the app role; policies below decide which ROWS are
-- actually visible per actor. (Catalog/reference tables are intentionally SELECT-only for
-- this role — they are maintained by seed scripts/migrations running as the owner role.)
GRANT SELECT ON ALL TABLES IN SCHEMA cadas TO cadas_app_runtime;

GRANT INSERT ON cadas.answer_submissions TO cadas_app_runtime;
GRANT INSERT ON cadas.assessment_results TO cadas_app_runtime;
GRANT INSERT, UPDATE ON cadas.learning_sessions TO cadas_app_runtime;
GRANT INSERT ON cadas.learning_events TO cadas_app_runtime;
GRANT UPDATE ON cadas.learning_sessions TO cadas_app_runtime; -- (kept explicit; see policy below for column scope)
GRANT INSERT ON cadas.teacher_reviews TO cadas_app_runtime;
GRANT INSERT, UPDATE ON cadas.student_progress TO cadas_app_runtime;
GRANT INSERT ON cadas.mastery_decisions TO cadas_app_runtime;
GRANT INSERT, UPDATE ON cadas.package_versions TO cadas_app_runtime;
GRANT INSERT ON cadas.learning_packages TO cadas_app_runtime;
GRANT INSERT ON cadas.package_competencies TO cadas_app_runtime;
GRANT INSERT, UPDATE ON cadas.assessment_rubrics TO cadas_app_runtime;
GRANT INSERT ON cadas.audit_logs TO cadas_app_runtime;
GRANT INSERT ON cadas.class_schedules TO cadas_app_runtime;
GRANT INSERT ON cadas.app_users TO cadas_app_runtime;
GRANT UPDATE (must_change_password, updated_at) ON cadas.app_users TO cadas_app_runtime;
GRANT INSERT ON cadas.teacher_profiles TO cadas_app_runtime;
GRANT INSERT ON cadas.guardian_profiles TO cadas_app_runtime;
GRANT INSERT ON cadas.academic_profiles TO cadas_app_runtime;
GRANT INSERT ON cadas.student_profiles TO cadas_app_runtime;
GRANT UPDATE (must_change_password) ON cadas.student_profiles TO cadas_app_runtime;
GRANT INSERT ON cadas.class_members TO cadas_app_runtime;
GRANT INSERT ON cadas.class_teachers TO cadas_app_runtime;
GRANT INSERT ON cadas.guardian_students TO cadas_app_runtime;
GRANT INSERT ON cadas.competencies TO cadas_app_runtime;
GRANT INSERT ON cadas.classes TO cadas_app_runtime;
GRANT INSERT ON cadas.assignments TO cadas_app_runtime;
GRANT INSERT ON cadas.assignment_targets TO cadas_app_runtime;
-- No INSERT/UPDATE/DELETE grants at all for: subjects, programs, academic_levels,
-- academic_terms, schema_migrations, account_provisioning_tokens — nothing in application
-- request handling writes these today (confirmed against every api-handlers/**/*.ts call
-- site); they are seeded/migrated by the owner role only. No DELETE grant exists anywhere
-- for cadas_app_runtime: no api-handler ever deletes a cadas.* application row.

-- ---------------------------------------------------------------------------
-- 5. SELECT policies (read visibility). One per table, named p0_select_<table>.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS p0_select_app_users ON cadas.app_users;
CREATE POLICY p0_select_app_users ON cadas.app_users FOR SELECT
  USING (id = cadas.current_actor_id() OR cadas.can_access_student(id) OR cadas.is_privileged_actor());

DROP POLICY IF EXISTS p0_select_student_profiles ON cadas.student_profiles;
CREATE POLICY p0_select_student_profiles ON cadas.student_profiles FOR SELECT
  USING (user_id = cadas.current_actor_id() OR cadas.can_access_student(user_id));

DROP POLICY IF EXISTS p0_select_teacher_profiles ON cadas.teacher_profiles;
CREATE POLICY p0_select_teacher_profiles ON cadas.teacher_profiles FOR SELECT
  USING (user_id = cadas.current_actor_id() OR cadas.is_privileged_actor());

DROP POLICY IF EXISTS p0_select_guardian_profiles ON cadas.guardian_profiles;
CREATE POLICY p0_select_guardian_profiles ON cadas.guardian_profiles FOR SELECT
  USING (user_id = cadas.current_actor_id() OR cadas.is_privileged_actor());

DROP POLICY IF EXISTS p0_select_academic_profiles ON cadas.academic_profiles;
CREATE POLICY p0_select_academic_profiles ON cadas.academic_profiles FOR SELECT
  USING (user_id = cadas.current_actor_id() OR cadas.is_privileged_actor());

DROP POLICY IF EXISTS p0_select_guardian_students ON cadas.guardian_students;
CREATE POLICY p0_select_guardian_students ON cadas.guardian_students FOR SELECT
  USING (guardian_user_id = cadas.current_actor_id() OR cadas.can_access_student(student_user_id) OR cadas.is_privileged_actor());

DROP POLICY IF EXISTS p0_select_subjects ON cadas.subjects;
CREATE POLICY p0_select_subjects ON cadas.subjects FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);
DROP POLICY IF EXISTS p0_select_programs ON cadas.programs;
CREATE POLICY p0_select_programs ON cadas.programs FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);
DROP POLICY IF EXISTS p0_select_academic_levels ON cadas.academic_levels;
CREATE POLICY p0_select_academic_levels ON cadas.academic_levels FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);
DROP POLICY IF EXISTS p0_select_academic_terms ON cadas.academic_terms;
CREATE POLICY p0_select_academic_terms ON cadas.academic_terms FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);
DROP POLICY IF EXISTS p0_select_competencies ON cadas.competencies;
CREATE POLICY p0_select_competencies ON cadas.competencies FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);
DROP POLICY IF EXISTS p0_select_package_competencies ON cadas.package_competencies;
CREATE POLICY p0_select_package_competencies ON cadas.package_competencies FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);
DROP POLICY IF EXISTS p0_select_learning_packages ON cadas.learning_packages;
CREATE POLICY p0_select_learning_packages ON cadas.learning_packages FOR SELECT USING (cadas.current_actor_id() IS NOT NULL);

DROP POLICY IF EXISTS p0_select_classes ON cadas.classes;
CREATE POLICY p0_select_classes ON cadas.classes FOR SELECT USING (cadas.can_access_class(id));
DROP POLICY IF EXISTS p0_select_class_members ON cadas.class_members;
CREATE POLICY p0_select_class_members ON cadas.class_members FOR SELECT
  USING (cadas.can_access_student(student_user_id) OR cadas.can_access_class(class_id));
DROP POLICY IF EXISTS p0_select_class_teachers ON cadas.class_teachers;
CREATE POLICY p0_select_class_teachers ON cadas.class_teachers FOR SELECT
  USING (teacher_user_id = cadas.current_actor_id() OR cadas.is_privileged_actor() OR cadas.can_access_class(class_id));
DROP POLICY IF EXISTS p0_select_class_schedules ON cadas.class_schedules;
CREATE POLICY p0_select_class_schedules ON cadas.class_schedules FOR SELECT USING (cadas.can_access_class(class_id));

DROP POLICY IF EXISTS p0_select_package_versions ON cadas.package_versions;
CREATE POLICY p0_select_package_versions ON cadas.package_versions FOR SELECT
  USING ((publication_status = 'published' AND cadas.current_actor_id() IS NOT NULL) OR cadas.is_privileged_actor()
         OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
               SELECT 1 FROM cadas.assignments a WHERE a.package_version_id = package_versions.id AND cadas.can_access_class(a.class_id)
             )));

DROP POLICY IF EXISTS p0_select_assignments ON cadas.assignments;
CREATE POLICY p0_select_assignments ON cadas.assignments FOR SELECT USING (cadas.can_access_class(class_id));
DROP POLICY IF EXISTS p0_select_assignment_targets ON cadas.assignment_targets;
CREATE POLICY p0_select_assignment_targets ON cadas.assignment_targets FOR SELECT
  USING (cadas.can_access_student(student_user_id)
         OR EXISTS (SELECT 1 FROM cadas.assignments a WHERE a.id = assignment_targets.assignment_id AND cadas.can_access_class(a.class_id)));

DROP POLICY IF EXISTS p0_select_learning_sessions ON cadas.learning_sessions;
CREATE POLICY p0_select_learning_sessions ON cadas.learning_sessions FOR SELECT
  USING (cadas.can_access_student(student_user_id)
         OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
               SELECT 1 FROM cadas.assignments a WHERE a.id = learning_sessions.assignment_id AND cadas.can_access_class(a.class_id)
             )));
DROP POLICY IF EXISTS p0_select_learning_events ON cadas.learning_events;
CREATE POLICY p0_select_learning_events ON cadas.learning_events FOR SELECT USING (cadas.can_access_student(student_user_id));
DROP POLICY IF EXISTS p0_select_answer_submissions ON cadas.answer_submissions;
CREATE POLICY p0_select_answer_submissions ON cadas.answer_submissions FOR SELECT USING (cadas.can_access_student(student_user_id));
DROP POLICY IF EXISTS p0_select_assessment_results ON cadas.assessment_results;
CREATE POLICY p0_select_assessment_results ON cadas.assessment_results FOR SELECT
  USING (EXISTS (SELECT 1 FROM cadas.answer_submissions s WHERE s.id = assessment_results.submission_id AND cadas.can_access_student(s.student_user_id)));
DROP POLICY IF EXISTS p0_select_assessment_rubrics ON cadas.assessment_rubrics;
CREATE POLICY p0_select_assessment_rubrics ON cadas.assessment_rubrics FOR SELECT
  USING (cadas.current_actor_role() = ANY (ARRAY['teacher','academic','admin','super_admin']));
DROP POLICY IF EXISTS p0_select_teacher_reviews ON cadas.teacher_reviews;
CREATE POLICY p0_select_teacher_reviews ON cadas.teacher_reviews FOR SELECT
  USING (teacher_user_id = cadas.current_actor_id()
         OR EXISTS (SELECT 1 FROM cadas.answer_submissions s WHERE s.id = teacher_reviews.submission_id AND cadas.can_access_student(s.student_user_id)));
DROP POLICY IF EXISTS p0_select_student_progress ON cadas.student_progress;
CREATE POLICY p0_select_student_progress ON cadas.student_progress FOR SELECT USING (cadas.can_access_student(student_user_id));
DROP POLICY IF EXISTS p0_select_mastery_decisions ON cadas.mastery_decisions;
CREATE POLICY p0_select_mastery_decisions ON cadas.mastery_decisions FOR SELECT USING (cadas.can_access_student(student_user_id));

DROP POLICY IF EXISTS p0_select_audit_logs ON cadas.audit_logs;
CREATE POLICY p0_select_audit_logs ON cadas.audit_logs FOR SELECT USING (cadas.is_privileged_actor());
DROP POLICY IF EXISTS p0_select_account_provisioning_tokens ON cadas.account_provisioning_tokens;
CREATE POLICY p0_select_account_provisioning_tokens ON cadas.account_provisioning_tokens FOR SELECT USING (cadas.is_privileged_actor());
DROP POLICY IF EXISTS p0_select_schema_migrations ON cadas.schema_migrations;
CREATE POLICY p0_select_schema_migrations ON cadas.schema_migrations FOR SELECT USING (cadas.is_privileged_actor());

-- ---------------------------------------------------------------------------
-- 6. INSERT / UPDATE / DELETE policies. Each mirrors the exact app-layer gate found in
--    api-handlers/** (see EKSEKUSI_P0_P4_SEMENTARA.md log for the extraction this is built
--    from). No table receives a write policy for a command the application never performs.
-- ---------------------------------------------------------------------------

-- answer_submissions: student, own in-progress session only.
DROP POLICY IF EXISTS p0_write_answer_submissions ON cadas.answer_submissions;
CREATE POLICY p0_write_answer_submissions ON cadas.answer_submissions FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'student' AND student_user_id = cadas.current_actor_id()
    AND EXISTS (SELECT 1 FROM cadas.learning_sessions ls
                 WHERE ls.id = session_id AND ls.student_user_id = cadas.current_actor_id() AND ls.status = 'in_progress')
  );

-- assessment_results: written in the same transaction as the submission above, for that submission's own student.
DROP POLICY IF EXISTS p0_write_assessment_results ON cadas.assessment_results;
CREATE POLICY p0_write_assessment_results ON cadas.assessment_results FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'student'
    AND EXISTS (SELECT 1 FROM cadas.answer_submissions s
                 WHERE s.id = submission_id AND s.student_user_id = cadas.current_actor_id())
  );

-- learning_sessions: student starts their own session on an available assignment they're a member of;
-- student/teacher-of-class update status/resume-state on sessions they can reach.
DROP POLICY IF EXISTS p0_insert_learning_sessions ON cadas.learning_sessions;
CREATE POLICY p0_insert_learning_sessions ON cadas.learning_sessions FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'student' AND student_user_id = cadas.current_actor_id()
    AND EXISTS (SELECT 1 FROM cadas.assignments a
                JOIN cadas.class_members cm ON cm.class_id = a.class_id
                WHERE a.id = assignment_id AND cm.student_user_id = cadas.current_actor_id()
                  AND cm.left_at IS NULL AND a.status = 'available')
  );
DROP POLICY IF EXISTS p0_update_learning_sessions ON cadas.learning_sessions;
CREATE POLICY p0_update_learning_sessions ON cadas.learning_sessions FOR UPDATE
  USING (
    (cadas.current_actor_role() = 'student' AND student_user_id = cadas.current_actor_id())
    OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
          SELECT 1 FROM cadas.assignments a WHERE a.id = learning_sessions.assignment_id AND cadas.can_access_class(a.class_id)))
  )
  WITH CHECK (
    (cadas.current_actor_role() = 'student' AND student_user_id = cadas.current_actor_id())
    OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
          SELECT 1 FROM cadas.assignments a WHERE a.id = learning_sessions.assignment_id AND cadas.can_access_class(a.class_id)))
  );

-- learning_events: student, own in-progress session only.
DROP POLICY IF EXISTS p0_write_learning_events ON cadas.learning_events;
CREATE POLICY p0_write_learning_events ON cadas.learning_events FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'student' AND student_user_id = cadas.current_actor_id()
    AND EXISTS (SELECT 1 FROM cadas.learning_sessions ls
                 WHERE ls.id = session_id AND ls.student_user_id = cadas.current_actor_id() AND ls.status = 'in_progress')
  );

-- teacher_reviews: teacher, only for submissions from students in classes they teach; append-only.
DROP POLICY IF EXISTS p0_write_teacher_reviews ON cadas.teacher_reviews;
CREATE POLICY p0_write_teacher_reviews ON cadas.teacher_reviews FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'teacher' AND teacher_user_id = cadas.current_actor_id()
    AND EXISTS (SELECT 1 FROM cadas.answer_submissions s
                JOIN cadas.learning_sessions ls ON ls.id = s.session_id
                JOIN cadas.assignments a ON a.id = ls.assignment_id
                WHERE s.id = submission_id AND cadas.can_access_class(a.class_id))
  );

-- student_progress: teacher only, and only for students they can reach (class membership + teaching assignment).
DROP POLICY IF EXISTS p0_write_student_progress ON cadas.student_progress;
CREATE POLICY p0_write_student_progress ON cadas.student_progress FOR INSERT
  WITH CHECK (cadas.current_actor_role() = 'teacher' AND cadas.can_access_student(student_user_id));
DROP POLICY IF EXISTS p0_update_student_progress ON cadas.student_progress;
CREATE POLICY p0_update_student_progress ON cadas.student_progress FOR UPDATE
  USING (cadas.current_actor_role() = 'teacher' AND cadas.can_access_student(student_user_id))
  WITH CHECK (cadas.current_actor_role() = 'teacher' AND cadas.can_access_student(student_user_id));

-- mastery_decisions: teacher only, own decision, student they can reach.
DROP POLICY IF EXISTS p0_write_mastery_decisions ON cadas.mastery_decisions;
CREATE POLICY p0_write_mastery_decisions ON cadas.mastery_decisions FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'teacher' AND teacher_user_id = cadas.current_actor_id()
    AND cadas.can_access_student(student_user_id)
  );

-- package_versions: super_admin/admin create and transition status (app layer enforces the
-- finer approve-only-super_admin rule on top of this).
DROP POLICY IF EXISTS p0_insert_package_versions ON cadas.package_versions;
CREATE POLICY p0_insert_package_versions ON cadas.package_versions FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));
DROP POLICY IF EXISTS p0_update_package_versions ON cadas.package_versions;
CREATE POLICY p0_update_package_versions ON cadas.package_versions FOR UPDATE
  USING (cadas.current_actor_role() IN ('super_admin','admin'))
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));

DROP POLICY IF EXISTS p0_write_learning_packages ON cadas.learning_packages;
CREATE POLICY p0_write_learning_packages ON cadas.learning_packages FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));
DROP POLICY IF EXISTS p0_write_package_competencies ON cadas.package_competencies;
CREATE POLICY p0_write_package_competencies ON cadas.package_competencies FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));

-- assessment_rubrics: super_admin/admin/academic author and version; append-only + deactivate.
DROP POLICY IF EXISTS p0_insert_assessment_rubrics ON cadas.assessment_rubrics;
CREATE POLICY p0_insert_assessment_rubrics ON cadas.assessment_rubrics FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin','academic') AND created_by = cadas.current_actor_id());
DROP POLICY IF EXISTS p0_update_assessment_rubrics ON cadas.assessment_rubrics;
CREATE POLICY p0_update_assessment_rubrics ON cadas.assessment_rubrics FOR UPDATE
  USING (cadas.current_actor_role() IN ('super_admin','admin','academic'))
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin','academic'));

-- audit_logs: insert-only, always attributed to the acting actor. No update/delete anywhere.
DROP POLICY IF EXISTS p0_write_audit_logs ON cadas.audit_logs;
CREATE POLICY p0_write_audit_logs ON cadas.audit_logs FOR INSERT
  WITH CHECK (actor_user_id = cadas.current_actor_id());

-- class_schedules: super_admin/admin only, on an active class.
DROP POLICY IF EXISTS p0_write_class_schedules ON cadas.class_schedules;
CREATE POLICY p0_write_class_schedules ON cadas.class_schedules FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    AND EXISTS (SELECT 1 FROM cadas.classes c WHERE c.id = class_id AND c.status = 'active')
  );

-- app_users: staff provisioning (admin/super_admin) or a teacher provisioning a student row;
-- self-update is restricted to the must_change_password/updated_at columns by GRANT, above.
DROP POLICY IF EXISTS p0_insert_app_users ON cadas.app_users;
CREATE POLICY p0_insert_app_users ON cadas.app_users FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (cadas.current_actor_role() = 'teacher' AND role = 'student')
  );
DROP POLICY IF EXISTS p0_update_app_users ON cadas.app_users;
CREATE POLICY p0_update_app_users ON cadas.app_users FOR UPDATE
  USING (id = cadas.current_actor_id())
  WITH CHECK (id = cadas.current_actor_id());

DROP POLICY IF EXISTS p0_write_teacher_profiles ON cadas.teacher_profiles;
CREATE POLICY p0_write_teacher_profiles ON cadas.teacher_profiles FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));
DROP POLICY IF EXISTS p0_write_guardian_profiles ON cadas.guardian_profiles;
CREATE POLICY p0_write_guardian_profiles ON cadas.guardian_profiles FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));
DROP POLICY IF EXISTS p0_write_academic_profiles ON cadas.academic_profiles;
CREATE POLICY p0_write_academic_profiles ON cadas.academic_profiles FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));

-- student_profiles: created alongside app_users (admin/super_admin, or the teacher of the
-- target class — class membership itself is gated separately by class_members below);
-- self-update restricted to must_change_password by GRANT, above.
DROP POLICY IF EXISTS p0_insert_student_profiles ON cadas.student_profiles;
CREATE POLICY p0_insert_student_profiles ON cadas.student_profiles FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin','teacher'));
DROP POLICY IF EXISTS p0_update_student_profiles ON cadas.student_profiles;
CREATE POLICY p0_update_student_profiles ON cadas.student_profiles FOR UPDATE
  USING (user_id = cadas.current_actor_id())
  WITH CHECK (user_id = cadas.current_actor_id());

-- class_members: admin/super_admin, or the teacher assigned to that specific class.
DROP POLICY IF EXISTS p0_write_class_members ON cadas.class_members;
CREATE POLICY p0_write_class_members ON cadas.class_members FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
          SELECT 1 FROM cadas.class_teachers ct WHERE ct.class_id = class_members.class_id AND ct.teacher_user_id = cadas.current_actor_id()))
  );

-- class_teachers / guardian_students: admin/super_admin only.
DROP POLICY IF EXISTS p0_write_class_teachers ON cadas.class_teachers;
CREATE POLICY p0_write_class_teachers ON cadas.class_teachers FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));
DROP POLICY IF EXISTS p0_write_guardian_students ON cadas.guardian_students;
CREATE POLICY p0_write_guardian_students ON cadas.guardian_students FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));

-- competencies / classes: admin/super_admin only.
DROP POLICY IF EXISTS p0_write_competencies ON cadas.competencies;
CREATE POLICY p0_write_competencies ON cadas.competencies FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));
DROP POLICY IF EXISTS p0_write_classes ON cadas.classes;
CREATE POLICY p0_write_classes ON cadas.classes FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('super_admin','admin'));

-- assignments / assignment_targets: admin/super_admin, or the teacher of that class, and only
-- onto a published package version (mirrors api-handlers/assignments/index.ts exactly).
DROP POLICY IF EXISTS p0_write_assignments ON cadas.assignments;
CREATE POLICY p0_write_assignments ON cadas.assignments FOR INSERT
  WITH CHECK (
    (cadas.current_actor_role() IN ('super_admin','admin')
      OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
            SELECT 1 FROM cadas.class_teachers ct WHERE ct.class_id = assignments.class_id AND ct.teacher_user_id = cadas.current_actor_id())))
    AND EXISTS (SELECT 1 FROM cadas.package_versions pv WHERE pv.id = package_version_id AND pv.publication_status = 'published')
    AND created_by = cadas.current_actor_id()
  );
DROP POLICY IF EXISTS p0_write_assignment_targets ON cadas.assignment_targets;
CREATE POLICY p0_write_assignment_targets ON cadas.assignment_targets FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM cadas.assignments a WHERE a.id = assignment_id AND cadas.can_access_class(a.class_id))
  );

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0010_row_level_security',
        'Transaction-scoped actor context, restricted cadas_app_runtime role, FORCE RLS and per-command policies across the full cadas schema')
ON CONFLICT (version) DO NOTHING;
