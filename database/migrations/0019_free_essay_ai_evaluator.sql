-- CADAS Free Essay Evaluator: isolated context retrieval and append-only AI result recording.
-- The application runtime never receives direct SELECT access to private rubrics or
-- direct INSERT access to assessment_results. These narrow SECURITY DEFINER functions
-- are owned by the existing NOLOGIN/NOBYPASSRLS assessment executor.

CREATE OR REPLACE FUNCTION cadas.get_essay_evaluation_context(p_submission_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'cadas'
AS $function$
DECLARE
  v_submission cadas.answer_submissions%ROWTYPE;
  v_question jsonb;
  v_rubric cadas.assessment_rubrics%ROWTYPE;
BEGIN
  IF cadas.current_actor_role() IS DISTINCT FROM 'student' THEN
    RAISE EXCEPTION 'get_essay_evaluation_context: actor must be a student' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_submission
    FROM cadas.answer_submissions
   WHERE id = p_submission_id
     AND student_user_id = cadas.current_actor_id();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'get_essay_evaluation_context: submission not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT q INTO v_question
    FROM cadas.package_versions pv,
         jsonb_array_elements(pv.manifest->'questions') AS q
   WHERE pv.id = v_submission.package_version_id
     AND q->>'id' = v_submission.question_id
   LIMIT 1;
  IF v_question IS NULL OR v_question->>'responseType' IS DISTINCT FROM 'long_text' THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_rubric
    FROM cadas.assessment_rubrics
   WHERE package_version_id = v_submission.package_version_id
     AND question_id = v_submission.question_id
     AND active = true
   LIMIT 1;
  IF NOT FOUND
     OR jsonb_typeof(v_rubric.rubric->'essayRubric') IS DISTINCT FROM 'object'
     OR (v_rubric.rubric->'essayRubric'->>'enabled')::boolean IS DISTINCT FROM true THEN
    RETURN NULL;
  END IF;

  RETURN jsonb_build_object(
    'submissionId', v_submission.id,
    'packageVersionId', v_submission.package_version_id,
    'questionId', v_submission.question_id,
    'rubricVersion', v_rubric.version,
    'question', jsonb_build_object(
      'id', v_question->>'id',
      'prompt', v_question->>'prompt',
      'responseType', v_question->>'responseType'
    ),
    'response', v_submission.response,
    'rubric', jsonb_build_object(
      'maxScore', v_rubric.rubric->'maxScore',
      'essayRubric', v_rubric.rubric->'essayRubric'
    )
  );
END;
$function$;

CREATE OR REPLACE FUNCTION cadas.record_essay_evaluation(
  p_submission_id uuid,
  p_rubric_version integer,
  p_result jsonb
)
RETURNS cadas.assessment_results
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'cadas'
AS $function$
DECLARE
  v_submission cadas.answer_submissions%ROWTYPE;
  v_question jsonb;
  v_rubric cadas.assessment_rubrics%ROWTYPE;
  v_status text;
  v_outcome text;
  v_score numeric;
  v_max_score numeric;
  v_model_id text;
  v_prompt_version text;
  v_result_row cadas.assessment_results%ROWTYPE;
BEGIN
  IF cadas.current_actor_role() IS DISTINCT FROM 'student' THEN
    RAISE EXCEPTION 'record_essay_evaluation: actor must be a student' USING ERRCODE = '42501';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended(p_submission_id::text, 0));

  SELECT * INTO v_submission
    FROM cadas.answer_submissions
   WHERE id = p_submission_id
     AND student_user_id = cadas.current_actor_id();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'record_essay_evaluation: submission not found' USING ERRCODE = 'P0002';
  END IF;

  SELECT q INTO v_question
    FROM cadas.package_versions pv,
         jsonb_array_elements(pv.manifest->'questions') AS q
   WHERE pv.id = v_submission.package_version_id
     AND q->>'id' = v_submission.question_id
   LIMIT 1;
  IF v_question IS NULL OR v_question->>'responseType' IS DISTINCT FROM 'long_text' THEN
    RAISE EXCEPTION 'record_essay_evaluation: submission is not a canonical long-text response' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_rubric
    FROM cadas.assessment_rubrics
   WHERE package_version_id = v_submission.package_version_id
     AND question_id = v_submission.question_id
     AND active = true
   LIMIT 1;
  IF NOT FOUND OR v_rubric.version <> p_rubric_version
     OR (v_rubric.rubric->'essayRubric'->>'enabled')::boolean IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'record_essay_evaluation: active essay rubric changed or is not enabled' USING ERRCODE = '40001';
  END IF;

  v_status := p_result->>'status';
  v_outcome := p_result->>'outcome';
  v_model_id := p_result->>'modelId';
  v_prompt_version := p_result->>'promptVersion';
  v_max_score := (v_rubric.rubric->>'maxScore')::numeric;

  IF jsonb_typeof(p_result) IS DISTINCT FROM 'object'
     OR jsonb_typeof(p_result->'deterministicChecks') IS DISTINCT FROM 'array'
     OR p_result->>'provider' IS DISTINCT FROM 'google'
     OR v_model_id IS NULL OR v_model_id NOT IN ('gemini-4-neon', 'gemini-4-carbon')
     OR p_result->>'thinkingLevel' IS DISTINCT FROM 'XHIGH'
     OR v_prompt_version IS DISTINCT FROM 'cadas-essay-evaluator-v1'
     OR COALESCE(jsonb_array_length(
          CASE WHEN jsonb_typeof(p_result->'dimensions') = 'array'
               THEN p_result->'dimensions' ELSE '[]'::jsonb END
        ), 0) <> 6
     OR (p_result->>'maxScore')::numeric IS DISTINCT FROM v_max_score THEN
    RAISE EXCEPTION 'record_essay_evaluation: invalid evaluator metadata or rubric binding' USING ERRCODE = '22023';
  END IF;

  IF v_status = 'assessed' THEN
    v_score := (p_result->>'score')::numeric;
    IF v_score IS NULL
       OR v_outcome IS NULL OR v_outcome NOT IN ('correct','partially_correct','incorrect')
       OR v_score < 0 OR v_score > v_max_score
       OR p_result->'confidence' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'record_essay_evaluation: assessed result is outside rubric bounds' USING ERRCODE = '22023';
    END IF;
  ELSIF v_status IN ('needs_review','unsupported') THEN
    v_score := NULL;
    IF v_outcome IS DISTINCT FROM 'needs_review'
       OR p_result->'score' IS DISTINCT FROM 'null'::jsonb THEN
      RAISE EXCEPTION 'record_essay_evaluation: abstaining result cannot contain a score' USING ERRCODE = '22023';
    END IF;
  ELSE
    RAISE EXCEPTION 'record_essay_evaluation: unsupported result status' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_result_row
    FROM cadas.assessment_results
   WHERE submission_id = p_submission_id
     AND evaluator_type = 'ai_assisted'
     AND rubric_version = p_rubric_version
     AND evaluator_version = v_model_id || ':' || v_prompt_version
   ORDER BY created_at DESC
   LIMIT 1;
  IF FOUND THEN
    RETURN v_result_row;
  END IF;

  INSERT INTO cadas.assessment_results
    (submission_id, evaluator_type, evaluator_version, score, max_score,
     outcome, confidence, rationale, rubric_version)
  VALUES
    (
      p_submission_id,
      'ai_assisted',
      v_model_id || ':' || v_prompt_version,
      v_score,
      v_max_score,
      v_outcome,
      NULL,
      jsonb_build_object(
        'schemaVersion', 'cadas.essay.evaluation.v1',
        'provider', 'google',
        'modelId', v_model_id,
        'thinkingLevel', 'XHIGH',
        'promptVersion', v_prompt_version,
        'rubricVersion', p_rubric_version,
        'latencyMs', p_result->'latencyMs',
        'feedback', p_result->'feedback',
        'dimensions', p_result->'dimensions',
        'finalAnswerStatus', p_result->'finalAnswerStatus',
        'reasoningValidity', p_result->'reasoningValidity',
        'methodClassification', p_result->'methodClassification',
        'errorClassification', p_result->'errorClassification',
        'criticalErrorCodes', p_result->'criticalErrorCodes',
        'reviewReason', p_result->'reviewReason',
        'deterministicChecks', p_result->'deterministicChecks'
      ),
      p_rubric_version
    )
  RETURNING * INTO v_result_row;

  RETURN v_result_row;
END;
$function$;

GRANT cadas_assessment_executor TO CURRENT_USER;
GRANT CREATE ON SCHEMA cadas TO cadas_assessment_executor;
ALTER FUNCTION cadas.get_essay_evaluation_context(uuid) OWNER TO cadas_assessment_executor;
ALTER FUNCTION cadas.record_essay_evaluation(uuid, integer, jsonb) OWNER TO cadas_assessment_executor;
REVOKE CREATE ON SCHEMA cadas FROM cadas_assessment_executor;
REVOKE cadas_assessment_executor FROM CURRENT_USER;

REVOKE ALL ON FUNCTION cadas.get_essay_evaluation_context(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION cadas.record_essay_evaluation(uuid, integer, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.get_essay_evaluation_context(uuid) TO cadas_app_runtime;
GRANT EXECUTE ON FUNCTION cadas.record_essay_evaluation(uuid, integer, jsonb) TO cadas_app_runtime;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0019_free_essay_ai_evaluator', 'Add actor-bound private essay context retrieval and append-only AI assessment recording')
ON CONFLICT (version) DO NOTHING;
