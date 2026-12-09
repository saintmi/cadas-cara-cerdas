-- Permit a student to append the final completion event after teacher adjudication.
-- Ordinary learning events remain limited to in-progress sessions.
DROP POLICY IF EXISTS p0_write_learning_events ON cadas.learning_events;
CREATE POLICY p0_write_learning_events ON cadas.learning_events FOR INSERT
  WITH CHECK (
    cadas.current_actor_role() = 'student'
    AND student_user_id = cadas.current_actor_id()
    AND EXISTS (
      SELECT 1
        FROM cadas.learning_sessions ls
       WHERE ls.id = session_id
         AND ls.student_user_id = cadas.current_actor_id()
         AND (
           ls.status = 'in_progress'
           OR (event_type = 'session.completed' AND ls.status = 'assessed')
         )
    )
  );

INSERT INTO cadas.schema_migrations(version, description)
VALUES ('0020_teacher_adjudicated_session_completion', 'Allow completion event after teacher adjudication while preserving event RLS')
ON CONFLICT (version) DO NOTHING;
