-- CADAS trial-review workflow (app-owned; production only supplies candidate/evidence).
-- Additive migration. Human decisions remain in the main application.
ALTER TABLE cadas.package_versions
  DROP CONSTRAINT IF EXISTS package_versions_publication_status_check;
ALTER TABLE cadas.package_versions
  ADD CONSTRAINT package_versions_publication_status_check
  CHECK (publication_status IN ('draft','review','approved','trial_available','published','retired'));

ALTER TABLE cadas.package_versions
  ADD COLUMN IF NOT EXISTS automated_audit_status text
    CHECK (automated_audit_status IS NULL OR automated_audit_status IN ('pass','hold','fail','not_run')),
  ADD COLUMN IF NOT EXISTS automated_audit_evidence jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS trial_safety_status text NOT NULL DEFAULT 'not_checked'
    CHECK (trial_safety_status IN ('not_checked','safe','blocked')),
  ADD COLUMN IF NOT EXISTS trial_available_at timestamptz;

CREATE TABLE IF NOT EXISTS cadas.package_trial_reviewers (
  user_id uuid PRIMARY KEY REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  trial_role text NOT NULL CHECK (trial_role IN ('trial_teacher','trial_student')),
  enabled boolean NOT NULL DEFAULT true,
  assigned_by uuid REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  CHECK (user_id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS cadas.package_trial_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  reviewer_user_id uuid NOT NULL REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  artifact_sha256 text NOT NULL CHECK (artifact_sha256 ~ '^[a-f0-9]{64}$'),
  opened_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  open_count integer NOT NULL DEFAULT 1 CHECK (open_count > 0),
  question_viewed_count integer NOT NULL DEFAULT 0 CHECK (question_viewed_count >= 0),
  answer_submission_count integer NOT NULL DEFAULT 0 CHECK (answer_submission_count >= 0),
  tried_at timestamptz,
  UNIQUE (package_version_id, reviewer_user_id, artifact_sha256)
);

CREATE TABLE IF NOT EXISTS cadas.package_trial_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_version_id uuid NOT NULL REFERENCES cadas.package_versions(id) ON DELETE RESTRICT,
  reviewer_user_id uuid NOT NULL REFERENCES cadas.app_users(id) ON DELETE RESTRICT,
  trial_role text NOT NULL CHECK (trial_role IN ('trial_teacher','trial_student')),
  artifact_sha256 text NOT NULL CHECK (artifact_sha256 ~ '^[a-f0-9]{64}$'),
  decision text NOT NULL CHECK (decision IN ('pass','needs_revision')),
  findings jsonb NOT NULL DEFAULT '[]'::jsonb,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (package_version_id, reviewer_user_id, artifact_sha256)
);

CREATE INDEX IF NOT EXISTS package_trial_access_version_idx
  ON cadas.package_trial_access(package_version_id, artifact_sha256);
CREATE INDEX IF NOT EXISTS package_trial_decisions_quorum_idx
  ON cadas.package_trial_decisions(package_version_id, artifact_sha256, trial_role, decision);

ALTER TABLE cadas.package_trial_reviewers ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadas.package_trial_reviewers FORCE ROW LEVEL SECURITY;
ALTER TABLE cadas.package_trial_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadas.package_trial_access FORCE ROW LEVEL SECURITY;
ALTER TABLE cadas.package_trial_decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cadas.package_trial_decisions FORCE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON cadas.package_trial_reviewers TO cadas_app_runtime;
GRANT SELECT, INSERT, UPDATE ON cadas.package_trial_access TO cadas_app_runtime;
GRANT SELECT, INSERT ON cadas.package_trial_decisions TO cadas_app_runtime;

DROP POLICY IF EXISTS trial_reviewers_select ON cadas.package_trial_reviewers;
CREATE POLICY trial_reviewers_select ON cadas.package_trial_reviewers FOR SELECT
  USING (user_id = cadas.current_actor_id() OR cadas.is_privileged_actor());
DROP POLICY IF EXISTS trial_reviewers_write ON cadas.package_trial_reviewers;
CREATE POLICY trial_reviewers_write ON cadas.package_trial_reviewers FOR INSERT
  WITH CHECK (cadas.current_actor_role() IN ('admin','super_admin') AND cadas.is_privileged_actor());
DROP POLICY IF EXISTS trial_reviewers_update ON cadas.package_trial_reviewers;
CREATE POLICY trial_reviewers_update ON cadas.package_trial_reviewers FOR UPDATE
  USING (cadas.current_actor_role() IN ('admin','super_admin') AND cadas.is_privileged_actor())
  WITH CHECK (cadas.current_actor_role() IN ('admin','super_admin') AND cadas.is_privileged_actor());

DROP POLICY IF EXISTS trial_access_select ON cadas.package_trial_access;
CREATE POLICY trial_access_select ON cadas.package_trial_access FOR SELECT
  USING (reviewer_user_id = cadas.current_actor_id() OR cadas.is_privileged_actor());
