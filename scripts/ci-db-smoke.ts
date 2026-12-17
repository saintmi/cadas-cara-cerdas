import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for database smoke tests.");

const pool = new Pool({ connectionString });
const client = await pool.connect();

async function applyFile(path: string) {
  const sql = await readFile(path, "utf8");
  await client.query("BEGIN");
  try {
    await client.query(sql);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

try {
  const migrationsDir = join(process.cwd(), "database", "migrations");
  await applyFile(join(migrationsDir, "0001_initial_learning_core.sql"));

  const generatedAuthSchema = await readFile(join(process.cwd(), "tmp-better-auth-schema.sql"), "utf8");
  await client.query(generatedAuthSchema);

  await applyFile(join(migrationsDir, "0002_better_auth_core.sql"));
  const files = (await readdir(migrationsDir))
    .filter((name) => /^00(0[3-9]|[1-9]\d)_.*\.sql$/.test(name))
    .sort();
  for (const file of files) await applyFile(join(migrationsDir, file));

  const cadasTables = await client.query(
    "SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema='cadas' AND table_type='BASE TABLE'",
  );
  const authTables = await client.query(
    "SELECT count(*)::int AS count FROM information_schema.tables WHERE table_schema='auth' AND table_type='BASE TABLE'",
  );
  const cadasVersions = await client.query(
    "SELECT version FROM cadas.schema_migrations ORDER BY version",
  );
  const authVersions = await client.query(
    "SELECT version FROM auth.schema_migrations ORDER BY version",
  );

  if (cadasTables.rows[0].count !== 35) {
    throw new Error(`Expected 35 CADAS tables, got ${cadasTables.rows[0].count}`);
  }
  if (authTables.rows[0].count !== 5) {
    throw new Error(`Expected 5 auth tables, got ${authTables.rows[0].count}`);
  }
  const expectedCadas = [
    "0001_initial_learning_core",
    "0003_account_roles_and_student_onboarding",
    "0004_account_password_onboarding",
    "0005_unique_assignment_student_session",
    "0006_identity_and_review_uniqueness",
    "0007_teacher_mastery_decisions",
    "0008_academic_dashboard_role",
    "0009_private_assessment_rubrics",
    "0010_row_level_security",
    "0011_private_assessment_executor",
    "0012_actor_resolution_and_provisioning_rls",
    "0013_restricted_rls_guard_owner",
    "0014_restrict_class_visibility_definers",
    "0015_revoke_public_rls_helper_execution",
    "0016_assessment_executor_visibility_helpers",
    "0017_append_only_teacher_review_history",
    "0018_monotonic_teacher_review_sequence",
    "0019_free_essay_ai_evaluator",
    "0020_teacher_adjudicated_session_completion",
    "0021_media_generation_jobs",
    "0022_app_trial_review_workflow",
  ];
  const actualCadas = cadasVersions.rows.map((row) => row.version);
  if (JSON.stringify(actualCadas) !== JSON.stringify(expectedCadas)) {
    throw new Error(`Unexpected CADAS migration ledger: ${actualCadas.join(",")}`);
  }
  if (!authVersions.rows.some((row) => row.version === "0002_better_auth_core")) {
    throw new Error("Better Auth migration ledger is missing 0002.");
  }

  const trialSecurity = await client.query(
    `SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity,
            has_table_privilege('cadas_app_runtime', format('cadas.%I', c.relname), 'SELECT') AS can_select,
            has_table_privilege('cadas_app_runtime', format('cadas.%I', c.relname), 'INSERT') AS can_insert,
            has_table_privilege('cadas_app_runtime', format('cadas.%I', c.relname), 'DELETE') AS can_delete
       FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='cadas' AND c.relname = ANY($1::text[])
      ORDER BY c.relname`,
    [["package_trial_reviewers","package_trial_access","package_trial_decisions"]],
  );
  if (trialSecurity.rowCount !== 3 || trialSecurity.rows.some(row =>
      row.relrowsecurity !== true || row.relforcerowsecurity !== true ||
      (row.relname === 'package_trial_decisions' ? row.can_select !== false : row.can_select !== true) || row.can_insert !== true || row.can_delete !== false)) {
    throw new Error("Trial review tables must enforce FORCE RLS, allow scoped select/insert, and deny delete.");
  }
  const trialDecisionColumns = await client.query(
    `SELECT
       has_column_privilege('cadas_app_runtime','cadas.package_trial_decisions','reviewer_user_id','SELECT') AS can_count_distinct,
       has_column_privilege('cadas_app_runtime','cadas.package_trial_decisions','decision','SELECT') AS can_read_decision,
       has_column_privilege('cadas_app_runtime','cadas.package_trial_decisions','findings','SELECT') AS can_read_findings,
       has_column_privilege('cadas_app_runtime','cadas.package_trial_decisions','comment','SELECT') AS can_read_comments`,
  );
  if (trialDecisionColumns.rows[0].can_count_distinct !== true ||
      trialDecisionColumns.rows[0].can_read_decision !== true ||
      trialDecisionColumns.rows[0].can_read_findings !== false ||
      trialDecisionColumns.rows[0].can_read_comments !== false) {
    throw new Error("Trial decision visibility must expose quorum columns only, not peer findings or comments.");
  }

  const unprotected = await client.query(
    `SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='cadas' AND c.relkind='r' AND (c.relrowsecurity=false OR c.relforcerowsecurity=false)`,
  );
  if (unprotected.rowCount !== 0) {
    throw new Error(`Tables missing ENABLE+FORCE ROW LEVEL SECURITY: ${unprotected.rows.map((r) => r.relname).join(",")}`);
  }
  const mediaJobSecurity = await client.query(
    `SELECT c.relrowsecurity, c.relforcerowsecurity,
            has_table_privilege('cadas_app_runtime','cadas.media_generation_jobs','SELECT') AS can_select,
            has_table_privilege('cadas_app_runtime','cadas.media_generation_jobs','INSERT') AS can_insert,
            has_table_privilege('cadas_app_runtime','cadas.media_generation_jobs','UPDATE') AS can_update,
            has_table_privilege('cadas_app_runtime','cadas.media_generation_jobs','DELETE') AS can_delete,
            (SELECT count(*)::int FROM pg_policy WHERE polrelid='cadas.media_generation_jobs'::regclass) AS policy_count
       FROM pg_class c WHERE c.oid='cadas.media_generation_jobs'::regclass`,
  );
  if (
    mediaJobSecurity.rowCount !== 1 ||
    mediaJobSecurity.rows[0].relrowsecurity !== true ||
    mediaJobSecurity.rows[0].relforcerowsecurity !== true ||
    mediaJobSecurity.rows[0].can_select !== true ||
    mediaJobSecurity.rows[0].can_insert !== true ||
    mediaJobSecurity.rows[0].can_update !== true ||
    mediaJobSecurity.rows[0].can_delete !== false ||
    mediaJobSecurity.rows[0].policy_count !== 3
  ) {
    throw new Error(`Voice Studio media registry grants/RLS are unsafe: ${JSON.stringify(mediaJobSecurity.rows[0])}`);
  }

  const runtimeRole = await client.query(
    "SELECT rolsuper, rolbypassrls, rolcanlogin FROM pg_roles WHERE rolname='cadas_app_runtime'",
  );
  if (runtimeRole.rowCount !== 1 || runtimeRole.rows[0].rolsuper !== false || runtimeRole.rows[0].rolbypassrls !== false || runtimeRole.rows[0].rolcanlogin !== true) {
    throw new Error(`cadas_app_runtime role missing or has unsafe attributes: ${JSON.stringify(runtimeRole.rows[0])}`);
  }

  const assessmentExecutor = await client.query(
    `SELECT r.rolcanlogin, r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb,
            pg_get_userbyid(p.proowner) AS function_owner, p.prosecdef,
            has_function_privilege('cadas_assessment_executor','cadas.can_access_student(uuid)','EXECUTE') AS can_access_student,
            has_function_privilege('cadas_assessment_executor','cadas.can_access_class(uuid)','EXECUTE') AS can_access_class
       FROM pg_roles r
       JOIN pg_proc p ON p.proname='evaluate_and_record_submission'
       JOIN pg_namespace n ON n.oid=p.pronamespace AND n.nspname='cadas'
      WHERE r.rolname='cadas_assessment_executor'`,
  );
  if (
    assessmentExecutor.rowCount !== 1 ||
    assessmentExecutor.rows[0].rolcanlogin !== false ||
    assessmentExecutor.rows[0].rolsuper !== false ||
    assessmentExecutor.rows[0].rolbypassrls !== false ||
    assessmentExecutor.rows[0].rolcreaterole !== false ||
    assessmentExecutor.rows[0].rolcreatedb !== false ||
    assessmentExecutor.rows[0].function_owner !== "cadas_assessment_executor" ||
    assessmentExecutor.rows[0].prosecdef !== true ||
    assessmentExecutor.rows[0].can_access_student !== true ||
    assessmentExecutor.rows[0].can_access_class !== true
  ) {
    throw new Error(`Private assessment executor is missing or unsafe: ${JSON.stringify(assessmentExecutor.rows[0])}`);
  }
  const essayFunctions = await client.query(
    `SELECT p.proname, pg_get_userbyid(p.proowner) AS owner, p.prosecdef,
            has_function_privilege('cadas_app_runtime',p.oid,'EXECUTE') AS runtime_can_execute,
            NOT EXISTS (
              SELECT 1 FROM aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) a
               WHERE a.grantee=0 AND a.privilege_type='EXECUTE'
            ) AS public_cannot_execute
       FROM pg_proc p
       JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='cadas'
        AND p.proname = ANY($1::text[])
      ORDER BY p.proname`,
    [["get_essay_evaluation_context", "record_essay_evaluation"]],
  );
  if (
    essayFunctions.rowCount !== 2 ||
    essayFunctions.rows.some((row) =>
      row.owner !== "cadas_assessment_executor" ||
      row.prosecdef !== true ||
      row.runtime_can_execute !== true ||
      row.public_cannot_execute !== true
    )
  ) {
    throw new Error(`Essay evaluator functions are missing or have unsafe grants: ${JSON.stringify(essayFunctions.rows)}`);
  }

  const guardRole = await client.query(
    `SELECT rolcanlogin,rolsuper,rolcreatedb,rolcreaterole,rolbypassrls,rolinherit,
       NOT EXISTS (SELECT 1 FROM pg_auth_members WHERE member='cadas_rls_guard'::regrole) AS no_inherited_roles
       FROM pg_roles WHERE rolname='cadas_rls_guard'`,
  );
  if (
    guardRole.rowCount !== 1 ||
    guardRole.rows[0].rolcanlogin !== false ||
    guardRole.rows[0].rolsuper !== false ||
    guardRole.rows[0].rolcreatedb !== false ||
    guardRole.rows[0].rolcreaterole !== false ||
    guardRole.rows[0].rolbypassrls !== false ||
    guardRole.rows[0].rolinherit !== false ||
    guardRole.rows[0].no_inherited_roles !== true
  ) {
    throw new Error(`RLS guard role is missing or unsafe: ${JSON.stringify(guardRole.rows[0])}`);
  }
  const guardFunctions = await client.query(
    `SELECT count(*)::int AS count
       FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='cadas'
        AND p.proname = ANY($1::text[])
        AND p.prosecdef
        AND pg_get_userbyid(p.proowner)='cadas_rls_guard'
        AND COALESCE(p.proconfig,'{}'::text[]) @> ARRAY['row_security=on']
        AND NOT EXISTS (
          SELECT 1 FROM aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) a
           WHERE a.grantee=0 AND a.privilege_type='EXECUTE'
        )
        AND has_function_privilege('cadas_app_runtime',p.oid,'EXECUTE')`,
    [["resolve_auth_actor","can_assign_student_to_class","can_manage_student_competency","is_valid_canonical_response","can_access_student","can_access_class"]],
  );
  if (guardFunctions.rows[0]?.count !== 6) {
    throw new Error(`Expected six private RLS guard helpers, got ${guardFunctions.rows[0]?.count}`);
  }
  const unsafeDefiners = await client.query(
    `SELECT count(*)::int AS count
       FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='cadas' AND p.prosecdef
        AND pg_get_userbyid(p.proowner) NOT IN ('cadas_rls_guard','cadas_assessment_executor')`,
  );
  if (unsafeDefiners.rows[0]?.count !== 0) {
    throw new Error(`SECURITY DEFINER functions still owned by an untrusted role: ${unsafeDefiners.rows[0]?.count}`);
  }
  const guardGrants = await client.query(
    `SELECT has_table_privilege('cadas_rls_guard','cadas.app_users','SELECT') AS can_read_identity,
            has_table_privilege('cadas_rls_guard','cadas.app_users','INSERT') AS can_write_identity,
            has_table_privilege('cadas_rls_guard','cadas.guardian_students','SELECT') AS can_read_guardian_links,
            has_table_privilege('cadas_rls_guard','cadas.guardian_students','UPDATE') AS can_write_guardian_links,
            has_schema_privilege('cadas_rls_guard','cadas','CREATE') AS can_create_objects`,
  );
  if (
    guardGrants.rows[0]?.can_read_identity !== true ||
    guardGrants.rows[0]?.can_write_identity !== false ||
    guardGrants.rows[0]?.can_read_guardian_links !== true ||
    guardGrants.rows[0]?.can_write_guardian_links !== false ||
    guardGrants.rows[0]?.can_create_objects !== false
  ) {
    throw new Error(`RLS guard grants are not least-privilege: ${JSON.stringify(guardGrants.rows[0])}`);
  }

  const runtimeRubricGrant = await client.query(
    "SELECT has_table_privilege('cadas_app_runtime','cadas.assessment_rubrics','SELECT') AS can_select",
  );
  if (runtimeRubricGrant.rows[0]?.can_select !== true) {
    throw new Error("Runtime needs table SELECT grant for RLS-mediated rubric reads; student RLS policy must still deny row visibility.");
  }
  const studentRubricPolicy = await client.query(
    `SELECT pg_get_expr(polqual, polrelid) AS predicate
       FROM pg_policy
      WHERE polrelid='cadas.assessment_rubrics'::regclass AND polname='p0_select_assessment_rubrics'`,
  );
  if (!studentRubricPolicy.rows[0]?.predicate?.includes("'teacher'")) {
    throw new Error("Assessment rubric SELECT policy no longer restricts student visibility.");
  }

  await client.query("SELECT 1 FROM cadas.app_users");
  await client.query('SELECT id,name,email,"emailVerified",username FROM auth."user" LIMIT 0');
  await client.query('SELECT id,token,"userId" FROM auth.session LIMIT 0');
  await client.query('SELECT id,"accountId","providerId","userId",password FROM auth.account LIMIT 0');
  await client.query('SELECT id,identifier,value,"expiresAt" FROM auth.verification LIMIT 0');
  console.log("DB SMOKE PASS", JSON.stringify({
    cadasTables: cadasTables.rows[0].count,
    authTables: authTables.rows[0].count,
    cadasMigrations: actualCadas.length,
    authMigrations: authVersions.rows.length,
  }));
} finally {
  client.release();
  await pool.end();
}
