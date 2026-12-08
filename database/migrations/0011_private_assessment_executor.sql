-- Private assessment execution boundary. The executor is deliberately NOLOGIN/NOBYPASSRLS.
DO $role$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cadas_assessment_executor') THEN
    CREATE ROLE cadas_assessment_executor NOLOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE NOINHERIT;
  END IF;
END
$role$;

GRANT USAGE ON SCHEMA cadas TO cadas_assessment_executor;
GRANT SELECT ON cadas.assessment_rubrics TO cadas_assessment_executor;
GRANT SELECT ON cadas.answer_submissions, cadas.package_versions, cadas.assessment_results TO cadas_assessment_executor;
GRANT INSERT ON cadas.assessment_results TO cadas_assessment_executor;
DROP POLICY IF EXISTS p0_assessment_executor_select_rubrics ON cadas.assessment_rubrics;
CREATE POLICY p0_assessment_executor_select_rubrics
  ON cadas.assessment_rubrics FOR SELECT TO cadas_assessment_executor
  USING (current_user = 'cadas_assessment_executor');

CREATE OR REPLACE FUNCTION cadas.evaluate_and_record_submission(p_submission_id uuid)
 RETURNS cadas.assessment_results
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'cadas'
AS $function$
DECLARE
  v_submission cadas.answer_submissions%ROWTYPE;
  v_question jsonb;
  v_response_type text;
  v_rubric_row cadas.assessment_rubrics%ROWTYPE;
  v_rubric jsonb;
  v_max_score numeric;
  v_valid_max boolean;
  v_ratio numeric;
  v_method text;
  v_score numeric;
  v_outcome text;
  v_confidence numeric;
  v_evaluator_type text;
  v_rationale jsonb;
  v_result cadas.assessment_results%ROWTYPE;
  v_selected text;
  v_selected_set text[];
  v_correct_set text[];
  v_extra_count int;
  v_match_count int;
  v_correct_count int;
  v_options_len int;
  v_actual_num numeric;
  v_raw text;
  v_actual_bool boolean;
  v_actual_order text[];
  v_expected_order text[];
  v_pos_matches int;
  v_actual_matches jsonb;
  v_expected_matches jsonb;
  v_total_pairs int;
  v_wrong_pairs int;
  v_actual_text text;
  v_accepted text[];
  v_norm_actual text;
  v_i int;