DROP POLICY IF EXISTS trial_access_insert ON cadas.package_trial_access;
CREATE POLICY trial_access_insert ON cadas.package_trial_access FOR INSERT
  WITH CHECK (
    reviewer_user_id = cadas.current_actor_id()
    AND EXISTS (
      SELECT 1 FROM cadas.package_trial_reviewers r
       WHERE r.user_id = cadas.current_actor_id() AND r.enabled
    )
    AND EXISTS (
      SELECT 1 FROM cadas.package_versions pv
       WHERE pv.id = package_version_id
         AND pv.publication_status = 'trial_available'
         AND pv.trial_safety_status = 'safe'
         AND lower(pv.content_sha256) = lower(artifact_sha256)
    )
  );
DROP POLICY IF EXISTS trial_access_update ON cadas.package_trial_access;
CREATE POLICY trial_access_update ON cadas.package_trial_access FOR UPDATE
  USING (reviewer_user_id = cadas.current_actor_id())
  WITH CHECK (reviewer_user_id = cadas.current_actor_id());


-- Trial reviewers may read only quorum-relevant columns; peer comments/findings stay private.
REVOKE SELECT ON cadas.package_trial_decisions FROM cadas_app_runtime;
GRANT SELECT (package_version_id, reviewer_user_id, trial_role, artifact_sha256, decision)
  ON cadas.package_trial_decisions TO cadas_app_runtime;

DROP POLICY IF EXISTS trial_decisions_select ON cadas.package_trial_decisions;
CREATE POLICY trial_decisions_select ON cadas.package_trial_decisions FOR SELECT
  USING (
    cadas.is_privileged_actor()
    OR (
      EXISTS (SELECT 1 FROM cadas.package_trial_reviewers r
               WHERE r.user_id=cadas.current_actor_id() AND r.enabled)
      AND package_trial_decisions.artifact_sha256 ~ '^[a-f0-9]{64}
    )
  );
DROP POLICY IF EXISTS trial_decisions_insert ON cadas.package_trial_decisions;
CREATE POLICY trial_decisions_insert ON cadas.package_trial_decisions FOR INSERT
  WITH CHECK (
    reviewer_user_id = cadas.current_actor_id()
    AND EXISTS (
      SELECT 1 FROM cadas.package_trial_reviewers r
       WHERE r.user_id = cadas.current_actor_id() AND r.enabled
         AND r.trial_role = trial_role
    )
    AND EXISTS (
      SELECT 1 FROM cadas.package_trial_access a
       WHERE a.package_version_id = package_trial_decisions.package_version_id
         AND a.reviewer_user_id = cadas.current_actor_id()
         AND a.artifact_sha256 = package_trial_decisions.artifact_sha256
    )
    AND EXISTS (
      SELECT 1 FROM cadas.package_versions pv
       WHERE pv.id = package_trial_decisions.package_version_id
         AND pv.publication_status = 'trial_available'
         AND lower(pv.content_sha256) = lower(package_trial_decisions.artifact_sha256)
    )
  );

DROP POLICY IF EXISTS p0_select_package_versions ON cadas.package_versions;
CREATE POLICY p0_select_package_versions ON cadas.package_versions FOR SELECT
  USING (
    (publication_status = 'published' AND cadas.current_actor_id() IS NOT NULL)
    OR cadas.is_privileged_actor()
    OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
      SELECT 1 FROM cadas.assignments a
       WHERE a.package_version_id = package_versions.id AND cadas.can_access_class(a.class_id)
    ))
    OR (publication_status = 'trial_available'
        AND EXISTS (SELECT 1 FROM cadas.package_trial_reviewers r
                     WHERE r.user_id = cadas.current_actor_id() AND r.enabled))
  );

-- Keep status updates narrowly scoped. The trial API can only publish after quorum,
-- or return a candidate to draft after a NEEDS REVISION decision.
REVOKE UPDATE ON cadas.package_versions FROM cadas_app_runtime;
GRANT UPDATE (publication_status, published_at) ON cadas.package_versions TO cadas_app_runtime;
DROP POLICY IF EXISTS p0_update_package_versions ON cadas.package_versions;
CREATE POLICY p0_update_package_versions ON cadas.package_versions FOR UPDATE
  USING (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (
      publication_status = 'trial_available'
      AND EXISTS (SELECT 1 FROM cadas.package_trial_reviewers r
                   WHERE r.user_id = cadas.current_actor_id() AND r.enabled)
    )
  )
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (
      publication_status = 'published'
      AND (SELECT count(DISTINCT d.reviewer_user_id) FROM cadas.package_trial_decisions d WHERE d.package_version_id=package_versions.id AND lower(d.artifact_sha256)=lower(package_versions.content_sha256) AND d.trial_role='trial_teacher' AND d.decision='pass') >= 2
      AND (SELECT count(DISTINCT d.reviewer_user_id) FROM cadas.package_trial_decisions d WHERE d.package_version_id=package_versions.id AND lower(d.artifact_sha256)=lower(package_versions.content_sha256) AND d.trial_role='trial_student' AND d.decision='pass') >= 2
      AND NOT EXISTS (SELECT 1 FROM cadas.package_trial_decisions d WHERE d.package_version_id=package_versions.id AND lower(d.artifact_sha256)=lower(package_versions.content_sha256) AND d.decision='needs_revision')
    )
    OR (
      publication_status = 'draft'
      AND EXISTS (
        SELECT 1 FROM cadas.package_trial_decisions d
         WHERE d.package_version_id = package_versions.id
           AND lower(d.artifact_sha256) = lower(package_versions.content_sha256)
           AND d.decision = 'needs_revision'
      )
    )
  );


INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0022_app_trial_review_workflow','App-owned automated audit evidence and hash-bound trial review quorum')
ON CONFLICT (version) DO NOTHING;

    )
  );
DROP POLICY IF EXISTS trial_decisions_insert ON cadas.package_trial_decisions;
CREATE POLICY trial_decisions_insert ON cadas.package_trial_decisions FOR INSERT
  WITH CHECK (
    reviewer_user_id = cadas.current_actor_id()
    AND EXISTS (
      SELECT 1 FROM cadas.package_trial_reviewers r
       WHERE r.user_id = cadas.current_actor_id() AND r.enabled
         AND r.trial_role = trial_role
    )
    AND EXISTS (
      SELECT 1 FROM cadas.package_trial_access a
       WHERE a.package_version_id = package_trial_decisions.package_version_id
         AND a.reviewer_user_id = cadas.current_actor_id()
         AND a.artifact_sha256 = package_trial_decisions.artifact_sha256
    )
    AND EXISTS (
      SELECT 1 FROM cadas.package_versions pv
       WHERE pv.id = package_trial_decisions.package_version_id
         AND pv.publication_status = 'trial_available'
         AND lower(pv.content_sha256) = lower(package_trial_decisions.artifact_sha256)
    )
  );

DROP POLICY IF EXISTS p0_select_package_versions ON cadas.package_versions;
CREATE POLICY p0_select_package_versions ON cadas.package_versions FOR SELECT
  USING (
    (publication_status = 'published' AND cadas.current_actor_id() IS NOT NULL)
    OR cadas.is_privileged_actor()
    OR (cadas.current_actor_role() = 'teacher' AND EXISTS (
      SELECT 1 FROM cadas.assignments a
       WHERE a.package_version_id = package_versions.id AND cadas.can_access_class(a.class_id)
    ))
    OR (publication_status = 'trial_available'
        AND EXISTS (SELECT 1 FROM cadas.package_trial_reviewers r
                     WHERE r.user_id = cadas.current_actor_id() AND r.enabled))
  );

-- Keep status updates narrowly scoped. The trial API can only publish after quorum,
-- or return a candidate to draft after a NEEDS REVISION decision.
REVOKE UPDATE ON cadas.package_versions FROM cadas_app_runtime;
GRANT UPDATE (publication_status, published_at) ON cadas.package_versions TO cadas_app_runtime;
DROP POLICY IF EXISTS p0_update_package_versions ON cadas.package_versions;
CREATE POLICY p0_update_package_versions ON cadas.package_versions FOR UPDATE
  USING (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (
      publication_status = 'trial_available'
      AND EXISTS (SELECT 1 FROM cadas.package_trial_reviewers r
                   WHERE r.user_id = cadas.current_actor_id() AND r.enabled)
    )
  )
  WITH CHECK (
    cadas.current_actor_role() IN ('super_admin','admin')
    OR (
      publication_status = 'published'
      AND (SELECT count(DISTINCT d.reviewer_user_id) FROM cadas.package_trial_decisions d WHERE d.package_version_id=package_versions.id AND lower(d.artifact_sha256)=lower(package_versions.content_sha256) AND d.trial_role='trial_teacher' AND d.decision='pass') >= 2
      AND (SELECT count(DISTINCT d.reviewer_user_id) FROM cadas.package_trial_decisions d WHERE d.package_version_id=package_versions.id AND lower(d.artifact_sha256)=lower(package_versions.content_sha256) AND d.trial_role='trial_student' AND d.decision='pass') >= 2
      AND NOT EXISTS (SELECT 1 FROM cadas.package_trial_decisions d WHERE d.package_version_id=package_versions.id AND lower(d.artifact_sha256)=lower(package_versions.content_sha256) AND d.decision='needs_revision')
    )
    OR (
      publication_status = 'draft'
      AND EXISTS (
        SELECT 1 FROM cadas.package_trial_decisions d
         WHERE d.package_version_id = package_versions.id
           AND lower(d.artifact_sha256) = lower(package_versions.content_sha256)
           AND d.decision = 'needs_revision'
      )
    )
  );


INSERT INTO cadas.schema_migrations(version,description)
VALUES ('0022_app_trial_review_workflow','App-owned automated audit evidence and hash-bound trial review quorum')
ON CONFLICT (version) DO NOTHING;
