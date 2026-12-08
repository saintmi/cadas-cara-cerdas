import {describe,expect,it} from "vitest";
import {buildLearningIntelligence} from "./learning-intelligence";
const student={id:"student-1",displayName:"Student One",studentCode:"S001"};
const competency={studentUserId:"student-1",competencyId:"c1",competencyCode:"MATH-01",competencyName:"Number sense",subjectName:"Matematika",masteryStatus:"ready_for_review"};
const assessment=(sessionId:string,submittedAt:string,outcome="correct")=>({studentUserId:"student-1",competencyId:"c1",sessionId,questionId:"Q1",submittedAt,score:10,maxScore:10,outcome});
describe("Learning Intelligence evidence rules",()=>{
 it("returns six dimensions and never fabricates unsupported evidence",()=>{
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[],events:[],sessions:[]},[student]);
  expect(report.competencies[0].dimensions).toHaveLength(6);
  expect(report.competencies[0].dimensions.every(x=>x.status==="insufficient_evidence")).toBe(true);
  expect(report.competencies[0].dimensions.find(x=>x.key==="concept_understanding")?.value).toBeNull();
 });
 it("computes weighted concept results only from scored answers",()=>{
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[
   assessment("s1","2026-01-01T00:00:00Z"),
   {...assessment("s1","2026-01-02T00:00:00Z","incorrect"),score:0},
   {...assessment("s2","2026-01-03T00:00:00Z"),questionId:"Q2"},
   {...assessment("s3","2026-01-04T00:00:00Z"),questionId:"Q3",score:5},
  ],events:[],sessions:[]},[student]);
  expect(report.competencies[0].dimensions[0]).toMatchObject({value:50,status:"needs_support",evidenceCount:3});
 });
 it("counts standard and fast method events separately",()=>{
  const events=["method.standard_used","method.fast_used"].map(eventType=>({studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType,occurredAt:"2026-01-01T00:00:00Z",payload:{methodId:"M1",questionId:"Q1"}}));
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[],events,sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="standard_method")).toMatchObject({status:"insufficient_evidence",value:1,unit:"events",evidenceCount:1});
  expect(report.competencies[0].dimensions.find(x=>x.key==="fast_method")).toMatchObject({status:"insufficient_evidence",value:1,unit:"events",evidenceCount:1});
 });
 it("does not equate missing help events with independent solving",()=>{
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[assessment("s1","2026-01-01T00:00:00Z")],events:[],sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="independent_solving")).toMatchObject({status:"insufficient_evidence",value:null});
 });
 it("uses only submitted timed tests with elapsed milliseconds",()=>{
  const events=[{studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"test.submitted",occurredAt:"2026-01-01T00:00:00Z",payload:{elapsedMs:1000}},{studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"test.submitted",occurredAt:"2026-01-01T00:00:00Z",payload:{elapsedMs:3000}}];
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[],events,sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="exam_fluency")).toMatchObject({status:"insufficient_evidence",value:2000,unit:"milliseconds",evidenceCount:2});
  expect(report.competencies[0].dimensions.find(x=>x.key==="exam_fluency")?.interpretation).toContain("benchmark durasi belum ditetapkan");
 });
 it("requires a seven-day gap and different sessions for retention",()=>{
  const [early]=buildLearningIntelligence({competencies:[competency],assessments:[assessment("s1","2026-01-01T00:00:00Z"),assessment("s2","2026-01-05T00:00:00Z")],events:[],sessions:[]},[student]);
  const [delayed]=buildLearningIntelligence({competencies:[competency],assessments:[assessment("s1","2026-01-01T00:00:00Z"),assessment("s2","2026-01-10T00:00:00Z")],events:[],sessions:[]},[student]);
  expect(early.competencies[0].dimensions.find(x=>x.key==="retention")?.status).toBe("insufficient_evidence");
  expect(delayed.competencies[0].dimensions.find(x=>x.key==="retention")?.value).toBe(1);
 });


 it("uses only the latest attempt per unique question and requires three unique questions",()=>{
  const attempts=[
   {...assessment("s1","2026-01-01T00:00:00Z"),score:0,outcome:"incorrect"},
   {...assessment("s2","2026-01-02T00:00:00Z"),score:10,outcome:"correct"},
   {...assessment("s2","2026-01-03T00:00:00Z"),questionId:"Q2",score:10,outcome:"correct"},
  ];
  const [sparse]=buildLearningIntelligence({competencies:[competency],assessments:attempts,events:[],sessions:[]},[student]);
  expect(sparse.competencies[0].dimensions.find(x=>x.key==="concept_understanding")).toMatchObject({
   value:100,status:"insufficient_evidence",evidenceCount:2,
   evidence:{assessedQuestions:2,totalScore:20,totalMax:20}
  });
  const [sufficient]=buildLearningIntelligence({competencies:[competency],assessments:[
   ...attempts,{...assessment("s3","2026-01-04T00:00:00Z"),questionId:"Q3"}
  ],events:[],sessions:[]},[student]);
  expect(sufficient.competencies[0].dimensions.find(x=>x.key==="concept_understanding")).toMatchObject({
   value:100,status:"evidence_available",evidenceCount:3
  });
 });
 it("does not exceed 100 percent when invalid over-score evidence is supplied",()=>{
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[{...assessment("s1","2026-01-01T00:00:00Z"),score:20,maxScore:10}],events:[],sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="concept_understanding")).toMatchObject({value:null,status:"insufficient_evidence",evidenceCount:0});
 });
 it("rejects impossible future timestamp ordering for retention",()=>{
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[assessment("s1","invalid-timestamp"),assessment("s2","2026-01-10T00:00:00Z")],events:[],sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="retention")?.status).toBe("insufficient_evidence");
 });
 it("rejects same-session repeat attempts as delayed retention",()=>{
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[assessment("s1","2026-01-01T00:00:00Z"),assessment("s1","2026-01-10T00:00:00Z")],events:[],sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="retention")?.status).toBe("insufficient_evidence");
 });
 it("ignores method and timed telemetry with invalid timestamps or malformed payloads",()=>{
  const events=[
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"method.fast_used",occurredAt:"not-a-date",payload:{questionId:"Q1",methodId:"FAST"}},
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"method.standard_used",occurredAt:"2026-01-01T00:00:00Z",payload:{questionId:"Q1"}},
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"test.submitted",occurredAt:"invalid",payload:{elapsedMs:1200}},
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"test.submitted",occurredAt:"2026-01-01T00:00:00Z",payload:{elapsedMs:1.5}},
  ];
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[],events,sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="fast_method")?.status).toBe("insufficient_evidence");
  expect(report.competencies[0].dimensions.find(x=>x.key==="standard_method")?.status).toBe("insufficient_evidence");
  expect(report.competencies[0].dimensions.find(x=>x.key==="exam_fluency")?.status).toBe("insufficient_evidence");
 });
 it("counts assistance only when it is linked to a valid answered question",()=>{
  const events=[
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"hint.shown",occurredAt:"2026-01-01T00:00:00Z",payload:{questionId:"Q99"}},
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"explanation.shown",occurredAt:"2026-01-01T00:00:00Z",payload:{questionId:"Q1"}},
   {studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"hint.shown",occurredAt:"invalid",payload:{questionId:"Q1"}},
  ];
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[assessment("s1","2026-01-01T00:00:00Z")],events,sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="independent_solving")).toMatchObject({status:"needs_support",evidenceCount:1,evidence:{answeredQuestions:1,assistedQuestions:1}});
 });
 it("keeps timed evidence insufficient when elapsed time is not finite",()=>{
  const event={studentUserId:"student-1",competencyId:"c1",sessionId:"s1",eventType:"test.submitted",occurredAt:"2026-01-01T00:00:00Z",payload:{elapsedMs:Number.POSITIVE_INFINITY}};
  const [report]=buildLearningIntelligence({competencies:[competency],assessments:[],events:[event],sessions:[]},[student]);
  expect(report.competencies[0].dimensions.find(x=>x.key==="exam_fluency")?.status).toBe("insufficient_evidence");
 });

});