export type IntelligenceAssessment = {
  studentUserId: string;
  competencyId: string;
  sessionId: string;
  questionId: string;
  submittedAt: string;
  score: number | string | null;
  maxScore: number | string | null;
  outcome: string;
};
export type IntelligenceEvent = {
  studentUserId: string;
  competencyId: string;
  sessionId: string;
  eventType: string;
  occurredAt: string;
  payload: Record<string, unknown>;
};
export type IntelligenceSession = {
  studentUserId: string;
  competencyId: string;
  sessionId: string;
  startedAt: string;
  completedAt: string | null;
};
export type IntelligenceCompetency = {
  studentUserId: string;
  competencyId: string;
  competencyCode: string;
  competencyName: string;
  subjectName: string;
  masteryStatus: string | null;
};
export type LearningDimension = {
  key: "concept_understanding" | "standard_method" | "fast_method" | "independent_solving" | "exam_fluency" | "retention";
  label: string;
  status: "evidence_available" | "needs_support" | "insufficient_evidence";
  value: number | null;
  unit: "percent" | "events" | "milliseconds" | "delayed_correct";
  evidenceCount: number;
  interpretation: string;
  evidence: Record<string, number | string | null>;
};
export type LearningIntelligenceCompetency = IntelligenceCompetency & {
  dimensions: LearningDimension[];
};
export type LearningIntelligenceReport = {
  studentUserId: string;
  studentName: string;
  studentCode: string;
  competencies: LearningIntelligenceCompetency[];
};
type Input = {
  competencies: IntelligenceCompetency[];
  assessments: IntelligenceAssessment[];
  events: IntelligenceEvent[];
  sessions: IntelligenceSession[];
};
const numberOrNull = (value: number | string | null): number | null => {
  if (value === null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const unique = (values: string[]) => new Set(values.filter(Boolean));
const daysBetweenForward = (earlier: string, later: string): number | null => {
  const start = Date.parse(earlier);
  const end = Date.parse(later);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return null;
  return (end - start) / 86_400_000;
};

function dimensionsFor(competency: IntelligenceCompetency, input: Input): LearningDimension[] {
  const assessments = input.assessments.filter(x => x.studentUserId === competency.studentUserId && x.competencyId === competency.competencyId);
  const events = input.events.filter(x => x.studentUserId === competency.studentUserId && x.competencyId === competency.competencyId);
  const sessions = input.sessions.filter(x => x.studentUserId === competency.studentUserId && x.competencyId === competency.competencyId);
  const validAssessments = assessments.filter(x => {
    const score = numberOrNull(x.score);
    const maxScore = numberOrNull(x.maxScore);
    return ["correct","partially_correct","incorrect"].includes(x.outcome)
      && score !== null && maxScore !== null && maxScore > 0
      && score >= 0 && score <= maxScore
      && Number.isFinite(Date.parse(x.submittedAt));
  });
  // Count only the latest valid attempt per question. Repeated retries must not
  // overweight one item or inflate the apparent breadth of concept evidence.
  const latestByQuestion = new Map<string, IntelligenceAssessment>();
  for (const item of validAssessments) {
    const previous = latestByQuestion.get(item.questionId);
    if (!previous || Date.parse(item.submittedAt) > Date.parse(previous.submittedAt)) {
      latestByQuestion.set(item.questionId, item);
    }
  }
  const scored = [...latestByQuestion.values()];
  const totalScore = scored.reduce((sum,x) => sum + (numberOrNull(x.score) ?? 0),0);
  const totalMax = scored.reduce((sum,x) => sum + (numberOrNull(x.maxScore) ?? 0),0);
  const conceptPercent = totalMax > 0 ? Math.min(100, Math.round(totalScore / totalMax * 1000) / 10) : null;
  // A percentage from one or two questions is descriptive, not enough to
  // classify a learner's concept understanding.
  const conceptStatus = conceptPercent === null || scored.length < 3
    ? "insufficient_evidence"
    : conceptPercent < 60 ? "needs_support" : "evidence_available";
  // Historical telemetry is untrusted input too: invalid timestamps and payloads
  // must not contribute evidence merely because they reached the database.
  const validEvents = events.filter(x =>
    typeof x.sessionId === "string" && x.sessionId.length > 0 &&
    Number.isFinite(Date.parse(x.occurredAt)) &&
    x.payload !== null && typeof x.payload === "object" && !Array.isArray(x.payload)
  );
  const validMethodEvent = (x: IntelligenceEvent) =>
    typeof x.payload.questionId === "string" && x.payload.questionId.length > 0 &&
    typeof x.payload.methodId === "string" && x.payload.methodId.length > 0;
  const standard = validEvents.filter(x => x.eventType === "method.standard_used" && validMethodEvent(x));
  const fast = validEvents.filter(x => x.eventType === "method.fast_used" && validMethodEvent(x));
  const answeredQuestionIds = unique(scored.map(x => x.questionId));
  const answered = answeredQuestionIds.size;
  const assistedQuestionIds = unique(validEvents.filter(x =>
    (x.eventType === "hint.shown" || x.eventType === "explanation.shown") &&
    typeof x.payload.questionId === "string" && answeredQuestionIds.has(x.payload.questionId)
  ).map(x => x.payload.questionId as string));
  const assistedQuestions = assistedQuestionIds.size;
  const timed = validEvents.filter(x => x.eventType === "test.submitted" &&
    typeof x.payload.elapsedMs === "number" && Number.isSafeInteger(x.payload.elapsedMs) && x.payload.elapsedMs >= 0);
  const avgElapsed = timed.length ? Math.round(timed.reduce((sum,x) => sum + Number(x.payload.elapsedMs),0) / timed.length) : null;
  const byQuestion = new Map<string, IntelligenceAssessment[]>();
  for (const item of validAssessments) {
    const list = byQuestion.get(item.questionId) ?? [];
    list.push(item);
    byQuestion.set(item.questionId,list);
  }
  let delayedCorrect = 0;
  for (const list of byQuestion.values()) {
    const bySession = new Map<string, typeof list[number]>();
    for (const item of list) {
      const previous = bySession.get(item.sessionId);
      if (!previous || Date.parse(item.submittedAt) > Date.parse(previous.submittedAt)) {
        bySession.set(item.sessionId,item);
      }
    }
    const ordered = [...bySession.values()].sort((a,b) => Date.parse(a.submittedAt) - Date.parse(b.submittedAt));
    for (let i=1;i<ordered.length;i++) {
      const previous = ordered[i-1];
      const current = ordered[i];
      const gapDays = daysBetweenForward(previous.submittedAt,current.submittedAt);
      if (previous.outcome === "correct" && current.outcome === "correct"
          && gapDays !== null && gapDays >= 7) delayedCorrect++;
    }
  }
  const dim = (key: LearningDimension["key"],label: string,status: LearningDimension["status"],value:number|null,unit:LearningDimension["unit"],evidenceCount:number,interpretation:string,evidence:LearningDimension["evidence"]):LearningDimension =>
    ({key,label,status,value,unit,evidenceCount,interpretation,evidence});
  return [
    dim("concept_understanding","Pemahaman konsep",conceptStatus,conceptPercent,"percent",scored.length,
      conceptPercent===null?"Belum ada hasil penilaian yang dapat dihitung.":scored.length<3?`Akurasi sementara ${conceptPercent}% dari ${scored.length} soal unik; diperlukan minimal 3 soal unik untuk klasifikasi.`:`Akurasi berbobot berdasarkan ${scored.length} soal unik (percobaan terakhir per soal); ini indikator hasil, bukan diagnosis pemahaman menyeluruh.`,
      {assessedQuestions:scored.length,totalScore:Math.round(totalScore*1000)/1000,totalMax:Math.round(totalMax*1000)/1000}),
    dim("standard_method","Penggunaan metode standar","insufficient_evidence",standard.length||null,"events",standard.length,
      standard.length?`${standard.length} catatan penggunaan metode standar terekam. Frekuensi ini belum membuktikan ketepatan atau penguasaan metode.`:"Belum ada event metode standar yang dikirim materi.",
      {events:standard.length,methodIds:unique(standard.map(x=>String(x.payload.methodId??""))).size}),
    dim("fast_method","Penggunaan metode cepat CADAS","insufficient_evidence",fast.length||null,"events",fast.length,
      fast.length?`${fast.length} catatan penggunaan metode cepat terekam. Frekuensi ini belum membuktikan ketepatan atau penguasaan metode.`:"Belum ada event metode cepat yang dikirim materi.",
      {events:fast.length,methodIds:unique(fast.map(x=>String(x.payload.methodId??""))).size}),
    dim("independent_solving","Kemandirian mengerjakan",assistedQuestions?"needs_support":"insufficient_evidence",null,"events",assistedQuestions,
      assistedQuestions?`${assistedQuestions} soal memiliki catatan bantuan (petunjuk/penjelasan) dari ${answered} soal dengan jawaban. Ketiadaan event bantuan tidak dianggap bukti mandiri.`:
      "Belum ada catatan bantuan yang dapat dibandingkan; tingkat kemandirian belum dapat disimpulkan.",
      {answeredQuestions:answered,assistedQuestions}),
    dim("exam_fluency","Waktu pengerjaan tes","insufficient_evidence",avgElapsed,"milliseconds",timed.length,
      timed.length?`Rata-rata waktu pengerjaan ${avgElapsed} ms dari ${timed.length} event test.submitted. Belum dapat dinilai cepat atau lambat karena benchmark durasi belum ditetapkan.`:"Belum ada data waktu tes yang tervalidasi dari materi.",
      {timedTests:timed.length,averageElapsedMs:avgElapsed,sessions:sessions.length}),
    dim("retention","Retensi / daya ingat",delayedCorrect?"evidence_available":"insufficient_evidence",delayedCorrect||null,"delayed_correct",delayedCorrect,
      delayedCorrect?`${delayedCorrect} pengulangan benar tercatat pada sesi berbeda dengan jarak minimal 7 hari.`:"Belum ada pengulangan benar pada sesi berbeda dengan jarak minimal 7 hari.",
      {delayedCorrectRecalls:delayedCorrect,uniqueQuestions:byQuestion.size,distinctSessions:unique(sessions.map(x=>x.sessionId)).size}),
  ];
}

export function buildLearningIntelligence(input: Input, students: Array<{id:string;displayName:string;studentCode:string}>): LearningIntelligenceReport[] {
  return students.map(student => {
    const competencies = input.competencies.filter(x => x.studentUserId === student.id);
    return {
      studentUserId: student.id,
      studentName: student.displayName,
      studentCode: student.studentCode,
      competencies: competencies.map(item => ({...item,dimensions:dimensionsFor(item,input)})),
    };
  });
}
