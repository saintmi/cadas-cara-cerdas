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

  if (cadasTables.rows[0].count !== 31) {
    throw new Error(`Expected 31 CADAS tables, got ${cadasTables.rows[0].count}`);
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
  ];
  const actualCadas = cadasVersions.rows.map((row) => row.version);
  if (JSON.stringify(actualCadas) !== JSON.stringify(expectedCadas)) {
    throw new Error(`Unexpected CADAS migration ledger: ${actualCadas.join(",")}`);
  }
  if (!authVersions.rows.some((row) => row.version === "0002_better_auth_core")) {
    throw new Error("Better Auth migration ledger is missing 0002.");
  }

  const unprotected = await client.query(
    `SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='cadas' AND c.relkind='r' AND (c.relrowsecurity=false OR c.relforcerowsecurity=false)`,
  );
  if (unprotected.rowCount !== 0) {
    throw new Error(`Tables missing ENABLE+FORCE ROW LEVEL SECURITY: ${unprotected.rows.map((r) => r.relname).join(",")}`);
  }
  const runtimeRole = await client.query(
    "SELECT rolsuper, rolbypassrls, rolcanlogin FROM pg_roles WHERE rolname='cadas_app_runtime'",
  );
  if (runtimeRole.rowCount !== 1 || runtimeRole.rows[0].rolsuper !== false || runtimeRole.rows[0].rolbypassrls !== false || runtimeRole.rows[0].rolcanlogin !== true) {
    throw new Error(`cadas_app_runtime role missing or has unsafe attributes: ${JSON.stringify(runtimeRole.rows[0])}`);
  }

  const assessmentExecutor = await client.query(
    `SELECT r.rolcanlogin, r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb,
            pg_get_userbyid(p.proowner) AS function_owner, p.prosecdef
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
    assessmentExecutor.rows[0].prosecdef !== true
  ) {
    throw new Error(`Private assessment executor is missing or unsafe: ${JSON.stringify(assessmentExecutor.rows[0])}`);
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
