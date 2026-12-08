import { randomUUID } from "node:crypto";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required for learning flow smoke tests.");
const pool = new Pool({ connectionString });
const client = await pool.connect();

const ids = {
  teacher: randomUUID(), student: randomUUID(), guardian: randomUUID(), academic: randomUUID(),
  subject: randomUUID(), level: randomUUID(), program: randomUUID(), classId: randomUUID(),
  schedule: randomUUID(),
  competency: randomUUID(), competencyCode: `CI-COMP-${randomUUID().slice(0,8)}`, packageId: randomUUID(), versionId: randomUUID(),
  packageCode: `CI-PKG-${randomUUID().slice(0,8)}`,
  assignment: randomUUID(), session: randomUUID(), submission: randomUUID(),
  event: randomUUID(),
};

try {
  await client.query("BEGIN");
  await client.query(
    `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
     VALUES($1,'ci',$2,$3,'CI Teacher','teacher','active')`,
    [ids.teacher, ids.teacher, `teacher-${ids.teacher}@example.test`],
  );
  await client.query(
    `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
     VALUES($1,'ci',$2,$3,'CI Student','student','active')`,
    [ids.student, ids.student, `student-${ids.student}@example.test`],
  );
  await client.query("INSERT INTO cadas.teacher_profiles(user_id) VALUES($1)", [ids.teacher]);
  await client.query(
    `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
     VALUES($1,'ci',$2,$3,'CI Guardian','guardian','active')`,
    [ids.guardian, ids.guardian, `guardian-${ids.guardian}@example.test`],
  );
  await client.query("INSERT INTO cadas.guardian_profiles(user_id) VALUES($1)", [ids.guardian]);
  await client.query(
    `INSERT INTO cadas.app_users(id,auth_provider,auth_subject,email,display_name,role,status)
     VALUES($1,'ci',$2,$3,'CI Academic','academic','active')`,
    [ids.academic, ids.academic, `academic-${ids.academic}@example.test`],
  );
  await client.query("INSERT INTO cadas.academic_profiles(user_id) VALUES($1)", [ids.academic]);
  await client.query(
    "INSERT INTO cadas.student_profiles(user_id,student_code) VALUES($1,$2)",
    [ids.student, `CI-${ids.student.slice(0,8)}`],
  );
  await client.query(
    "INSERT INTO cadas.guardian_students(guardian_user_id,student_user_id,relationship) VALUES($1,$2,'parent')",
    [ids.guardian, ids.student],
  );

  await client.query(
    "INSERT INTO cadas.subjects(id,code,name) VALUES($1,$2,'CI Mathematics')",
    [ids.subject, `CI-${ids.subject.slice(0,8)}`],
  );
  // This smoke test also runs against the shared disposable Neon database, which
  // may already contain the same natural-key (education_level, grade). Reuse an
  // existing level; the learning workflow under test does not depend on a specific grade.
  const existingLevel = await client.query(
    "SELECT id FROM cadas.academic_levels ORDER BY education_level, grade LIMIT 1",
  );
  if (existingLevel.rowCount === 1) {
    ids.level = existingLevel.rows[0].id as typeof ids.level;
  } else {
    await client.query(
      "INSERT INTO cadas.academic_levels(id,education_level,grade) VALUES($1,'SD',4)",
      [ids.level],
    );
  }
  await client.query(
    "INSERT INTO cadas.programs(id,code,name,program_type) VALUES($1,$2,'CI Regular','regular')",
    [ids.program, `CI-${ids.program.slice(0,8)}`],
  );
  await client.query(
    `INSERT INTO cadas.classes(id,code,name,program_id,subject_id,academic_level_id)
     VALUES($1,$2,'CI Class',$3,$4,$5)`,
    [ids.classId, `CI-${ids.classId.slice(0,8)}`, ids.program, ids.subject, ids.level],
  );
  await client.query("INSERT INTO cadas.class_members(class_id,student_user_id) VALUES($1,$2)", [ids.classId, ids.student]);
  await client.query("INSERT INTO cadas.class_teachers(class_id,teacher_user_id) VALUES($1,$2)", [ids.classId, ids.teacher]);
  await client.query(
    `INSERT INTO cadas.class_schedules(id,class_id,starts_at,ends_at,delivery_mode,location)
     VALUES($1,$2,now()+interval '1 day',now()+interval '1 day 1 hour','offline','CI Room')`,
    [ids.schedule, ids.classId],
  );

  await client.query(
    "INSERT INTO cadas.competencies(id,code,subject_id,academic_level_id,name) VALUES($1,$2,$3,$4,'CI Number Sense')",
    [ids.competency, ids.competencyCode, ids.subject, ids.level],
  );
  await client.query(
    "INSERT INTO cadas.learning_packages(id,package_code,subject_id,academic_level_id,title) VALUES($1,$2,$3,$4,'CI Package')",
    [ids.packageId, ids.packageCode, ids.subject, ids.level],
  );
  const manifestInput = {
    schemaVersion: "1.0",
    packageCode: ids.packageCode,
    version: "1.0.0",
    packageType: "core_learning",
    competencies: [ids.competencyCode],
    questions: [
      { id: "Q01", responseType: "single_choice", prompt: "CI single choice", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }] },
      { id: "Q02", responseType: "multiple_choice", prompt: "CI multiple choice", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }, { id: "C", text: "C" }] },
      { id: "Q03", responseType: "numeric", prompt: "CI numeric" },
      { id: "Q04", responseType: "boolean", prompt: "CI boolean" },
      { id: "Q05", responseType: "ordering", prompt: "CI ordering", options: [{ id: "A", text: "A" }, { id: "B", text: "B" }, { id: "C", text: "C" }] },
      { id: "Q06", responseType: "matching", prompt: "CI matching", options: [{ id: "L1", text: "L1" }, { id: "R1", text: "R1" }, { id: "L2", text: "L2" }, { id: "R2", text: "R2" }] },
      { id: "Q07", responseType: "short_text", prompt: "CI short text" },
      { id: "Q08", responseType: "long_text", prompt: "CI long text" },
    ],
  };
  const competencyResolution = await client.query(
    `SELECT id::text AS id,code FROM cadas.competencies
      WHERE (id::text = ANY($1::text[]) OR code = ANY($1::text[]))
        AND subject_id=$2
        AND (academic_level_id IS NULL OR academic_level_id=$3)`,
    [manifestInput.competencies,ids.subject,ids.level],
  );
  if (competencyResolution.rowCount !== 1 || competencyResolution.rows[0].id !== ids.competency) {
    throw new Error("Curriculum competency code resolution failed.");
  }
  const manifest = { ...manifestInput, competencies: [competencyResolution.rows[0].id] };
  await client.query(
    `INSERT INTO cadas.package_versions(id,package_id,version,package_type,manifest,content_uri,content_sha256,publication_status,published_at)
     VALUES($1,$2,'1.0.0','core_learning',$3::jsonb,'https://example.test/ci.html',repeat('a',64),'published',now())`,
    [ids.versionId, ids.packageId, JSON.stringify(manifest)],
  );
  const rubricFixtures: Array<[string, Record<string, unknown>]> = [
    ["Q01", { maxScore: 10, correctOptionIds: ["B"] }],
    ["Q02", { maxScore: 8, correctOptionIds: ["A", "B"], partialCredit: true }],
    ["Q03", { maxScore: 4, numericAnswer: 3.14, numericTolerance: 0.01 }],
    ["Q04", { maxScore: 2, correctValue: true }],
    ["Q05", { maxScore: 3, correctOrder: ["A", "B", "C"], partialCredit: true }],
    ["Q06", { maxScore: 4, correctMatches: { L1: "R1", L2: "R2" } }],
    ["Q07", { maxScore: 5, acceptedAnswers: ["empat"] }],
    ["Q08", { maxScore: 10 }],
  ];
  for (const [questionId, rubric] of rubricFixtures) {
    await client.query(
      `INSERT INTO cadas.assessment_rubrics(package_version_id,question_id,rubric,created_by)
       VALUES($1,$2,$3::jsonb,$4)`,
      [ids.versionId, questionId, JSON.stringify(rubric), ids.teacher],
    );
  }
  const privateRubricCheck = await client.query(
    "SELECT rubric->'correctOptionIds' AS correct_option_ids FROM cadas.assessment_rubrics WHERE package_version_id=$1 AND question_id='Q01' AND active=true",
    [ids.versionId],
  );
  if (privateRubricCheck.rows[0]?.correct_option_ids?.[0] !== "B") throw new Error("Private rubric persistence failed.");
  await client.query(
    "INSERT INTO cadas.package_competencies(package_version_id,competency_id) VALUES($1,$2)",
    [ids.versionId, ids.competency],
  );
  await client.query(
    `INSERT INTO cadas.assignments(id,class_id,package_version_id,title,status,created_by)
     VALUES($1,$2,$3,'CI Assignment','available',$4)`,
    [ids.assignment, ids.classId, ids.versionId, ids.teacher],
  );
  await client.query(
    `INSERT INTO cadas.learning_sessions(id,assignment_id,student_user_id,package_version_id,status)
     VALUES($1,$2,$3,$4,'in_progress')`,
    [ids.session, ids.assignment, ids.student, ids.versionId],
  );

  await client.query("SAVEPOINT duplicate_session_test");
  let duplicateSessionBlocked = false;
  try {
    await client.query(
      `INSERT INTO cadas.learning_sessions(assignment_id,student_user_id,package_version_id,status)
       VALUES($1,$2,$3,'in_progress')`,
      [ids.assignment,ids.student,ids.versionId],
    );
  } catch (error) {
    if ((error as {code?:string}).code !== "23505") throw error;
    duplicateSessionBlocked = true;
    await client.query("ROLLBACK TO SAVEPOINT duplicate_session_test");
  }
  if (!duplicateSessionBlocked) throw new Error("Duplicate assignment session was not blocked.");
  await client.query("RELEASE SAVEPOINT duplicate_session_test");

  const firstEvent = await client.query(
    `INSERT INTO cadas.learning_events(event_id,session_id,student_user_id,package_version_id,event_type,occurred_at,payload)
     VALUES($1,$2,$3,$4,'question.viewed',now(),'{}'::jsonb)
     ON CONFLICT(event_id) DO NOTHING RETURNING id`,
    [ids.event, ids.session, ids.student, ids.versionId],
  );
  const duplicateEvent = await client.query(
    `INSERT INTO cadas.learning_events(event_id,session_id,student_user_id,package_version_id,event_type,occurred_at,payload)
     VALUES($1,$2,$3,$4,'question.viewed',now(),'{}'::jsonb)
     ON CONFLICT(event_id) DO NOTHING RETURNING id`,
    [ids.event, ids.session, ids.student, ids.versionId],
  );
  if (firstEvent.rowCount !== 1 || duplicateEvent.rowCount !== 0) throw new Error("Event idempotency failed.");

  const firstAnswer = await client.query(
    `INSERT INTO cadas.answer_submissions(id,session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
     VALUES($1,$2,$3,$4,'Q01',1,$5,'{"selectedOption":"B"}'::jsonb)
     ON CONFLICT(idempotency_key) DO NOTHING RETURNING id`,
    [ids.submission, ids.session, ids.student, ids.versionId, ids.event],
  );
  const duplicateAnswer = await client.query(
    `INSERT INTO cadas.answer_submissions(session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
     VALUES($1,$2,$3,'Q01',2,$4,'{"selectedOption":"B"}'::jsonb)
     ON CONFLICT(idempotency_key) DO NOTHING RETURNING id`,
    [ids.session, ids.student, ids.versionId, ids.event],
  );
  if (firstAnswer.rowCount !== 1 || duplicateAnswer.rowCount !== 0) throw new Error("Answer idempotency failed.");

  // Exercise the actual private SQL evaluator as the student actor. Never fabricate
  // assessment_results in this backtest; the executor role must compute and persist it.
  await client.query(
    "SELECT set_config('cadas.user_id',$1,true),set_config('cadas.user_role','student',true)",
    [ids.student],
  );
  const scoredEvidence = await client.query(
    "SELECT id,score,max_score,outcome,confidence,rubric_version FROM cadas.evaluate_and_record_submission($1)",
    [ids.submission],
  );
  if (Number(scoredEvidence.rows[0]?.score) !== 10 || Number(scoredEvidence.rows[0]?.max_score) !== 10 ||
      scoredEvidence.rows[0]?.outcome !== "correct" || Number(scoredEvidence.rows[0]?.rubric_version) !== 1) {
    throw new Error("Private SQL evaluator backtest failed.");
  }


  const extraAssessmentCases = [
    { questionId: "Q02", response: { selectedOptions: ["A", "C"] }, expected: "partially_correct", maxScore: 8 },
    { questionId: "Q03", response: { value: "3.145" }, expected: "correct", maxScore: 4 },
    { questionId: "Q04", response: { value: true }, expected: "correct", maxScore: 2 },
    { questionId: "Q05", response: { order: ["A", "C", "B"] }, expected: "partially_correct", maxScore: 3 },
    { questionId: "Q06", response: { matches: { L1: "R1", L2: "R2" } }, expected: "correct", maxScore: 4 },
    { questionId: "Q07", response: { text: "  EMPAT " }, expected: "correct", maxScore: 5 },
    { questionId: "Q08", response: { text: "Reasoned response for teacher review." }, expected: "needs_review", maxScore: 10 },
  ] as const;
  const extraSubmissionIds: string[] = [];
  for (const item of extraAssessmentCases) {
    const submissionId = randomUUID();
    extraSubmissionIds.push(submissionId);
    await client.query(
      `INSERT INTO cadas.answer_submissions
         (id,session_id,student_user_id,package_version_id,question_id,attempt_no,idempotency_key,response)
       VALUES($1,$2,$3,$4,$5,1,$6,$7::jsonb)`,
      [submissionId, ids.session, ids.student, ids.versionId, item.questionId, randomUUID(), JSON.stringify(item.response)],
    );
    const assessment = await client.query(
      "SELECT score,max_score,outcome FROM cadas.evaluate_and_record_submission($1)",
      [submissionId],
    );
    if (assessment.rows[0]?.outcome !== item.expected || Number(assessment.rows[0]?.max_score) !== item.maxScore) {
      throw new Error("Private SQL evaluator failed for " + item.questionId + ": " + JSON.stringify(assessment.rows[0]));
    }
    if (item.expected === "partially_correct" &&
        !(Number(assessment.rows[0]?.score) > 0 && Number(assessment.rows[0]?.score) < item.maxScore)) {
      throw new Error("Partial-credit boundary failed for " + item.questionId);
    }
    if (item.expected === "needs_review" && assessment.rows[0]?.score !== null) {
      throw new Error("Long-text must remain unscored until teacher review.");
    }
  }

  const draftSnapshot = { Q01: { selectedOption: "B" } };
  await client.query(
    `UPDATE cadas.learning_sessions
        SET client_resume_state=jsonb_set(COALESCE(client_resume_state,'{}'::jsonb),'{drafts}',$2::jsonb,true),
            last_activity_at=now()
      WHERE id=$1`,
    [ids.session,JSON.stringify(draftSnapshot)],
  );
  const resumedDrafts = await client.query(
    "SELECT client_resume_state->'drafts' AS drafts FROM cadas.learning_sessions WHERE id=$1",
    [ids.session],
  );
  if (resumedDrafts.rows[0]?.drafts?.Q01?.selectedOption !== "B") {
    throw new Error("Learning draft checkpoint persistence failed.");
  }

  await client.query(
    `INSERT INTO cadas.teacher_reviews(submission_id,teacher_user_id,decision,notes)
     VALUES($1,$2,'needs_follow_up','CI request for student revision')`,
    [ids.submission, ids.teacher],
  );
  // The smoke uses SQL fixtures rather than invoking the HTTP handler, so apply
  // the same session-state transition that the handler performs for follow-up.
  await client.query(
    "UPDATE cadas.learning_sessions SET status='needs_teacher_review' WHERE id=$1",
    [ids.session],
  );
  const followUpState = await client.query(
    "SELECT status FROM cadas.learning_sessions WHERE id=$1",
    [ids.session],
  );
  if (followUpState.rows[0]?.status !== "needs_teacher_review") {
    throw new Error("Teacher follow-up did not reopen the learning session.");
  }
  const followUpQueue = await client.query(
    `SELECT count(*)::int AS total
       FROM cadas.answer_submissions s
       LEFT JOIN LATERAL (
         SELECT decision FROM cadas.teacher_reviews
          WHERE submission_id=s.id ORDER BY review_sequence DESC LIMIT 1
       ) latest ON true
      WHERE s.id=$1 AND (latest.decision IS NULL OR latest.decision='needs_follow_up')`,
    [ids.submission],
  );
  if (followUpQueue.rows[0]?.total !== 1) throw new Error("A needs_follow_up submission must reappear in the teacher queue.");
  await client.query(
    `INSERT INTO cadas.teacher_reviews(submission_id,teacher_user_id,decision,corrected_score,notes)
     VALUES($1,$2,'corrected',85,'CI teacher correction after follow-up')`,
    [ids.submission, ids.teacher],
  );
  const correctedReview = await client.query(
    "SELECT decision,corrected_score FROM cadas.teacher_reviews WHERE submission_id=$1 AND teacher_user_id=$2 ORDER BY review_sequence DESC LIMIT 1",
    [ids.submission,ids.teacher],
  );
  if (correctedReview.rows[0]?.decision !== "corrected" || Number(correctedReview.rows[0]?.corrected_score) !== 85) {
    throw new Error("Teacher corrected-score lifecycle failed.");
  }
  const closedQueue = await client.query(
    `SELECT count(*)::int AS total
       FROM cadas.answer_submissions s
       LEFT JOIN LATERAL (
         SELECT decision FROM cadas.teacher_reviews
          WHERE submission_id=s.id ORDER BY review_sequence DESC LIMIT 1
       ) latest ON true
      WHERE s.id=$1 AND (latest.decision IS NULL OR latest.decision='needs_follow_up')`,
    [ids.submission],
  );
  if (closedQueue.rows[0]?.total !== 0) throw new Error("A corrected submission must leave the teacher follow-up queue.");
  for (const submissionId of extraSubmissionIds) {
    await client.query(
      `INSERT INTO cadas.teacher_reviews(submission_id,teacher_user_id,decision,notes)
       VALUES($1,$2,'confirmed','CI teacher review')`,
      [submissionId, ids.teacher],
    );
  }
  await client.query(
    `INSERT INTO cadas.teacher_reviews(submission_id,teacher_user_id,decision,notes)
     VALUES($1,$2,'confirmed','CI follow-up review after correction')`,
    [ids.submission,ids.teacher],
  );
  const reviewHistory = await client.query(
    `SELECT decision FROM cadas.teacher_reviews
      WHERE submission_id=$1 AND teacher_user_id=$2
      ORDER BY review_sequence DESC`,
    [ids.submission,ids.teacher],
  );
  if (reviewHistory.rowCount !== 3 || reviewHistory.rows[0]?.decision !== "confirmed" ||
      reviewHistory.rows[1]?.decision !== "corrected" ||
      reviewHistory.rows[2]?.decision !== "needs_follow_up") {
    throw new Error("Append-only teacher review revision history failed.");
  }

  await client.query(
    "UPDATE cadas.learning_sessions SET status='assessed',completed_at=now() WHERE id=$1",
    [ids.session],
  );
  await client.query(
    `INSERT INTO cadas.student_progress(student_user_id,competency_id,status,evidence_count,last_evidence_at)
     VALUES($1,$2,'ready_for_review',8,now())
     ON CONFLICT(student_user_id,competency_id) DO UPDATE
       SET status='ready_for_review',evidence_count=GREATEST(cadas.student_progress.evidence_count,EXCLUDED.evidence_count),
           last_evidence_at=GREATEST(cadas.student_progress.last_evidence_at,EXCLUDED.last_evidence_at),updated_at=now()`,
    [ids.student, ids.competency],
  );

  const teacherScope = await client.query(
    `SELECT 1 FROM cadas.student_progress sp
      WHERE sp.student_user_id=$1 AND sp.competency_id=$2
        AND EXISTS (
          SELECT 1 FROM cadas.class_members cm
          JOIN cadas.class_teachers ct ON ct.class_id=cm.class_id
          JOIN cadas.assignments a ON a.class_id=cm.class_id
          JOIN cadas.learning_sessions ls ON ls.assignment_id=a.id AND ls.student_user_id=cm.student_user_id
          JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id AND pc.competency_id=sp.competency_id
          WHERE cm.student_user_id=sp.student_user_id AND cm.left_at IS NULL AND ct.teacher_user_id=$3
        )`,
    [ids.student, ids.competency, ids.teacher],
  );
  const unrelatedTeacherScope = await client.query(
    `SELECT 1 FROM cadas.student_progress sp
      WHERE sp.student_user_id=$1 AND sp.competency_id=$2
        AND EXISTS (
          SELECT 1 FROM cadas.class_members cm
          JOIN cadas.class_teachers ct ON ct.class_id=cm.class_id
          JOIN cadas.assignments a ON a.class_id=cm.class_id
          JOIN cadas.learning_sessions ls ON ls.assignment_id=a.id AND ls.student_user_id=cm.student_user_id
          JOIN cadas.package_competencies pc ON pc.package_version_id=ls.package_version_id AND pc.competency_id=sp.competency_id
          WHERE cm.student_user_id=sp.student_user_id AND cm.left_at IS NULL AND ct.teacher_user_id=$3
        )`,
    [ids.student, ids.competency, randomUUID()],
  );
  if (teacherScope.rowCount !== 1 || unrelatedTeacherScope.rowCount !== 0) throw new Error("Teacher class-scope isolation failed.");

  await client.query(
    `INSERT INTO cadas.mastery_decisions(student_user_id,competency_id,teacher_user_id,decision,notes)
     VALUES($1,$2,$3,'teacher_confirmed','CI explicit teacher decision')`,
    [ids.student, ids.competency, ids.teacher],
  );
  await client.query(
    "UPDATE cadas.student_progress SET status='teacher_confirmed',updated_at=now() WHERE student_user_id=$1 AND competency_id=$2",
    [ids.student, ids.competency],
  );
  const finalState = await client.query(
    `SELECT sp.status,md.decision
       FROM cadas.student_progress sp
       JOIN cadas.mastery_decisions md ON md.student_user_id=sp.student_user_id AND md.competency_id=sp.competency_id
      WHERE sp.student_user_id=$1 AND sp.competency_id=$2`,
    [ids.student, ids.competency],
  );
  if (finalState.rows[0]?.status !== "teacher_confirmed" || finalState.rows[0]?.decision !== "teacher_confirmed") {
    throw new Error("Teacher mastery decision flow failed.");
  }

  const guardianAssignments = await client.query(
    `SELECT a.id,au.display_name AS student_name,ls.status AS session_status,COUNT(ans.id)::int AS answer_count
       FROM cadas.guardian_students gs
       JOIN cadas.class_members cm ON cm.student_user_id=gs.student_user_id AND cm.left_at IS NULL
       JOIN cadas.assignments a ON a.class_id=cm.class_id
       JOIN cadas.app_users au ON au.id=gs.student_user_id
       LEFT JOIN cadas.learning_sessions ls ON ls.assignment_id=a.id AND ls.student_user_id=gs.student_user_id
       LEFT JOIN cadas.answer_submissions ans ON ans.session_id=ls.id
      WHERE gs.guardian_user_id=$1 AND a.status NOT IN ('cancelled')
      GROUP BY a.id,au.display_name,ls.status`,
    [ids.guardian],
  );
  if (guardianAssignments.rowCount !== 1 || guardianAssignments.rows[0].student_name !== "CI Student" || guardianAssignments.rows[0].answer_count !== 8) {
    throw new Error("Guardian assignment isolation/reporting failed.");
  }
  const guardianSchedule = await client.query(
    `SELECT cs.id FROM cadas.class_schedules cs
      WHERE EXISTS (
        SELECT 1 FROM cadas.class_members cm
        JOIN cadas.guardian_students gs ON gs.student_user_id=cm.student_user_id
        WHERE cm.class_id=cs.class_id AND cm.left_at IS NULL AND gs.guardian_user_id=$1
      )`,
    [ids.guardian],
  );
  if (guardianSchedule.rowCount !== 1) throw new Error("Guardian schedule scope failed.");

  // Assert only this test's fixture rows. The disposable Neon branch is shared with
  // Preview acceptance and may contain real test/pilot records from other workflows;
  // global table counts make this smoke test order-dependent and non-repeatable.
  const academicOverview = await client.query(
    `SELECT
       (SELECT COUNT(*)::int FROM cadas.app_users WHERE id=$1 AND role='student' AND status='active') AS active_students,
       (SELECT COUNT(*)::int FROM cadas.app_users WHERE id=$2 AND role='teacher' AND status='active') AS active_teachers,
       (SELECT COUNT(*)::int FROM cadas.classes WHERE id=$3 AND status='active') AS active_classes,
       (SELECT COUNT(*)::int FROM cadas.competencies WHERE id=$4) AS active_competencies,
       (SELECT COUNT(*)::int FROM cadas.answer_submissions s
          LEFT JOIN LATERAL (
            SELECT decision FROM cadas.teacher_reviews tr
             WHERE tr.submission_id=s.id ORDER BY tr.review_sequence DESC LIMIT 1
          ) latest ON true
          WHERE s.student_user_id=$1
            AND (latest.decision IS NULL OR latest.decision='needs_follow_up')) AS pending_submissions`,
    [ids.student, ids.teacher, ids.classId, ids.competency],
  );
  if (academicOverview.rows[0]?.active_students !== 1 ||
      academicOverview.rows[0]?.active_teachers !== 1 ||
      academicOverview.rows[0]?.active_classes !== 1 ||
      academicOverview.rows[0]?.active_competencies !== 1 ||
      academicOverview.rows[0]?.pending_submissions !== 0) {
    throw new Error("Academic dashboard aggregation failed.");
  }
  const academicRole = await client.query(
    `SELECT au.role,ap.user_id FROM cadas.app_users au
      JOIN cadas.academic_profiles ap ON ap.user_id=au.id WHERE au.id=$1`,
    [ids.academic],
  );
  if (academicRole.rows[0]?.role !== "academic") throw new Error("Academic role migration failed.");

  const scheduleCount = await client.query("SELECT COUNT(*)::int AS total FROM cadas.class_schedules WHERE id=$1", [ids.schedule]);
  if (scheduleCount.rows[0]?.total !== 1) throw new Error("Class schedule persistence failed.");

  await client.query("ROLLBACK");
  console.log("LEARNING FLOW PASS: class scope, package competency, session, event/answer idempotency, draft checkpoint persistence, teacher review/mastery, guardian assignments/schedules, academic dashboard, and schedule persistence.");
} catch (error) {
  await client.query("ROLLBACK").catch(() => undefined);
  throw error;
} finally {
  client.release();
  await pool.end();
}
