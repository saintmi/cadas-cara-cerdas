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


-- Restrict student/class association to an active student profile and a class the
-- current teacher actually teaches. SECURITY DEFINER is narrowly used for the boolean
-- authorization check because the target student is not visible until membership exists.
CREATE OR REPLACE FUNCTION cadas.can_assign_student_to_class(target_student uuid, target_class uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, cadas
SET row_security = off
AS $function$
  SELECT
    EXISTS (
      SELECT 1
        FROM cadas.app_users au
        JOIN cadas.student_profiles sp ON sp.user_id = au.id
       WHERE au.id = target_student
         AND au.role = 'student'
         AND au.status = 'active'
    )
    AND EXISTS (
      SELECT 1 FROM cadas.classes c
       WHERE c.id = target_class AND c.status = 'active'
    )
    AND (
      cadas.current_actor_role() IN ('super_admin','admin')
      OR (
        cadas.current_actor_role() = 'teacher'
        AND EXISTS (
          SELECT 1 FROM cadas.class_teachers ct
           WHERE ct.class_id = target_class
             AND ct.teacher_user_id = cadas.current_actor_id()
        )
      )
    )
$function$;

CREATE OR REPLACE FUNCTION cadas.can_manage_student_competency(target_student uuid, target_competency uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, cadas
SET row_security = off
AS $function$
  SELECT CASE
    WHEN cadas.current_actor_role() <> 'teacher' OR target_student IS NULL OR target_competency IS NULL THEN false
    ELSE EXISTS (
      SELECT 1
        FROM cadas.class_members cm
        JOIN cadas.class_teachers ct ON ct.class_id = cm.class_id
        JOIN cadas.assignments a ON a.class_id = cm.class_id
        JOIN cadas.learning_sessions ls
          ON ls.assignment_id = a.id AND ls.student_user_id = cm.student_user_id
        JOIN cadas.package_competencies pc
          ON pc.package_version_id = ls.package_version_id
       WHERE cm.student_user_id = target_student
         AND cm.left_at IS NULL
         AND ct.teacher_user_id = cadas.current_actor_id()
         AND pc.competency_id = target_competency
    )
  END
$function$;

REVOKE ALL ON FUNCTION cadas.can_assign_student_to_class(uuid,uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.can_manage_student_competency(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.can_assign_student_to_class(uuid,uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.can_manage_student_competency(uuid,uuid) TO cadas_app_runtime;

-- A teacher cannot attach an arbitrary account or non-student to a class.
DROP POLICY IF EXISTS p0_write_class_members ON cadas.class_members;
CREATE POLICY p0_write_class_members ON cadas.class_members FOR INSERT
  WITH CHECK (cadas.can_assign_student_to_class(student_user_id, class_id));

-- Teacher progress/mastery writes must be backed by a competency assigned to the student
-- through an actual learning session in a class the teacher teaches.
DROP POLICY IF EXISTS p0_write_student_progress ON cadas.student_progress;
CREATE POLICY p0_write_student_progress ON cadas.student_progress FOR INSERT
  WITH CHECK (cadas.can_manage_student_competency(student_user_id, competency_id));
DROP POLICY IF EXISTS p0_update_student_progress ON cadas.student_progress;
CREATE POLICY p0_update_student_progress ON cadas.student_progress FOR UPDATE
  USING (cadas.can_manage_student_competency(student_user_id, competency_id))
  WITH CHECK (cadas.can_manage_student_competency(student_user_id, competency_id));
DROP POLICY IF EXISTS p0_write_mastery_decisions ON cadas.mastery_decisions;
CREATE POLICY p0_write_mastery_decisions ON cadas.mastery_decisions FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'teacher'
    AND teacher_user_id = cadas.current_actor_id()
    AND cadas.can_manage_student_competency(student_user_id, competency_id)
  );

-- Rubrics contain private answer keys. Teachers may read only rubrics for package versions
-- assigned to classes they teach; academic/admin roles retain their controlled access.
DROP POLICY IF EXISTS p0_select_assessment_rubrics ON cadas.assessment_rubrics;
CREATE POLICY p0_select_assessment_rubrics ON cadas.assessment_rubrics FOR SELECT
  USING (
    cadas.current_actor_role() IN ('academic','admin','super_admin')
    OR (
      cadas.current_actor_role() = 'teacher'
      AND EXISTS (
        SELECT 1 FROM cadas.assignments a
         WHERE a.package_version_id = assessment_rubrics.package_version_id
           AND cadas.can_access_class(a.class_id)
      )
    )
  );

-- Assessment results may be inserted only by the isolated NOLOGIN evaluator role.
-- The app runtime can submit answers and call the evaluator, but cannot forge its own score.
REVOKE INSERT ON cadas.assessment_results FROM cadas_app_runtime;
DROP POLICY IF EXISTS p0_write_assessment_results ON cadas.assessment_results;
CREATE POLICY p0_write_assessment_results ON cadas.assessment_results FOR INSERT
  TO cadas_assessment_executor
  WITH CHECK (
    cadas.current_actor_role() = 'student'
    AND EXISTS (
      SELECT 1 FROM cadas.answer_submissions s
       WHERE s.id = submission_id
         AND s.student_user_id = cadas.current_actor_id()
    )
  );

-- Restrict mutable columns rather than granting table-wide UPDATE.
REVOKE UPDATE ON cadas.learning_sessions FROM cadas_app_runtime;
GRANT UPDATE (status, completed_at, last_activity_at, client_resume_state)
  ON cadas.learning_sessions TO cadas_app_runtime;
REVOKE UPDATE ON cadas.student_progress FROM cadas_app_runtime;
GRANT UPDATE (status, updated_at) ON cadas.student_progress TO cadas_app_runtime;

-- Only super_admin may publish/approve package versions. Admin can update draft/review
-- metadata, but cannot promote a package to published with direct SQL.
DROP POLICY IF EXISTS p0_update_package_versions ON cadas.package_versions;
CREATE POLICY p0_update_package_versions ON cadas.package_versions FOR UPDATE
  USING (
    cadas.current_actor_role() = 'super_admin'
    OR (
      cadas.current_actor_role() = 'admin'
      AND publication_status IN ('draft','under_review')
    )
  )
  WITH CHECK (
    cadas.current_actor_role() = 'super_admin'
    OR (
      cadas.current_actor_role() = 'admin'
      AND publication_status IN ('draft','under_review')
    )
  );


-- A mastery status transition must have a corresponding append-only teacher decision.
-- This prevents a teacher-role SQL caller from bypassing the mastery_decisions audit trail.
DROP POLICY IF EXISTS p0_write_student_progress ON cadas.student_progress;
CREATE POLICY p0_write_student_progress ON cadas.student_progress FOR INSERT
  WITH CHECK (
    cadas.can_manage_student_competency(student_user_id, competency_id)
    AND (
      status NOT IN ('teacher_confirmed','developing')
      OR EXISTS (
        SELECT 1 FROM cadas.mastery_decisions md
         WHERE md.student_user_id = student_progress.student_user_id
           AND md.competency_id = student_progress.competency_id
           AND md.teacher_user_id = cadas.current_actor_id()
           AND md.decision = student_progress.status
      )
    )
  );

DROP POLICY IF EXISTS p0_update_student_progress ON cadas.student_progress;
CREATE POLICY p0_update_student_progress ON cadas.student_progress FOR UPDATE
  USING (cadas.can_manage_student_competency(student_user_id, competency_id))
  WITH CHECK (
    cadas.can_manage_student_competency(student_user_id, competency_id)
    AND (
      status NOT IN ('teacher_confirmed','developing')
      OR EXISTS (
        SELECT 1 FROM cadas.mastery_decisions md
         WHERE md.student_user_id = student_progress.student_user_id
           AND md.competency_id = student_progress.competency_id
           AND md.teacher_user_id = cadas.current_actor_id()
           AND md.decision = student_progress.status
      )
    )
  );


-- Validate canonical response shape at the database boundary as well as in the API.
-- Students can INSERT answer_submissions directly through their runtime role, so RLS must
-- reject malformed/duplicate option IDs rather than relying only on TypeScript validation.
CREATE OR REPLACE FUNCTION cadas.is_valid_canonical_response(
  p_package_version_id uuid,
  p_question_id text,
  p_response jsonb
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, cadas
SET row_security = off
AS $function$
DECLARE
  v_question jsonb;
  v_type text;
  v_option_ids text[];
  v_actual_ids text[];
  v_key text;
  v_value text;
  v_text text;
BEGIN
  IF p_response IS NULL OR jsonb_typeof(p_response) <> 'object' THEN
    RETURN false;
  END IF;

  SELECT q INTO v_question
    FROM cadas.package_versions pv
    CROSS JOIN LATERAL jsonb_array_elements(COALESCE(pv.manifest->'questions','[]'::jsonb)) q
   WHERE pv.id = p_package_version_id
     AND q->>'id' = p_question_id
   LIMIT 1;
  IF v_question IS NULL THEN RETURN false; END IF;

  v_type := v_question->>'responseType';
  SELECT COALESCE(array_agg(o->>'id'), ARRAY[]::text[])
    INTO v_option_ids
    FROM jsonb_array_elements(COALESCE(v_question->'options','[]'::jsonb)) o
   WHERE jsonb_typeof(o) = 'object' AND o->>'id' IS NOT NULL;

  CASE v_type
    WHEN 'single_choice' THEN
      v_text := p_response->>'selectedOption';
      RETURN jsonb_typeof(p_response->'selectedOption') = 'string'
        AND v_text = ANY(v_option_ids);

    WHEN 'multiple_choice' THEN
      IF jsonb_typeof(p_response->'selectedOptions') <> 'array' THEN RETURN false; END IF;
      SELECT COALESCE(array_agg(value), ARRAY[]::text[])
        INTO v_actual_ids
        FROM jsonb_array_elements_text(p_response->'selectedOptions');
      IF cardinality(v_actual_ids) < 1 OR cardinality(v_actual_ids) > 30
         OR cardinality(v_actual_ids) <> cardinality(ARRAY(SELECT DISTINCT x FROM unnest(v_actual_ids) x)) THEN
        RETURN false;
      END IF;
      RETURN NOT EXISTS (SELECT 1 FROM unnest(v_actual_ids) x WHERE NOT (x = ANY(v_option_ids)));

    WHEN 'ordering' THEN
      IF jsonb_typeof(p_response->'order') <> 'array' THEN RETURN false; END IF;
      SELECT COALESCE(array_agg(value), ARRAY[]::text[])
        INTO v_actual_ids
        FROM jsonb_array_elements_text(p_response->'order');
      IF cardinality(v_actual_ids) < 1 OR cardinality(v_actual_ids) > 100
         OR cardinality(v_actual_ids) <> cardinality(ARRAY(SELECT DISTINCT x FROM unnest(v_actual_ids) x)) THEN
        RETURN false;
      END IF;
      RETURN NOT EXISTS (SELECT 1 FROM unnest(v_actual_ids) x WHERE NOT (x = ANY(v_option_ids)));

    WHEN 'matching' THEN
      IF jsonb_typeof(p_response->'matches') <> 'object'
         OR p_response->'matches' = '{}'::jsonb THEN RETURN false; END IF;
      FOR v_key, v_value IN SELECT key, value FROM jsonb_each_text(p_response->'matches') LOOP
        IF NOT (v_key = ANY(v_option_ids)) OR NOT (v_value = ANY(v_option_ids)) THEN
          RETURN false;
        END IF;
      END LOOP;
      RETURN true;

    WHEN 'numeric' THEN
      RETURN jsonb_typeof(p_response->'value') IN ('number','string')
        AND (jsonb_typeof(p_response->'value') <> 'string' OR length(p_response->>'value') <= 100);

    WHEN 'boolean' THEN
      RETURN jsonb_typeof(p_response->'value') = 'boolean';

    WHEN 'short_text' THEN
      RETURN jsonb_typeof(p_response->'text') = 'string'
        AND length(p_response->>'text') <= 12000;

    WHEN 'long_text' THEN
      RETURN jsonb_typeof(p_response->'text') = 'string'
        AND length(p_response->>'text') <= 20000;

    ELSE
      RETURN false;
  END CASE;
EXCEPTION WHEN others THEN
  RETURN false;
END;
$function$;

REVOKE ALL ON FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.is_valid_canonical_response(uuid,text,jsonb) TO cadas_app_runtime;

DROP POLICY IF EXISTS p0_write_answer_submissions ON cadas.answer_submissions;
CREATE POLICY p0_write_answer_submissions ON cadas.answer_submissions FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'student'
    AND student_user_id = cadas.current_actor_id()
    AND EXISTS (
      SELECT 1 FROM cadas.learning_sessions ls
       WHERE ls.id = session_id
         AND ls.student_user_id = cadas.current_actor_id()
         AND ls.status = 'in_progress'
    )
    AND cadas.is_valid_canonical_response(package_version_id, question_id, response)
  );

-- package_versions SELECT policies reference assignments when evaluating teacher scope.
-- The executor needs this table privilege for policy evaluation; row visibility remains
-- constrained by p0_select_assignments and the student's actor context.
GRANT SELECT ON cadas.assignments TO cadas_assessment_executor;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0012_actor_resolution_and_provisioning_rls', 'Safe auth actor resolution, class-scoped provisioning and fail-closed RLS hardening')
ON CONFLICT (version) DO NOTHING;
