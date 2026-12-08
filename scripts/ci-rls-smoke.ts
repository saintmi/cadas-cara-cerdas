// P0 Row-Level Security integration test.
//
// This is the test the P0 acceptance gate actually requires: it connects as the real
// restricted runtime role (cadas_app_runtime — not the migration/owner role) and proves,
// against a live Postgres instance, that:
//   - current_user/session_user under CADAS_RUNTIME_DATABASE_URL really is cadas_app_runtime,
//     and it has neither SUPERUSER nor BYPASSRLS.
//   - With no actor context set, every cadas.* table is invisible (default deny).
//   - A student can only ever see/insert their own rows; a second student is fully isolated
//     (SELECT and INSERT, not just SELECT).
//   - A teacher can see/insert only for students in a class they teach; an unrelated student
//     is invisible to them.
//   - A guardian can see only the student(s) they are actually linked to.
//   - Attempting to write a row that impersonates/targets someone else is rejected by RLS
//     (SQLSTATE 42501) — including a direct privilege-escalation attempt (a student inserting
//     an 'admin' app_users row).
//   - No DELETE is possible on application data under this role at all (matches: no
//     api-handler ever deletes a cadas.* row), from any role including super_admin.
//   - SET ROLE really does change which policies apply: BYPASSRLS on the owner login role does
//     not carry over once the effective role is switched to cadas_app_runtime, and reverts when
//     the role is reset.
//
// Fixtures are created and cleaned up through the privileged owner pool (DATABASE_URL) in a
// plain committed transaction, not a rolled-back one: the assertions below run from a
// *separate* connection authenticated as cadas_app_runtime, so the fixtures must actually be
// committed to be visible to it (this is why ci-learning-smoke.ts's single rolled-back
// transaction pattern doesn't apply here — this test is specifically about cross-connection,
// cross-role enforcement). Fixtures are deleted again at the end regardless of outcome.
import { randomUUID } from "node:crypto";
import { Pool } from "pg";

const ownerUrl = process.env.DATABASE_URL;
const runtimeUrl = process.env.CADAS_RUNTIME_DATABASE_URL;
if (!ownerUrl) throw new Error("DATABASE_URL is required (owner/migration role, for fixture setup+teardown).");
if (!runtimeUrl) throw new Error("CADAS_RUNTIME_DATABASE_URL is required (cadas_app_runtime, the role under test).");

const ownerPool = new Pool({ connectionString: ownerUrl });
const runtimePool = new Pool({ connectionString: runtimeUrl });

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`RLS SMOKE FAILED: ${message}`);
}

async function expectDenied(fn: () => Promise<unknown>, message: string) {
  try {
    await fn();
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "42501") return;
    throw new Error(`RLS SMOKE FAILED: ${message} (expected SQLSTATE 42501, got ${code ?? String(error)})`);
  }
  throw new Error(`RLS SMOKE FAILED: ${message} (statement succeeded but should have been denied)`);
}