BEGIN
  IF cadas.current_actor_role() IS DISTINCT FROM 'student' THEN
    RAISE EXCEPTION 'evaluate_and_record_submission: actor must be a student' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_submission FROM cadas.answer_submissions WHERE id = p_submission_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'evaluate_and_record_submission: submission not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_submission.student_user_id IS DISTINCT FROM cadas.current_actor_id() THEN
    RAISE EXCEPTION 'evaluate_and_record_submission: submission does not belong to actor' USING ERRCODE = '42501';
  END IF;

  SELECT q INTO v_question
    FROM cadas.package_versions pv, jsonb_array_elements(pv.manifest->'questions') AS q
   WHERE pv.id = v_submission.package_version_id
     AND q->>'id' = v_submission.question_id
   LIMIT 1;
  IF v_question IS NULL THEN
    RAISE EXCEPTION 'evaluate_and_record_submission: canonical question not found for submission' USING ERRCODE = 'P0002';
  END IF;
  v_response_type := v_question->>'responseType';

  SELECT * INTO v_rubric_row
    FROM cadas.assessment_rubrics
   WHERE package_version_id = v_submission.package_version_id
     AND question_id = v_submission.question_id
     AND active = true
   LIMIT 1;

  v_confidence := NULL;
  v_outcome := NULL;

  IF NOT FOUND THEN
    v_evaluator_type := 'rubric';
    v_score := NULL;
    v_max_score := NULL;
    v_outcome := 'needs_review';
    v_rationale := jsonb_build_object('questionId', v_submission.question_id, 'reason', 'private_rubric_not_configured', 'requiresTeacherReview', true);
  ELSE
    v_rubric := v_rubric_row.rubric;
    v_valid_max := (v_rubric ? 'maxScore') AND (v_rubric->>'maxScore')::numeric > 0;
    v_max_score := CASE WHEN v_valid_max THEN (v_rubric->>'maxScore')::numeric ELSE 0 END;

    IF NOT v_valid_max THEN
      v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
      v_rationale := jsonb_build_object('reason', 'rubric_max_score_invalid', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
    ELSIF v_response_type = 'long_text' THEN
      v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
      v_rationale := jsonb_build_object('reason', 'long_text_requires_teacher_rubric_review', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
    ELSE
      v_ratio := NULL; v_method := 'exact';

      IF v_response_type = 'single_choice' AND jsonb_array_length(COALESCE(v_rubric->'correctOptionIds', '[]'::jsonb)) = 1 THEN
        v_selected := v_submission.response->>'selectedOption';
        v_ratio := CASE WHEN v_selected = (v_rubric->'correctOptionIds'->>0) THEN 1 ELSE 0 END;

      ELSIF v_response_type = 'multiple_choice' AND jsonb_array_length(COALESCE(v_rubric->'correctOptionIds', '[]'::jsonb)) > 0 THEN
        IF jsonb_typeof(v_submission.response->'selectedOptions') IS DISTINCT FROM 'array' THEN
          v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
          v_rationale := jsonb_build_object('reason', 'response_shape_unverified', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
        ELSE
          SELECT array_agg(value) INTO v_selected_set FROM jsonb_array_elements_text(v_submission.response->'selectedOptions');
          SELECT array_agg(value) INTO v_correct_set FROM jsonb_array_elements_text(v_rubric->'correctOptionIds');
          v_selected_set := COALESCE(v_selected_set, ARRAY[]::text[]);
          v_correct_set := COALESCE(v_correct_set, ARRAY[]::text[]);
          v_correct_count := array_length(v_correct_set, 1);
          SELECT count(*) INTO v_match_count FROM unnest(v_selected_set) s WHERE s = ANY (v_correct_set);
          SELECT count(*) INTO v_extra_count FROM unnest(v_selected_set) s WHERE NOT (s = ANY (v_correct_set));
          v_options_len := COALESCE(jsonb_array_length(v_question->'options'), v_correct_count);
          IF COALESCE(array_length(v_selected_set, 1), 0) = v_correct_count AND v_match_count = v_correct_count AND v_extra_count = 0 THEN
            v_ratio := 1;
          ELSIF (v_rubric->>'partialCredit')::boolean IS TRUE THEN
            v_ratio := GREATEST(0, LEAST(1, (v_match_count::numeric / v_correct_count) - (v_extra_count::numeric / GREATEST(1, v_options_len))));
          ELSE
            v_ratio := 0;
          END IF;
          v_method := CASE WHEN (v_rubric->>'partialCredit')::boolean IS TRUE THEN 'multiple_choice_partial_credit' ELSE 'multiple_choice_exact' END;
        END IF;

      ELSIF v_response_type = 'numeric' AND (v_rubric ? 'numericAnswer') THEN
        v_raw := v_submission.response->>'value';
        BEGIN
          v_actual_num := v_raw::numeric;
        EXCEPTION WHEN others THEN
          v_actual_num := NULL;
        END;
        IF v_actual_num IS NULL THEN
          v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
          v_rationale := jsonb_build_object('reason', 'numeric_response_unparseable', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
        ELSE
          v_ratio := CASE WHEN abs(v_actual_num - (v_rubric->>'numericAnswer')::numeric) <= GREATEST(0, COALESCE((v_rubric->>'numericTolerance')::numeric, 0)) THEN 1 ELSE 0 END;
          v_method := 'numeric_tolerance';
        END IF;

      ELSIF v_response_type = 'boolean' AND jsonb_typeof(v_rubric->'correctValue') = 'boolean' THEN
        v_actual_bool := (v_submission.response->>'value')::boolean;
        v_ratio := CASE WHEN v_actual_bool = (v_rubric->>'correctValue')::boolean THEN 1 ELSE 0 END;

      ELSIF v_response_type = 'ordering' AND jsonb_array_length(COALESCE(v_rubric->'correctOrder', '[]'::jsonb)) > 0 THEN
        IF jsonb_typeof(v_submission.response->'order') IS DISTINCT FROM 'array' THEN
          v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
          v_rationale := jsonb_build_object('reason', 'ordering_response_unverified', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
        ELSE
          SELECT array_agg(value) INTO v_actual_order FROM jsonb_array_elements_text(v_submission.response->'order');
          SELECT array_agg(value) INTO v_expected_order FROM jsonb_array_elements_text(v_rubric->'correctOrder');
          v_actual_order := COALESCE(v_actual_order, ARRAY[]::text[]);
          v_pos_matches := 0;
          IF COALESCE(array_length(v_actual_order, 1), 0) = COALESCE(array_length(v_expected_order, 1), 0) THEN
            FOR v_i IN 1..array_length(v_actual_order, 1) LOOP
              IF v_actual_order[v_i] = v_expected_order[v_i] THEN v_pos_matches := v_pos_matches + 1; END IF;
            END LOOP;
          END IF;
          IF COALESCE(array_length(v_actual_order, 1), 0) = array_length(v_expected_order, 1) AND (v_rubric->>'partialCredit')::boolean IS TRUE THEN
            v_ratio := v_pos_matches::numeric / array_length(v_expected_order, 1);
          ELSIF COALESCE(array_length(v_actual_order, 1), 0) = array_length(v_expected_order, 1) AND v_pos_matches = array_length(v_expected_order, 1) THEN
            v_ratio := 1;
          ELSE
            v_ratio := 0;
          END IF;
          v_method := CASE WHEN (v_rubric->>'partialCredit')::boolean IS TRUE THEN 'ordering_position_partial_credit' ELSE 'ordering_exact' END;
        END IF;

      ELSIF v_response_type = 'matching' AND jsonb_typeof(v_rubric->'correctMatches') = 'object' THEN
        v_actual_matches := v_submission.response->'matches';
        IF jsonb_typeof(v_actual_matches) IS DISTINCT FROM 'object' THEN
          v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
          v_rationale := jsonb_build_object('reason', 'matching_response_unverified', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
        ELSE
          v_expected_matches := v_rubric->'correctMatches';
          SELECT count(*) INTO v_total_pairs FROM jsonb_object_keys(v_expected_matches);
          SELECT count(*) INTO v_match_count FROM jsonb_object_keys(v_expected_matches) k WHERE v_actual_matches->>k = v_expected_matches->>k;
          SELECT count(*) INTO v_extra_count FROM jsonb_object_keys(v_actual_matches) k WHERE NOT (v_expected_matches ? k);
          v_wrong_pairs := v_total_pairs - v_match_count;
          IF (v_rubric->>'partialCredit')::boolean IS TRUE THEN
            v_ratio := GREATEST(0, LEAST(1, (v_total_pairs - (v_wrong_pairs + v_extra_count))::numeric / GREATEST(1, v_total_pairs)));
          ELSE
            v_ratio := CASE WHEN v_match_count = v_total_pairs AND v_extra_count = 0
                              AND (SELECT count(*) FROM jsonb_object_keys(v_actual_matches)) = v_total_pairs
                         THEN 1 ELSE 0 END;
          END IF;
          v_method := CASE WHEN (v_rubric->>'partialCredit')::boolean IS TRUE THEN 'matching_pair_partial_credit' ELSE 'matching_exact' END;
        END IF;

      ELSIF v_response_type = 'short_text' AND jsonb_array_length(COALESCE(v_rubric->'acceptedAnswers', '[]'::jsonb)) > 0 THEN
        IF jsonb_typeof(v_submission.response->'text') IS DISTINCT FROM 'string' THEN
          v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
          v_rationale := jsonb_build_object('reason', 'text_response_unverified', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
        ELSE
          v_actual_text := v_submission.response->>'text';
          v_norm_actual := lower(regexp_replace(trim(both from normalize(v_actual_text, NFKC)), '\s+', ' ', 'g'));
          SELECT array_agg(value) INTO v_accepted FROM jsonb_array_elements_text(v_rubric->'acceptedAnswers');
          SELECT EXISTS (
            SELECT 1 FROM unnest(v_accepted) a
             WHERE lower(regexp_replace(trim(both from normalize(a, NFKC)), '\s+', ' ', 'g')) = v_norm_actual
          ) INTO v_valid_max;
          v_ratio := CASE WHEN v_valid_max THEN 1 ELSE 0 END;
          v_method := 'normalized_accepted_text';
        END IF;
      ELSE
        v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
        v_rationale := jsonb_build_object('reason', 'rubric_missing_or_unsupported', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
      END IF;

      IF v_outcome IS NULL THEN
        IF v_ratio IS NULL THEN
          v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
          v_rationale := jsonb_build_object('reason', 'assessment_unresolved', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
        ELSE
          v_score := round(v_max_score * v_ratio, 3);
          v_outcome := CASE WHEN v_ratio = 1 THEN 'correct' WHEN v_ratio > 0 THEN 'partially_correct' ELSE 'incorrect' END;
          IF (v_rubric ? 'minimumConfidence') THEN
            v_outcome := 'needs_review'; v_score := NULL; v_evaluator_type := 'rubric';
            v_rationale := jsonb_build_object('reason', 'confidence_calibration_unavailable', 'questionId', v_submission.question_id, 'requiresTeacherReview', true);
          ELSE
            v_evaluator_type := CASE WHEN v_method LIKE '%partial%' OR v_method LIKE '%normalized%' OR v_method LIKE '%tolerance%' THEN 'rubric' ELSE 'deterministic' END;
            v_rationale := jsonb_build_object('questionId', v_submission.question_id, 'method', v_method, 'awardedRatio', v_ratio, 'maxScore', v_max_score, 'requiresTeacherReview', false);
          END IF;
        END IF;
      END IF;
    END IF;
  END IF;

  INSERT INTO cadas.assessment_results
    (submission_id, evaluator_type, evaluator_version, score, max_score, outcome, confidence, rationale, rubric_version)
  VALUES
    (p_submission_id, v_evaluator_type, 'cadas-assessment-v1', v_score, v_max_score, v_outcome, v_confidence, v_rationale, v_rubric_row.version)
  RETURNING * INTO v_result;

  RETURN v_result;
END;
$function$;

-- PostgreSQL requires CREATE on the containing schema when changing function owner.
GRANT cadas_assessment_executor TO CURRENT_USER;
GRANT CREATE ON SCHEMA cadas TO cadas_assessment_executor;
ALTER FUNCTION cadas.evaluate_and_record_submission(uuid) OWNER TO cadas_assessment_executor;
REVOKE CREATE ON SCHEMA cadas FROM cadas_assessment_executor;
REVOKE cadas_assessment_executor FROM CURRENT_USER;
REVOKE ALL ON FUNCTION cadas.evaluate_and_record_submission(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION cadas.evaluate_and_record_submission(uuid) TO cadas_app_runtime;

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0011_private_assessment_executor', 'Isolated non-login evaluator role and private assessment function')
ON CONFLICT (version) DO NOTHING;