/** Runs `sql` on the runtime (cadas_app_runtime) pool with transaction-local actor context. */
async function asActor(
  actorId: string | null,
  role: string | null,
  sql: string,
  params: unknown[] = [],
  provisioningClassId?: string,
) {
  const client = await runtimePool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('cadas.user_id',$1,true), set_config('cadas.user_role',$2,true)", [actorId, role]);
    if (provisioningClassId) await client.query("SELECT set_config('cadas.provisioning_class_id',$1,true)", [provisioningClassId]);
    const result = await client.query(sql, params);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

const ids = {
  studentA: randomUUID(), studentB: randomUUID(), studentC: randomUUID(), teacher: randomUUID(),
  teacherOther: randomUUID(), guardian: randomUUID(), admin: randomUUID(),
  subject: randomUUID(), level: randomUUID() as string, program: randomUUID(),
  classId: randomUUID(), otherClassId: randomUUID(),
  competency: randomUUID(), competencyCode: `RLS-COMP-${randomUUID().slice(0, 8)}`,
  packageId: randomUUID(), versionId: randomUUID(), packageCode: `RLS-PKG-${randomUUID().slice(0, 8)}`,
  assignment: randomUUID(), sessionA: randomUUID(), studentAAuthSubject: `better-auth-${randomUUID()}`,
};

let createdAcademicLevel = false;

async function setupFixtures() {
  const client = await ownerPool.connect();
  try {
    await client.query("BEGIN");
    const user = (id: string, role: string, name: string) =>
      client.query(
        `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
         VALUES($1::uuid,'ci',$1::text,$2,$3,$4,'active')`,
        [id, `rls-${id}@example.test`, name, role],
      );
    await user(ids.studentA, "student", "RLS Student A");
    await client.query("UPDATE cadas.app_users SET auth_provider='better-auth',auth_subject=$2 WHERE id=$1", [ids.studentA, ids.studentAAuthSubject]);
    await user(ids.studentB, "student", "RLS Student B");
    await user(ids.teacher, "teacher", "RLS Teacher");
    await user(ids.teacherOther, "teacher", "RLS Other Teacher");
    await user(ids.guardian, "guardian", "RLS Guardian");
    await user(ids.admin, "admin", "RLS Admin");
    await client.query("INSERT INTO cadas.student_profiles(user_id,student_code) VALUES($1,$2),($3,$4)",
      [ids.studentA, `RLS-A-${ids.studentA.slice(0, 8)}`, ids.studentB, `RLS-B-${ids.studentB.slice(0, 8)}`]);
    await client.query("INSERT INTO cadas.teacher_profiles(user_id) VALUES($1),($2)", [ids.teacher, ids.teacherOther]);
    await client.query("INSERT INTO cadas.guardian_profiles(user_id) VALUES($1)", [ids.guardian]);
    // Guardian is linked to Student A ONLY — Student B must stay invisible to this guardian.
    await client.query("INSERT INTO cadas.guardian_students(guardian_user_id,student_user_id,relationship) VALUES($1,$2,'parent')",
      [ids.guardian, ids.studentA]);

    await client.query("INSERT INTO cadas.subjects(id,code,name) VALUES($1,$2,'RLS Subject')", [ids.subject, `RLS-SUB-${ids.subject.slice(0, 8)}`]);
    // academic_levels has a natural-key UNIQUE(education_level,grade), not a surrogate-only
    // key — a fresh test run can't assume a given (level,grade) pair is free in a shared
    // non-prod database, and the exact level doesn't matter to this test. Reuse any existing
    // row; only create one (with a grade unlikely to collide) if the table is empty.
    const existingLevel = await client.query("SELECT id FROM cadas.academic_levels LIMIT 1");
    if (existingLevel.rowCount === 1) {
      ids.level = existingLevel.rows[0].id as string;
    } else {
      await client.query("INSERT INTO cadas.academic_levels(id,education_level,grade) VALUES($1,'SD',1)", [ids.level]);
      createdAcademicLevel = true;
    }
    await client.query("INSERT INTO cadas.programs(id,code,name,program_type) VALUES($1,$2,'RLS Program','regular')", [ids.program, `RLS-PROG-${ids.program.slice(0, 8)}`]);
    await client.query(
      `INSERT INTO cadas.classes(id,code,name,program_id,subject_id,academic_level_id) VALUES
         ($1,$2,'RLS Class',$4,$5,$6),($3,$7,'RLS Other Class',$4,$5,$6)`,
      [ids.classId, `RLS-CLS-${ids.classId.slice(0, 8)}`, ids.otherClassId, ids.program, ids.subject, ids.level, `RLS-OCLS-${ids.otherClassId.slice(0, 8)}`],
    );
    // Only Student A is a member of the class Teacher teaches; Student B is in neither this
    // class nor teacherOther's class, so Student B is reachable only by super_admin/admin.
    await client.query("INSERT INTO cadas.class_members(class_id,student_user_id) VALUES($1,$2)", [ids.classId, ids.studentA]);
    await client.query("INSERT INTO cadas.class_teachers(class_id,teacher_user_id) VALUES($1,$2),($3,$4)",
      [ids.classId, ids.teacher, ids.otherClassId, ids.teacherOther]);

    await client.query("INSERT INTO cadas.competencies(id,code,subject_id,academic_level_id,name) VALUES($1,$2,$3,$4,'RLS Competency')",
      [ids.competency, ids.competencyCode, ids.subject, ids.level]);
    await client.query("INSERT INTO cadas.learning_packages(id,package_code,subject_id,academic_level_id,title) VALUES($1,$2,$3,$4,'RLS Package')",
      [ids.packageId, ids.packageCode, ids.subject, ids.level]);
    const manifest = {
      schemaVersion: "1.0", packageCode: ids.packageCode, version: "1.0.0", packageType: "core_learning",
      competencies: [ids.competency],
      questions: [
        { id: "Q01", responseType: "single_choice", prompt: "RLS question", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }] },
        { id: "Q02", responseType: "multiple_choice", prompt: "RLS multiple choice", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }, { id: "C", text: "C" }] },
      ],
    };
    await client.query(
      `INSERT INTO cadas.package_versions(id,package_id,version,package_type,manifest,content_uri,content_sha256,publication_status,published_at)
       VALUES($1,$2,'1.0.0','core_learning',$3::jsonb,'https://example.test/rls.html',repeat('a',64),'published',now())`,
      [ids.versionId, ids.packageId, JSON.stringify(manifest)],
    );
    await client.query("INSERT INTO cadas.package_competencies(package_version_id,competency_id) VALUES($1,$2)", [ids.versionId, ids.competency]);
    await client.query(
      "INSERT INTO cadas.assessment_rubrics(package_version_id,question_id,rubric,created_by) VALUES($1,'Q01',$2::jsonb,$3)",
      [ids.versionId, JSON.stringify({ maxScore: 10, correctOptionIds: ["B"] }), ids.teacher],
    );
    await client.query(
      `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by,available_at,due_at)
       VALUES($1,$2,$3,'RLS Assignment','available',$4,now()-interval '1 hour',now()+interval '1 day')`,
      [ids.assignment, ids.classId, ids.versionId, ids.teacher],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function teardownFixtures() {
  const client = await ownerPool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM cadas.teacher_reviews WHERE submission_id IN (SELECT id FROM cadas.answer_submissions WHERE session_id=$1)", [ids.sessionA]);
    await client.query("DELETE FROM cadas.assessment_results WHERE submission_id IN (SELECT id FROM cadas.answer_submissions WHERE session_id=$1)", [ids.sessionA]);
    await client.query("DELETE FROM cadas.answer_submissions WHERE session_id=$1", [ids.sessionA]);
    await client.query("DELETE FROM cadas.learning_sessions WHERE id=$1", [ids.sessionA]);
    await client.query("DELETE FROM cadas.assignments WHERE id=$1", [ids.assignment]);
    await client.query("DELETE FROM cadas.mastery_decisions WHERE student_user_id=$1", [ids.studentA]);
    await client.query("DELETE FROM cadas.student_progress WHERE student_user_id=$1", [ids.studentA]);
    await client.query("DELETE FROM cadas.assessment_rubrics WHERE package_version_id=$1", [ids.versionId]);
    await client.query("DELETE FROM cadas.package_competencies WHERE package_version_id=$1", [ids.versionId]);
    await client.query("DELETE FROM cadas.package_versions WHERE id=$1", [ids.versionId]);
    await client.query("DELETE FROM cadas.learning_packages WHERE id=$1", [ids.packageId]);
    await client.query("DELETE FROM cadas.competencies WHERE id=$1", [ids.competency]);
    await client.query("DELETE FROM cadas.class_teachers WHERE class_id IN ($1,$2)", [ids.classId, ids.otherClassId]);
    await client.query("DELETE FROM cadas.class_members WHERE class_id=$1", [ids.classId]);
    await client.query("DELETE FROM cadas.classes WHERE id IN ($1,$2)", [ids.classId, ids.otherClassId]);
    await client.query("DELETE FROM cadas.programs WHERE id=$1", [ids.program]);
    if (createdAcademicLevel) {
      await client.query("DELETE FROM cadas.academic_levels WHERE id=$1", [ids.level]);
    }
    await client.query("DELETE FROM cadas.subjects WHERE id=$1", [ids.subject]);
    await client.query("DELETE FROM cadas.guardian_students WHERE guardian_user_id=$1", [ids.guardian]);
    await client.query("DELETE FROM cadas.guardian_profiles WHERE user_id=$1", [ids.guardian]);
    await client.query("DELETE FROM cadas.teacher_profiles WHERE user_id IN ($1,$2)", [ids.teacher, ids.teacherOther]);
    await client.query("DELETE FROM cadas.student_profiles WHERE user_id IN ($1,$2,$3)", [ids.studentA, ids.studentB, ids.studentC]);
    await client.query("DELETE FROM cadas.app_users WHERE id IN ($1,$2,$3,$4,$5,$6,$7)",
      [ids.studentA, ids.studentB, ids.studentC, ids.teacher, ids.teacherOther, ids.guardian, ids.admin]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  await setupFixtures();

  // --- identity of the runtime connection itself ---
  const who = await asActor(null, null, "SELECT current_user, session_user");
  assert(who.rows[0].current_user === "cadas_app_runtime", `runtime pool must authenticate as cadas_app_runtime, got ${who.rows[0].current_user}`);
  const attrs = await asActor(null, null,
    "SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname=current_user");
  assert(attrs.rows[0].rolsuper === false, "cadas_app_runtime must not be SUPERUSER");
  assert(attrs.rows[0].rolbypassrls === false, "cadas_app_runtime must not have BYPASSRLS");

  // --- narrow Better Auth actor resolver works with no caller actor context ---
  const resolvedActor = await asActor(null, null,
    "SELECT app_user_id,display_name,role,status FROM cadas.resolve_auth_actor($1)",
    [ids.studentAAuthSubject]);
  assert(resolvedActor.rowCount === 1 && resolvedActor.rows[0].app_user_id === ids.studentA &&
    resolvedActor.rows[0].role === "student" && resolvedActor.rows[0].status === "active",
    "restricted runtime role must resolve only the minimal Better Auth actor identity");

  // SECURITY DEFINER helpers must not be owned by the elevated Neon migration owner.
  const guardRole = await asActor(null, null,
    `SELECT rolcanlogin,rolsuper,rolcreatedb,rolcreaterole,rolbypassrls,rolinherit,
       NOT EXISTS (
         SELECT 1 FROM pg_auth_members
          WHERE member='cadas_rls_guard'::regrole
       ) AND NOT EXISTS (
         SELECT 1 FROM pg_auth_members
          WHERE member='cadas_app_runtime'::regrole
            AND roleid='cadas_rls_guard'::regrole
            AND (inherit_option OR set_option)
       ) AS no_untrusted_memberships
       FROM pg_roles WHERE rolname='cadas_rls_guard'`);
  assert(guardRole.rowCount === 1 && guardRole.rows[0].rolcanlogin === false &&
    guardRole.rows[0].rolsuper === false && guardRole.rows[0].rolcreatedb === false &&
    guardRole.rows[0].rolcreaterole === false && guardRole.rows[0].rolbypassrls === false &&
    guardRole.rows[0].rolinherit === false && guardRole.rows[0].no_untrusted_memberships === true,
    "cadas_rls_guard must be NOLOGIN, NOINHERIT, non-superuser, non-BYPASSRLS and have no untrusted role memberships");
  const guardFunctions = await asActor(null, null,
    `SELECT count(*)::int AS owned
       FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
      WHERE n.nspname='cadas' AND p.proname = ANY($1::text[])
        AND p.prosecdef AND pg_get_userbyid(p.proowner)='cadas_rls_guard'
        AND COALESCE(p.proconfig,'{}'::text[]) @> ARRAY['row_security=on']
        AND NOT EXISTS (
          SELECT 1 FROM aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) a
           WHERE a.grantee=0 AND a.privilege_type='EXECUTE'
        )`,
    [["resolve_auth_actor","can_assign_student_to_class","can_manage_student_competency","is_valid_canonical_response","can_access_student","can_access_class"]]);
  assert(guardFunctions.rows[0].owned === 6,
    "all six SECURITY DEFINER RLS helpers must be owned by the restricted guard role with row_security=on");
  const guardPrivileges = await asActor(null, null,
    `SELECT has_table_privilege('cadas_rls_guard','cadas.app_users','SELECT') AS can_read_identity,
            has_table_privilege('cadas_rls_guard','cadas.app_users','INSERT') AS can_write_identity,
            has_table_privilege('cadas_rls_guard','cadas.package_versions','SELECT') AS can_read_manifest,
            has_table_privilege('cadas_rls_guard','cadas.package_versions','UPDATE') AS can_write_manifest,
            has_table_privilege('cadas_rls_guard','cadas.guardian_students','SELECT') AS can_read_guardian_links,
            has_table_privilege('cadas_rls_guard','cadas.guardian_students','UPDATE') AS can_write_guardian_links,
            has_schema_privilege('cadas_rls_guard','cadas','CREATE') AS can_create_objects`);
  assert(guardPrivileges.rows[0].can_read_identity === true &&
    guardPrivileges.rows[0].can_write_identity === false &&
    guardPrivileges.rows[0].can_read_manifest === true &&
    guardPrivileges.rows[0].can_write_manifest === false &&
    guardPrivileges.rows[0].can_read_guardian_links === true &&
    guardPrivileges.rows[0].can_write_guardian_links === false &&
    guardPrivileges.rows[0].can_create_objects === false,
    "guard role must have only the explicit read privileges required by helper functions");
  await expectDenied(
    () => asActor(null, null, "SET ROLE cadas_rls_guard"),
    "runtime role must not be able to assume the RLS guard function owner",
  );

  // --- teacher may provision only into a class they teach ---
  await asActor(ids.teacher, "teacher",
    "INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status) VALUES($1,'better-auth',$2,$3,'RLS Provisioned Student','student','active')",
    [ids.studentC, `auth-${ids.studentC}`, `student-${ids.studentC}@example.test`], ids.classId);
  await asActor(ids.teacher, "teacher",
    "INSERT INTO cadas.student_profiles(user_id,student_code) VALUES($1,$2)",
    [ids.studentC, `RLS-C-${ids.studentC.slice(0,8)}`], ids.classId);
  await asActor(ids.teacher, "teacher",
    "INSERT INTO cadas.class_members(class_id,student_user_id) VALUES($1,$2)",
    [ids.classId, ids.studentC], ids.classId);
  const teacherSeesProvisioned = await asActor(ids.teacher, "teacher",
    "SELECT id FROM cadas.app_users WHERE id=$1", [ids.studentC]);
  assert(teacherSeesProvisioned.rowCount === 1, "teacher must see student provisioned into their own class");
  await expectDenied(
    () => asActor(ids.teacher, "teacher",
      "INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status) VALUES($1,'better-auth',$2,$3,'Out-of-class Student','student','active')",
      [randomUUID(), randomUUID(), `outside-${randomUUID()}@example.test`], ids.otherClassId),
    "teacher provisioning into a class they do not teach must be denied by RLS",
  );

  // --- every cadas table is FORCE RLS protected and runtime has no DELETE grant ---
  const rlsCoverage = await asActor(null, null,
    `SELECT count(*)::int AS unsafe
       FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='cadas' AND c.relkind='r'
        AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity)`);
  assert(rlsCoverage.rows[0].unsafe === 0,
    "every cadas table must have ENABLE and FORCE ROW LEVEL SECURITY");
  const deleteGrants = await asActor(null, null,
    `SELECT count(*)::int AS unsafe
       FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='cadas' AND c.relkind='r'
        AND has_table_privilege(current_user,c.oid,'DELETE')`);
  assert(deleteGrants.rows[0].unsafe === 0,
    "cadas_app_runtime must not have DELETE privilege on any cadas table");

  // --- default deny with no actor context ---
  const noActor = await asActor(null, null, "SELECT count(*)::int AS n FROM cadas.app_users");
  assert(noActor.rows[0].n === 0, "with no actor context set, no app_users rows should be visible");

  // --- student sees only self ---
  const selfOnly = await asActor(ids.studentA, "student", "SELECT id FROM cadas.app_users ORDER BY id");
  assert(selfOnly.rowCount === 1 && selfOnly.rows[0].id === ids.studentA, "student must see only their own app_users row");

  // --- student A cannot see student B anywhere ---
  const crossStudent = await asActor(ids.studentB, "student",
    "SELECT id FROM cadas.app_users WHERE id=$1", [ids.studentA]);
  assert(crossStudent.rowCount === 0, "student B must not be able to select student A's row");

  // --- student A can start their own session on an assignment they're a member for ---
  const sessionInsert = await asActor(ids.studentA, "student",
    `INSERT INTO cadas.learning_sessions(id,assignment_id,student_user_id,package_version_id,status)
     VALUES($1,$2,$3,$4,'in_progress') RETURNING id`,
    [ids.sessionA, ids.assignment, ids.studentA, ids.versionId]);
  assert(sessionInsert.rowCount === 1, "student A's own, legitimate session insert must succeed");

  // --- database RLS validates canonical answer shape even when API validation is bypassed ---
  await expectDenied(
    () => asActor(ids.studentA, "student",
      `INSERT INTO cadas.answer_submissions(session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
       VALUES($1,$2,$3,'Q02',1,$4,'{"selectedOptions":["A","A"]}'::jsonb)`,
      [ids.sessionA, ids.studentA, ids.versionId, `rls-duplicate-option-${randomUUID()}`]),
    "duplicate multiple-choice option IDs must be rejected by the database RLS check",
  );
  await expectDenied(
    () => asActor(ids.studentA, "student",
      `INSERT INTO cadas.answer_submissions(session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
       VALUES($1,$2,$3,'Q01',1,$4,'{"selectedOption":"UNKNOWN"}'::jsonb)`,
      [ids.sessionA, ids.studentA, ids.versionId, `rls-unknown-option-${randomUUID()}`]),
    "unknown canonical option IDs must be rejected by the database RLS check",
  );

  // --- student B cannot insert an answer into student A's session, even naming themself ---
  await expectDenied(
    () => asActor(ids.studentB, "student",
      `INSERT INTO cadas.answer_submissions(session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
       VALUES($1,$2,$3,'Q01',1,$4,'{"selectedOption":"A"}'::jsonb)`,
      [ids.sessionA, ids.studentB, ids.versionId, `rls-evil-${randomUUID()}`]),
    "student B inserting an answer into student A's session must be denied",
  );

  // --- student A's own answer submission succeeds ---
  const answerKey = `rls-legit-${randomUUID()}`;
  const answerInsert = await asActor(ids.studentA, "student",
    `INSERT INTO cadas.answer_submissions(session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
     VALUES($1,$2,$3,'Q01',1,$4,'{"selectedOption":"B"}'::jsonb) RETURNING id`,
    [ids.sessionA, ids.studentA, ids.versionId, answerKey]);
  assert(answerInsert.rowCount === 1, "student A's own answer submission must succeed");
  const submissionId = answerInsert.rows[0].id as string;

  // --- runtime students cannot forge their own assessment result ---
  await expectDenied(
    () => asActor(ids.studentA, "student",
      `INSERT INTO cadas.assessment_results
         (submission_id,evaluator_type,evaluator_version,score,max_score,outcome,confidence,rationale,rubric_version)
       VALUES($1,'deterministic','forged',10,10,'correct',1,'{}'::jsonb,1)`,
      [submissionId]),
    "student runtime must not insert or forge assessment results",
  );

  // --- answer-key rubric visibility is limited to teachers of assigned classes ---
  const ownRubric = await asActor(ids.teacher, "teacher",
    "SELECT id FROM cadas.assessment_rubrics WHERE package_version_id=$1", [ids.versionId]);
  assert(ownRubric.rowCount === 1, "assigned teacher must see rubric for their assigned package");
  const foreignRubric = await asActor(ids.teacherOther, "teacher",
    "SELECT id FROM cadas.assessment_rubrics WHERE package_version_id=$1", [ids.versionId]);
  assert(foreignRubric.rowCount === 0, "unrelated teacher must not see another class's private rubric");

  // --- teacher progress/mastery writes require assigned competency evidence ---
  const progressInsert = await asActor(ids.teacher, "teacher",
    `INSERT INTO cadas.student_progress(student_user_id,competency_id,status,evidence_count,last_evidence_at)
     VALUES($1,$2,'ready_for_review',1,now()) RETURNING student_user_id`,
    [ids.studentA, ids.competency]);
  assert(progressInsert.rowCount === 1, "assigned teacher may record progress for evidenced competency");
  await expectDenied(
    () => asActor(ids.teacherOther, "teacher",
      `INSERT INTO cadas.student_progress(student_user_id,competency_id,status,evidence_count,last_evidence_at)
       VALUES($1,$2,'ready_for_review',1,now())`,
      [ids.studentA, ids.competency]),
    "unrelated teacher must not write progress for a student outside their class",
  );
  await expectDenied(
    () => asActor(ids.teacher, "teacher",
      "UPDATE cadas.student_progress SET status='teacher_confirmed',updated_at=now() WHERE student_user_id=$1 AND competency_id=$2",
      [ids.studentA, ids.competency]),
    "teacher cannot promote mastery without an append-only matching mastery decision",
  );
  const masteryInsert = await asActor(ids.teacher, "teacher",
    `INSERT INTO cadas.mastery_decisions(student_user_id,competency_id,teacher_user_id,decision)
     VALUES($1,$2,$3,'teacher_confirmed') RETURNING id`,
    [ids.studentA, ids.competency, ids.teacher]);
  assert(masteryInsert.rowCount === 1, "assigned teacher may record mastery for evidenced competency");
  await asActor(ids.teacher, "teacher",
    "UPDATE cadas.student_progress SET status='teacher_confirmed',updated_at=now() WHERE student_user_id=$1 AND competency_id=$2",
    [ids.studentA, ids.competency]);


  // --- teacher of the class can see and review it; unrelated teacher/student cannot see it ---
  const teacherSees = await asActor(ids.teacher, "teacher",
    "SELECT id FROM cadas.answer_submissions WHERE id=$1", [submissionId]);
  assert(teacherSees.rowCount === 1, "the class's own teacher must see the submission");
  const otherTeacherBlind = await asActor(ids.teacherOther, "teacher",
    "SELECT id FROM cadas.answer_submissions WHERE id=$1", [submissionId]);
  assert(otherTeacherBlind.rowCount === 0, "a teacher not assigned to this class must not see the submission");
  const otherTeacherBlindToStudent = await asActor(ids.teacherOther, "teacher",
    "SELECT id FROM cadas.app_users WHERE id=$1", [ids.studentA]);
  assert(otherTeacherBlindToStudent.rowCount === 0, "a teacher not assigned to the student's class must not see the student");

  const reviewInsert = await asActor(ids.teacher, "teacher",
    `INSERT INTO cadas.teacher_reviews(submission_id,teacher_user_id,decision,notes)
     VALUES($1,$2,'confirmed','RLS smoke review') RETURNING id`,
    [submissionId, ids.teacher]);
  assert(reviewInsert.rowCount === 1, "the assigned teacher's own review insert must succeed");
  await expectDenied(
    () => asActor(ids.teacherOther, "teacher",
      `INSERT INTO cadas.teacher_reviews(submission_id,teacher_user_id,decision)
       VALUES($1,$2,'confirmed')`,
      [submissionId, ids.teacherOther]),
    "an unrelated teacher's review insert for a student outside their class must be denied",
  );

  // --- guardian sees the linked student only, not the unlinked one ---
  const guardianSeesLinked = await asActor(ids.guardian, "guardian",
    "SELECT id FROM cadas.learning_sessions WHERE student_user_id=$1", [ids.studentA]);
  assert(guardianSeesLinked.rowCount === 1, "guardian must see their linked student's session");
  const guardianBlindToOther = await asActor(ids.guardian, "guardian",
    "SELECT id FROM cadas.app_users WHERE id=$1", [ids.studentB]);
  assert(guardianBlindToOther.rowCount === 0, "guardian must not see a student they are not linked to");

  // --- privilege escalation: a student cannot create an admin row, or any app_users row for
  //     a role the student-provisioning path doesn't allow ---
  await expectDenied(
    () => asActor(ids.studentA, "student",
      `INSERT INTO cadas.app_users(auth_provider,auth_subject,display_name,role) VALUES('ci',$1,'Evil Admin','admin')`,
      [randomUUID()]),
    "a student inserting an 'admin' app_users row must be denied",
  );

  // --- no DELETE is possible on application data under this role, from any role ---
  await expectDenied(
    () => asActor(ids.admin, "admin", "DELETE FROM cadas.answer_submissions WHERE id=$1", [submissionId]),
    "DELETE on answer_submissions must be denied even for admin (no api-handler ever deletes this table)",
  );
  await expectDenied(
    () => asActor(ids.admin, "admin", "DELETE FROM cadas.app_users WHERE id=$1", [ids.studentB]),
    "DELETE on app_users must be denied for every role (no DELETE grant exists anywhere)",
  );

  // --- SET ROLE: BYPASSRLS on the owner login role must not carry over to the effective role ---
  const ownerClient = await ownerPool.connect();
  try {
    await ownerClient.query("BEGIN");
    const before = await ownerClient.query("SELECT current_user, count(*)::int AS n FROM cadas.app_users");
    assert(Number(before.rows[0].n) > 0, "owner/login role should see rows via BYPASSRLS before SET ROLE");
    await ownerClient.query("SET ROLE cadas_app_runtime");
    const duringUser = await ownerClient.query("SELECT current_user");
    assert(duringUser.rows[0].current_user === "cadas_app_runtime", "current_user must change after SET ROLE");
    const duringCount = await ownerClient.query("SELECT count(*)::int AS n FROM cadas.app_users");
    assert(Number(duringCount.rows[0].n) === 0,
      "after SET ROLE cadas_app_runtime with no actor context, rows must be invisible even though session_user still has BYPASSRLS");
    await ownerClient.query("RESET ROLE");
    const afterUser = await ownerClient.query("SELECT current_user");
    assert(afterUser.rows[0].current_user !== "cadas_app_runtime", "RESET ROLE must restore the original login role");
    await ownerClient.query("ROLLBACK");
  } catch (error) {
    await ownerClient.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    ownerClient.release();
  }

  console.log(
    "RLS SMOKE PASS: runtime role identity/attributes, default-deny with no actor context, " +
    "student/student cross-isolation (SELECT+INSERT), teacher class-scope isolation, guardian " +
    "link isolation, admin privilege-escalation denial, universal DELETE denial, and SET ROLE " +
    "BYPASSRLS non-inheritance all verified against the live restricted runtime role.",
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await teardownFixtures().catch((error) => console.error("Fixture teardown failed:", error));
    await ownerPool.end();
    await runtimePool.end();
  });
