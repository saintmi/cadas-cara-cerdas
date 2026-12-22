import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "./lib/auth-client";
import { getTrustedLearningOrigin, isTrustedLearningOrigin } from "./lib/learning-bridge";
import { extractCanonicalManifestFromHtml, validateCanonicalManifest } from "./lib/learning-contract";
import type { LearningIntelligenceReport } from "./lib/learning-intelligence";

type LoginMode = "student" | "adult";
type Profile = {
  id: string;
  display_name: string;
  role: string;
  status: string;
  student_code?: string | null;
  must_change_password?: boolean;
};
type ClassItem = { id: string; code: string; name: string; subject_name?: string; program_name?: string };
type Assignment = { id: string; title: string; status: string; package_title?: string; package_type?: string; student_name?: string; session_status?: string | null; answer_count?: number };
type ScheduleItem = {id:string;class_id:string;class_name:string;class_code:string;subject_name:string;starts_at:string;ends_at:string;delivery_mode:"online"|"offline";location?:string|null};
type LearningOutboxItem = {
  id: string;
  path: "/api/learning/events" | "/api/learning/submissions" | "/api/learning/checkpoint";
  body: Record<string, unknown>;
};

function messageUuid(value: unknown): string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
    ? value
    : crypto.randomUUID();
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "request_failed");
  return data as T;
}

function ChangePassword({ onComplete }: { onComplete: () => void }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (next.length < 10) return setError("Password baru minimal 10 karakter.");
    if (next !== confirm) return setError("Konfirmasi password tidak sama.");
    setBusy(true);
    try {
      await api("/api/account/change-password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      onComplete();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengganti password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="login-card onboarding-card">
      <p className="login-kicker">PENGATURAN AKUN</p>
      <h2>Ubah password</h2>
      <p className="login-description">Masukkan password saat ini, lalu simpan password baru. Sesi login lain akan diakhiri demi keamanan.</p>
      <form onSubmit={submit}>
        <label htmlFor="current-password">Password awal</label>
        <input id="current-password" type="password" autoComplete="current-password" value={current} onChange={e => setCurrent(e.target.value)} required />
        <label htmlFor="new-password">Password baru</label>
        <input id="new-password" type="password" autoComplete="new-password" value={next} onChange={e => setNext(e.target.value)} required minLength={10} />
        <label htmlFor="confirm-password">Ulangi password baru</label>
        <input id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={10} />
        {error && <p className="form-message error" role="alert">{error}</p>}
        <button className="submit-button" disabled={busy || !current || !next || !confirm}>{busy ? "Menyimpan…" : "Simpan password baru"}</button>
      </form>
    </section>
  );
}

function LearningPlayer({ sessionId, onExit }: { sessionId: string; onExit: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [resource, setResource] = useState<{content_uri:string;assignment_title:string;can_submit:boolean;resume_state:{answers:Array<{question_id:string;response:Record<string,unknown>;attempt_no:number;submitted_at:string;assessment?:Record<string,unknown>|null}>;events:Array<{event_id:string;event_type:string;occurred_at:string;payload:Record<string,unknown>}>;drafts:Record<string,unknown>}} | null>(null);
  const [status, setStatus] = useState("Memuat materi…");
  const [error, setError] = useState("");
  const [pendingCount, setPendingCount] = useState(0);
  const outboxRef = useRef<LearningOutboxItem[]>([]);
  const pendingDraftsRef = useRef<Record<string, unknown>>({});
  const completionCommittedRef = useRef(false);

  useEffect(() => {
    let active = true;
    api<{session:{content_uri:string;assignment_title:string;can_submit:boolean;resume_state:{answers:Array<{question_id:string;response:Record<string,unknown>;attempt_no:number;submitted_at:string}>;events:Array<{event_id:string;event_type:string;occurred_at:string;payload:Record<string,unknown>}>;drafts:Record<string,unknown>}}}>(
      `/api/learning/session?sessionId=${encodeURIComponent(sessionId)}`,
    ).then(result => {
      if (active) { setResource(result.session); setStatus("Materi siap."); }
    }).catch(() => {
      if (active) setError("Materi belum tersedia atau sesi tidak dapat dibuka.");
    });
    return () => { active = false; };
  }, [sessionId]);

  useEffect(() => {
    let messageQueue = Promise.resolve();
    let flushing = false;
    const storageKey = `cadas:learning-outbox:${sessionId}`;
    let outbox: LearningOutboxItem[] = [];
    try {
      const stored = localStorage.getItem(storageKey);
      const parsed = stored ? JSON.parse(stored) as unknown : [];
      if (Array.isArray(parsed)) {
        outbox = parsed.filter((item): item is LearningOutboxItem =>
          !!item && typeof item === "object" &&
          typeof (item as LearningOutboxItem).id === "string" &&
          ["/api/learning/events", "/api/learning/submissions", "/api/learning/checkpoint"].includes((item as LearningOutboxItem).path) &&
          !!(item as LearningOutboxItem).body &&
          typeof (item as LearningOutboxItem).body === "object" &&
          (item as LearningOutboxItem).body.sessionId === sessionId
        );
      }
    } catch {
      outbox = [];
    }
    outboxRef.current = outbox;
    const pendingCheckpoint = outbox.find(item => item.path === "/api/learning/checkpoint");
    if (pendingCheckpoint && pendingCheckpoint.body.drafts && typeof pendingCheckpoint.body.drafts === "object") {
      pendingDraftsRef.current = pendingCheckpoint.body.drafts as Record<string, unknown>;
    }
    setPendingCount(outbox.length);

    function persistOutbox() {
      outboxRef.current = outbox;
      try {
        if (outbox.length) localStorage.setItem(storageKey, JSON.stringify(outbox));
        else localStorage.removeItem(storageKey);
      } catch {
        setStatus("Penyimpanan sementara perangkat penuh. Jangan tutup materi sebelum koneksi pulih.");
      }
      setPendingCount(outbox.length);
    }

    async function flushOutbox(): Promise<boolean> {
      if (flushing || !navigator.onLine) return false;
      flushing = true;
      let succeeded = true;
      try {
        while (outbox.length) {
          const item = outbox[0];
          const responseData = await api<Record<string, unknown>>(item.path, { method:"POST", body:JSON.stringify(item.body) });
          if (item.path === "/api/learning/submissions") {
            const contentOrigin = getTrustedLearningOrigin(resource?.content_uri ?? "", window.location.origin);
            if (contentOrigin) frame.current?.contentWindow?.postMessage({
              type: "CADAS_ASSESSMENT_RESULT",
              questionId: item.body.questionId,
              assessment: responseData.assessment ?? null,
              aiEvaluation: responseData.aiEvaluation ?? null,
            }, contentOrigin);
          }
          if (item.path === "/api/learning/events" && item.body.eventType === "session.completed") {
            completionCommittedRef.current = true;
            if (trustedOrigin) frame.current?.contentWindow?.postMessage({ type:"CADAS_SUBMITTED" }, trustedOrigin);
          }
          outbox.shift();
          persistOutbox();
        }
      } catch {
        succeeded = false;
        setStatus("Sebagian aktivitas masih tersimpan sementara di perangkat dan akan dikirim ulang saat koneksi tersedia.");
      } finally {
        flushing = false;
      }

      // A second message can be queued while the active flush is finishing.
      // Drain that tail immediately instead of waiting for another online event.
      if (succeeded && outbox.length > 0 && navigator.onLine) {
        return flushOutbox();
      }
      if (succeeded && outbox.length === 0) {
        setStatus("Aktivitas belajar tersinkronisasi.");
      }
      return succeeded;
    }

    async function queueRequest(
      path: LearningOutboxItem["path"],
      body: Record<string, unknown>,
      successMessage: string,
      id: string,
    ) {
      const existingIndex = outbox.findIndex(item => item.id === id);
      if (path === "/api/learning/checkpoint") pendingDraftsRef.current = (body.drafts as Record<string, unknown>) ?? {};
      if (path === "/api/learning/checkpoint" && existingIndex >= 0) outbox[existingIndex] = { id, path, body };
      else if (existingIndex < 0) outbox.push({ id, path, body });
      persistOutbox();
      const flushed = await flushOutbox();
      if (flushed && outbox.length === 0) setStatus(successMessage);
      else setStatus("Aktivitas tersimpan sementara di perangkat; pengiriman akan dilanjutkan saat koneksi pulih.");
    }

    function enqueue(event: MessageEvent) {
      messageQueue = messageQueue.then(() => receive(event)).catch(() => {
        setStatus("Aktivitas belum tersimpan. Periksa koneksi sebelum meninggalkan materi.");
      });
    }

    async function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow) return;
      if (!isTrustedLearningOrigin(event.origin, resource?.content_uri ?? "", window.location.origin)) return;
      if (!event.data || typeof event.data !== "object") return;
      const message = event.data as Record<string, unknown>;
      if (message.type === "CADAS_EVENT") {
        const eventType = message.eventType;
        const allowed = ["question.viewed","hint.shown","explanation.shown","game.completed","test.started","test.submitted","method.standard_used","method.fast_used"];
        if (typeof eventType !== "string" || !allowed.includes(eventType)) return;
        const eventId = messageUuid(message.eventId);
        await queueRequest("/api/learning/events", {
          sessionId,
          eventId,
          eventType,
          occurredAt: new Date().toISOString(),
          payload: message.payload && typeof message.payload === "object" ? message.payload : {},
        }, "Aktivitas belajar tersimpan.", eventId);
      } else if (message.type === "CADAS_CHECKPOINT") {
        if (!message.drafts || typeof message.drafts !== "object" || Array.isArray(message.drafts)) return;
        pendingDraftsRef.current = message.drafts as Record<string, unknown>;
        const contentOrigin = getTrustedLearningOrigin(resource?.content_uri ?? "", window.location.origin);
        if (contentOrigin) frame.current?.contentWindow?.postMessage({
          type: "CADAS_DRAFTS_SYNC",
          drafts: message.drafts,
        }, contentOrigin);
        await queueRequest("/api/learning/checkpoint", {
          sessionId,
          drafts: message.drafts as Record<string, unknown>,
        }, "Progres sementara tersimpan.", `checkpoint-${sessionId}`);
      } else if (message.type === "CADAS_SUBMISSION") {
        if (typeof message.questionId !== "string" || !message.response || typeof message.response !== "object") return;
        const idempotencyKey = messageUuid(message.idempotencyKey);
        await queueRequest("/api/learning/submissions", {
          sessionId,
          questionId:message.questionId,
          idempotencyKey,
          response:message.response,
        }, "Jawaban tersimpan.", idempotencyKey);
      } else if (message.type === "CADAS_COMPLETE") {
        const eventId = messageUuid(message.eventId);
        await queueRequest("/api/learning/events", {
          sessionId,
          eventId,
          eventType:"session.completed",
          occurredAt:new Date().toISOString(),
          payload:{source:"learning_player"},
        }, "Materi selesai dan sudah dikirim untuk proses penilaian.", eventId);
      }
    }

    window.addEventListener("message", enqueue);
    window.addEventListener("online", flushOutbox);
    void flushOutbox();
    return () => {
      window.removeEventListener("message", enqueue);
      window.removeEventListener("online", flushOutbox);
    };
  }, [sessionId, resource?.content_uri]);

  if (error) return <main className="player-shell"><p>{error}</p><button className="submit-button" onClick={onExit}>Kembali</button></main>;
  if (!resource) return <main className="loading-screen">{status}</main>;
  const trustedOrigin = getTrustedLearningOrigin(resource.content_uri, window.location.origin);
  if (!trustedOrigin) return <main className="player-shell"><p>Alamat materi tidak aman atau tidak valid. Hubungi administrator.</p><button className="submit-button" onClick={onExit}>Kembali</button></main>;

  return (
    <main className="player-shell">
      <header className="player-header">
        <button className="text-button" onClick={onExit}>← Kembali ke dashboard</button>
        <strong>{resource.assignment_title}</strong>
        <span>{status}{pendingCount > 0 ? ` · ${pendingCount} aktivitas menunggu sinkronisasi` : ""}</span>
      </header>
      <iframe
        ref={frame}
        className="learning-frame"
        src={resource.content_uri}
        title={resource.assignment_title}
        sandbox="allow-scripts allow-forms allow-same-origin allow-presentation"
        referrerPolicy="no-referrer"
        onLoad={() => {
          frame.current?.contentWindow?.postMessage({
            type: "CADAS_INIT",
            sessionId,
            canSubmit: resource.can_submit && !completionCommittedRef.current && !outboxRef.current.some(item => item.path === "/api/learning/events" && item.body.eventType === "session.completed"),
            resumeState: {
              ...resource.resume_state,
              drafts: {
                ...resource.resume_state.drafts,
                ...pendingDraftsRef.current,
              },
            },
          }, trustedOrigin);
          pendingDraftsRef.current = {};
        }}
      />
      <p className="player-note">Progres dan jawaban dikirim ke CADAS melalui jembatan komunikasi yang tervalidasi.</p>
    </main>
  );
}


type TrialCandidate = {
  package_code:string; title:string; package_version_id:string; version:string;
  package_type:string; publication_status:string; content_sha256:string;
  automated_audit_status:string|null; automated_audit_evidence:Record<string,unknown>;
  trial_safety_status:"not_checked"|"safe"|"blocked";
  teacher_pass_count:number; student_pass_count:number; opened_by_me:boolean; decided_by_me:boolean;
};
function TrialDashboard() {
  const [candidates,setCandidates]=useState<TrialCandidate[]>([]);
  const [trialRole,setTrialRole]=useState<"trial_teacher"|"trial_student"|null>(null);
  const [active,setActive]=useState<{id:string;uri:string;hash:string}|null>(null);
  const trialFrameRef=useRef<HTMLIFrameElement>(null);
  const [comment,setComment]=useState("");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState("");
  const [available,setAvailable]=useState(false);
  async function refresh() {
    try {
      const result=await api<{trialRole:"trial_teacher"|"trial_student";candidates:TrialCandidate[]}>("/api/packages/trial");
      setTrialRole(result.trialRole);setCandidates(result.candidates);setAvailable(true);
    } catch { setAvailable(false); }
  }
  useEffect(()=>{void refresh();},[]);
  useEffect(()=>{
    const current=active;
    if(!current)return;
    const currentUri=current.uri;
    const currentId=current.id;
    async function receive(event:MessageEvent) {
      if(event.source!==trialFrameRef.current?.contentWindow)return;
      if(!isTrustedLearningOrigin(event.origin,currentUri,window.location.origin))return;
      if(!event.data||typeof event.data!=="object")return;
      const message=event.data as Record<string,unknown>;
      const eventType=message.type==="CADAS_EVENT"&&message.eventType==="question.viewed"?"question.viewed":
        message.type==="CADAS_SUBMISSION"?"answer.submitted":null;
      if(!eventType)return;
      try {
        await api("/api/packages/trial",{method:"POST",body:JSON.stringify({action:"activity",packageVersionId:currentId,eventType})});
        setNotice(eventType==="question.viewed"?"Aktivitas membuka soal tercatat. Kirim setidaknya satu jawaban sebelum memberi keputusan.":"Percobaan menjawab tercatat. Anda dapat melanjutkan pengujian sebelum memberi keputusan.");
      } catch { setNotice("Aktivitas trial belum tercatat. Pastikan HTML mengirim event CADAS yang valid."); }
    }
    window.addEventListener("message",receive);
    return ()=>window.removeEventListener("message",receive);
  },[active?.id,active?.uri]);
  async function openCandidate(id:string) {
    setBusy(id);setNotice("");
    try {
      const result=await api<{contentUri:string;artifactSha256:string}>("/api/packages/trial",{method:"POST",body:JSON.stringify({action:"open",packageVersionId:id})});
      setActive({id,uri:result.contentUri,hash:result.artifactSha256});
      setNotice("Akses trial tercatat. Silakan uji HTML sampai selesai sebelum memberi keputusan.");
    } catch(e) {setNotice(e instanceof Error?e.message:"HTML trial tidak dapat dibuka.");}
    finally {setBusy("");}
  }
  async function decide(decision:"pass"|"needs_revision") {
    if(!active)return;
    setBusy(active.id);setNotice("");
    try {
      const result=await api<{status:string;teacherPassCount:number;studentPassCount:number}>("/api/packages/trial",{
        method:"POST",body:JSON.stringify({action:"decide",packageVersionId:active.id,decision,comment,findings:[]})
      });
      setNotice(decision==="needs_revision"?"Kandidat dikembalikan ke antrean revisi.":"Keputusan PASS tersimpan. Kuorum guru: "+result.teacherPassCount+"/2 · siswa: "+result.studentPassCount+"/2 · status: "+result.status+".");
      setActive(null);setComment("");await refresh();
    } catch(e) {setNotice(e instanceof Error?e.message:"Keputusan trial gagal disimpan.");}
    finally {setBusy("");}
  }
  if(!available||!trialRole)return null;
  return <section className="dashboard-panel package-panel">
    <h2>Dashboard Latihan Soal Trial</h2>
    <p className="login-description">Peran trial: {trialRole==="trial_teacher"?"Guru trial":"Siswa trial"}. Buka dan uji HTML sebelum memberi keputusan. Kandidat HOLD/FAIL tetap ditampilkan; eksekusi hanya tersedia jika pemeriksaan keselamatan aplikasi berstatus SAFE.</p>
    {notice&&<p className="form-message success" role="status">{notice}</p>}
    {active&&<div className="trial-player">
      <h3>Uji materi · {active.hash.slice(0,12)}</h3>
      <iframe
        ref={trialFrameRef}
        className="learning-frame"
        src={active.uri}
        title="HTML latihan trial"
        sandbox="allow-scripts allow-forms allow-same-origin allow-presentation"
        referrerPolicy="no-referrer"
        onLoad={() => {
          const trustedOrigin = getTrustedLearningOrigin(active.uri, window.location.origin);
          if (trustedOrigin) trialFrameRef.current?.contentWindow?.postMessage({
            type: "CADAS_INIT",
            canSubmit: true,
            resumeState: { answers: [], events: [], drafts: {} },
          }, trustedOrigin);
        }}
      />
      <label htmlFor="trial-comment">Catatan pengujian</label>
      <textarea id="trial-comment" value={comment} onChange={e=>setComment(e.target.value)} rows={3} maxLength={4000}/>
      <div className="button-row">
        <button className="submit-button" disabled={!!busy} onClick={()=>void decide("pass")}>PASS</button>
        <button className="secondary-button" disabled={!!busy||!comment.trim()} onClick={()=>void decide("needs_revision")}>NEEDS REVISION</button>
        <button className="text-button" onClick={()=>setActive(null)}>Tutup</button>
      </div>
    </div>}
    {candidates.length===0?<p className="empty-state">Belum ada kandidat trial.</p>:candidates.map(item=><article className="data-row trial-candidate" key={item.package_version_id}>
      <div><strong>{item.title}</strong><small>{item.package_code} · v{item.version} · {item.package_type}</small>
      <small>Audit otomatis: {(item.automated_audit_status??"not_run").toUpperCase()} · Safety gate: {item.trial_safety_status.toUpperCase()}</small>
      <small>Kuorum PASS: guru {item.teacher_pass_count}/2 · siswa {item.student_pass_count}/2</small><details className="trial-evidence"><summary>Lihat respons evaluator dan evidence audit</summary><pre>{JSON.stringify(item.automated_audit_evidence,null,2)}</pre></details></div>
      <button className="submit-button" disabled={!!busy||item.trial_safety_status!=="safe"||item.decided_by_me} onClick={()=>void openCandidate(item.package_version_id)}>
        {item.decided_by_me?"Sudah memberi keputusan":item.trial_safety_status!=="safe"?"Menunggu safety check":busy===item.package_version_id?"Memuat…":"Buka & uji HTML"}
      </button>
    </article>)}
  </section>;
}


function TrialReviewerAdmin() {
  const [staff,setStaff]=useState<Array<{id:string;display_name:string;role:string}>>([]);
  const [students,setStudents]=useState<Array<{id:string;display_name:string}>>([]);
  const [reviewers,setReviewers]=useState<Array<{user_id:string;display_name:string;trial_role:string;enabled:boolean}>>([]);
  const [userId,setUserId]=useState("");
  const [trialRole,setTrialRole]=useState<"trial_teacher"|"trial_student">("trial_teacher");
  const [notice,setNotice]=useState("");
  const [busy,setBusy]=useState(false);
  async function refresh() {
    const [staffResult,studentResult,reviewerResult]=await Promise.all([
      api<{accounts:Array<{id:string;display_name:string;role:string}>}>("/api/staff"),
      api<{students:Array<{id:string;display_name:string}>}>("/api/students"),
      api<{reviewers:typeof reviewers}>("/api/packages/trial-reviewers")
    ]);
    setStaff(staffResult.accounts.filter(x=>x.role==="teacher"));
    setStudents(studentResult.students);
    setReviewers(reviewerResult.reviewers);
  }
  useEffect(()=>{void refresh().catch(()=>setNotice("Daftar reviewer trial belum dapat dimuat."));},[]);
  const options=trialRole==="trial_teacher"?staff:students;
  async function assign(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);setNotice("");
    try {
      await api("/api/packages/trial-reviewers",{method:"POST",body:JSON.stringify({action:"assign",userId,trialRole})});
      setNotice("Reviewer trial berhasil ditetapkan.");setUserId("");await refresh();
    } catch(e) {setNotice(e instanceof Error?e.message:"Penetapan reviewer gagal.");}
    finally {setBusy(false);}
  }
  async function disable(id:string) {
    setBusy(true);setNotice("");
    try {await api("/api/packages/trial-reviewers",{method:"POST",body:JSON.stringify({action:"disable",userId:id})});await refresh();setNotice("Akses reviewer dinonaktifkan.");}
    catch {setNotice("Akses reviewer tidak dapat dinonaktifkan.");}
    finally {setBusy(false);}
  }
  return <section className="dashboard-panel">
    <h2>Penugasan reviewer Trial</h2>
    <p className="login-description">Tetapkan akun guru dan siswa yang berbeda sebagai reviewer. Satu akun hanya dapat memegang satu peran trial.</p>
    {notice&&<p className="form-message success" role="status">{notice}</p>}
    <form onSubmit={assign}>
      <div className="form-grid">
        <div><label>Peran trial</label><select value={trialRole} onChange={e=>{setTrialRole(e.target.value as "trial_teacher"|"trial_student");setUserId("");}}><option value="trial_teacher">Guru trial</option><option value="trial_student">Siswa trial</option></select></div>
        <div><label>Akun</label><select required value={userId} onChange={e=>setUserId(e.target.value)}><option value="">Pilih akun</option>{options.map(x=><option key={x.id} value={x.id}>{x.display_name}</option>)}</select></div>
      </div>
      <button className="submit-button" disabled={busy||!userId}>Tetapkan reviewer</button>
    </form>
    <div className="package-review-list"><h3>Reviewer terdaftar</h3>
      {reviewers.length?reviewers.map(x=><article className="data-row" key={x.user_id}><div><strong>{x.display_name}</strong><small>{x.trial_role.replaceAll("_"," ")} · {x.enabled?"aktif":"nonaktif"}</small></div>{x.enabled&&<button className="small-button secondary" disabled={busy} onClick={()=>void disable(x.user_id)}>Nonaktifkan</button>}</article>):<p className="empty-state">Belum ada reviewer trial.</p>}
    </div>
  </section>;
}

function Dashboard({ profile, onSignOut }: { profile: Profile; onSignOut: () => void }) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [packageVersions, setPackageVersions] = useState<Array<{package_version_id:string;version:string;package_type:string;publication_status:string;title:string}>>([]);
  const [competencies, setCompetencies] = useState<Array<{id:string;code:string;name:string;subject_id:string;academic_level_id:string|null}>>([]);
  const [competencyForm, setCompetencyForm] = useState({code:"",name:"",subjectId:"",academicLevelId:"",description:""});
  const [packageForm, setPackageForm] = useState({packageCode:"",title:"",version:"1.0.0",packageType:"core_learning",subjectId:"",academicLevelId:"",competencyIds:[] as string[]});
  const [packageFile, setPackageFile] = useState<File | null>(null);
  const [assignmentForm, setAssignmentForm] = useState({classId:"",packageVersionId:"",title:""});
  const [teacherLink, setTeacherLink] = useState({classId:"",teacherUserId:""});
  const [guardianLink, setGuardianLink] = useState({guardianUserId:"",studentUserId:"",relationship:"Orang tua"});
  const [students, setStudents] = useState<Array<{id:string;display_name:string;student_code:string}>>([]);
  const [progress, setProgress] = useState<Array<{student_user_id:string;competency_id:string;student_name:string;student_code:string;competency_name:string;subject_name:string;education_level?:string;grade?:number;status:string;evidence_count:number}>>([]);
  const [learningReports, setLearningReports] = useState<LearningIntelligenceReport[]>([]);
  const [children, setChildren] = useState<Array<{id:string;display_name:string;student_code:string;class_name?:string;relationship:string}>>([]);
  const [pending, setPending] = useState<Array<{
    submission_id:string;student_name:string;student_code:string;question_id:string;assignment_title:string;
    assessment_score:number|null;max_score:number|null;assessment_outcome?:string|null;evaluator_type?:string|null;
    evaluator_version?:string|null;rubric_version?:number|null;previous_review_decision?:string|null;
    assessment_evidence?:{feedback?:string;reviewReason?:string|null;dimensions?:Array<{id:string;weight:number;scorePercent:number;awardedScore:number;evidence:Array<{blockId:string;quote:string;explanation:string}>}>;deterministicChecks?:Array<{blockId:string;status:string;value?:string;reason?:string}>}|null;
  }>>([]);
  const [reviewScores, setReviewScores] = useState<Record<string,string>>({});
  const [staff, setStaff] = useState<Array<{id:string;display_name:string;email:string;role:string}>>([]);
  const [catalog, setCatalog] = useState<{subjects:Array<{id:string;name:string}>;programs:Array<{id:string;name:string}>;academicLevels:Array<{id:string;education_level:string;grade:number}>;features?:{academicRole:boolean}}>({subjects:[],programs:[],academicLevels:[]});
  const [academicOverview, setAcademicOverview] = useState<{active_students:number;active_teachers:number;active_classes:number;pending_submissions:number;awaiting_mastery_review:number;teacher_confirmed:number;developing:number;active_competencies:number;packageStatuses:Array<{publication_status:string;total:number}>} | null>(null);
  const [mediaJobs, setMediaJobs] = useState<Array<{id:string;lesson_code:string;video_code:string;job_type:string;status:string;voice?:string|null;model?:string|null;asset_url?:string|null;asset_sha256?:string|null;created_at:string}>>([]);
  const [mediaForm, setMediaForm] = useState({lessonCode:"G07-M04",videoCode:"V1",jobType:"voiceover",sourceText:"",voice:"Charon",model:"gemini-3.8-flash-lite-tts",credentialSlot:""});
  const [notice, setNotice] = useState("");
  const [oneTimePassword, setOneTimePassword] = useState("");
  const [busyId, setBusyId] = useState("");
  const [activeSessionId, setActiveSessionId] = useState("");
  const [staffForm, setStaffForm] = useState({name:"",email:"",role:"teacher"});
  const [studentForm, setStudentForm] = useState({name:"",studentCode:"",classId:""});
  const [classForm, setClassForm] = useState({code:"",name:"",programId:"",subjectId:"",academicLevelId:""});
  const [scheduleForm, setScheduleForm] = useState({classId:"",startsAt:"",endsAt:"",deliveryMode:"online",location:""});

  async function refresh() {
    const tasks: Promise<void>[] = [
      api<{progress:typeof progress}>("/api/progress").then(v => setProgress(v.progress)),
      api<{schedules:ScheduleItem[]}>("/api/schedules").then(v => setSchedules(v.schedules)),
      api<{reports:LearningIntelligenceReport[]}>("/api/learning/intelligence").then(v => setLearningReports(v.reports)),
    ];
    if (profile.role !== "guardian") {
      tasks.push(api<{classes:ClassItem[]}>("/api/classes").then(v => setClasses(v.classes)));
      tasks.push(api<{assignments:Assignment[]}>("/api/assignments").then(v => setAssignments(v.assignments)));
    }
    if (["super_admin","admin","academic"].includes(profile.role)) {
      tasks.push(api<{jobs:typeof mediaJobs}>("/api/media/voice-studio").then(v => setMediaJobs(v.jobs)).catch(() => setMediaJobs([])));
    }
    if (profile.role === "super_admin" || profile.role === "admin") {
      tasks.push(api<{packages:Array<{package_version_id:string;version:string;package_type:string;publication_status:string;title:string}>}>("/api/packages").then(v => setPackageVersions(v.packages)));
      tasks.push(api<{competencies:typeof competencies}>("/api/competencies").then(v => setCompetencies(v.competencies)));
      tasks.push(api<{students:Array<{id:string;display_name:string;student_code:string}>}>("/api/students").then(v => setStudents(v.students)));
      tasks.push(api<{accounts:Array<{id:string;display_name:string;email:string;role:string}>}>("/api/staff").then(v => setStaff(v.accounts)));
      tasks.push(api<typeof catalog>("/api/catalog").then(setCatalog));
    } else if (profile.role === "academic") {
      tasks.push(api<{packages:Array<{package_version_id:string;version:string;package_type:string;publication_status:string;title:string}>}>("/api/packages").then(v => setPackageVersions(v.packages)));
      tasks.push(api<{competencies:typeof competencies}>("/api/competencies").then(v => setCompetencies(v.competencies)));
      tasks.push(api<{students:Array<{id:string;display_name:string;student_code:string}>}>("/api/students").then(v => setStudents(v.students)));
      tasks.push(api<typeof catalog>("/api/catalog").then(setCatalog));
      tasks.push(api<{overview:NonNullable<typeof academicOverview>}>("/api/academic/overview").then(v => setAcademicOverview(v.overview)));
    } else if (profile.role === "teacher") {
      tasks.push(api<{packages:Array<{package_version_id:string;version:string;package_type:string;publication_status:string;title:string}>}>("/api/packages").then(v => setPackageVersions(v.packages)));
      tasks.push(api<{competencies:typeof competencies}>("/api/competencies").then(v => setCompetencies(v.competencies)));
      tasks.push(api<{students:Array<{id:string;display_name:string;student_code:string}>}>("/api/students").then(v => setStudents(v.students)));
      tasks.push(api<{submissions:typeof pending}>("/api/teacher/submissions").then(v => setPending(v.submissions)));
    } else if (profile.role === "guardian") {
      tasks.push(api<{assignments:Assignment[]}>("/api/assignments").then(v => setAssignments(v.assignments)));
      tasks.push(api<{children:Array<{id:string;display_name:string;student_code:string;class_name?:string;relationship:string}>}>("/api/guardians/students").then(v => setChildren(v.children)));
    }
    await Promise.all(tasks);
  }

  useEffect(() => {
    let active = true;
    refresh().catch(() => { if (active) setNotice("Sebagian data belum dapat dimuat. Periksa hak akses dan koneksi."); });
    return () => { active = false; };
  }, [profile.role]);

  async function startAssignment(id: string) {
    setBusyId(id); setNotice("");
    try {
      const result = await api<{session:{id:string};resumed:boolean}>("/api/learning/sessions", {method:"POST",body:JSON.stringify({assignmentId:id})});
      setActiveSessionId(result.session.id);
    } catch { setNotice("Tugas belum tersedia atau sesi tidak dapat dimulai."); }
    finally { setBusyId(""); }
  }

  async function createStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(""); setOneTimePassword("");
    try {
      const result = await api<{initialPassword:string;account:{display_name?:string;name?:string}}>(
        "/api/staff",{method:"POST",body:JSON.stringify(staffForm)});
      setOneTimePassword(result.initialPassword);
      setNotice("Akun staf dibuat. Password awal hanya ditampilkan sekarang.");
      setStaffForm({name:"",email:"",role:"teacher"});
      await refresh();
    } catch { setNotice("Akun staf gagal dibuat. Periksa email dan kewenangan."); }
  }

  async function createStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(""); setOneTimePassword("");
    try {
      const result = await api<{initialPassword:string}>("/api/students",{method:"POST",body:JSON.stringify(studentForm)});
      setOneTimePassword(result.initialPassword);
      setNotice("Akun siswa dibuat. Catat password awal sebelum meninggalkan halaman.");
      setStudentForm({name:"",studentCode:"",classId:""});
      await refresh();
    } catch { setNotice("Akun siswa gagal dibuat. Periksa kode siswa, kelas, dan kewenangan."); }
  }

  async function createClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    try {
      await api("/api/classes",{method:"POST",body:JSON.stringify(classForm)});
      setNotice("Kelas berhasil dibuat.");
      setClassForm({code:"",name:"",programId:"",subjectId:"",academicLevelId:""});
      await refresh();
    } catch { setNotice("Kelas gagal dibuat. Pastikan kode kelas unik dan data akademik valid."); }
  }

  async function createSchedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    try {
      const startsAt = new Date(scheduleForm.startsAt);
      const endsAt = new Date(scheduleForm.endsAt);
      if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) {
        setNotice("Waktu selesai harus setelah waktu mulai.");
        return;
      }
      await api("/api/schedules", {method:"POST",body:JSON.stringify({
        classId:scheduleForm.classId,
        startsAt:startsAt.toISOString(),
        endsAt:endsAt.toISOString(),
        deliveryMode:scheduleForm.deliveryMode,
        location:scheduleForm.location || null,
      })});
      setNotice("Jadwal kelas berhasil dibuat.");
      setScheduleForm({classId:"",startsAt:"",endsAt:"",deliveryMode:"online",location:""});
      await refresh();
    } catch { setNotice("Jadwal gagal dibuat. Periksa kelas dan waktu yang dipilih."); }
  }

  async function linkTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    try {
      await api("/api/classes/teachers",{method:"POST",body:JSON.stringify(teacherLink)});
      setNotice("Guru berhasil ditugaskan ke kelas.");
      setTeacherLink({classId:"",teacherUserId:""});
    } catch { setNotice("Penugasan guru gagal. Periksa kelas dan akun guru."); }
  }

  async function linkGuardian(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    try {
      await api("/api/guardians/link",{method:"POST",body:JSON.stringify(guardianLink)});
      setNotice("Hubungan orang tua dan siswa berhasil dicatat.");
      setGuardianLink({guardianUserId:"",studentUserId:"",relationship:"Orang tua"});
    } catch { setNotice("Relasi orang tua–siswa gagal dibuat."); }
  }

  async function createCompetency(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    try {
      await api("/api/competencies",{method:"POST",body:JSON.stringify({
        code:competencyForm.code,name:competencyForm.name,subjectId:competencyForm.subjectId,
        academicLevelId:competencyForm.academicLevelId || null,description:competencyForm.description || null,
      })});
      setNotice("Kompetensi berhasil ditambahkan.");
      setCompetencyForm({code:"",name:"",subjectId:"",academicLevelId:"",description:""});
      await refresh();
    } catch { setNotice("Kompetensi gagal dibuat. Periksa kode dan mata pelajaran."); }
  }

  async function generateMedia(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(""); setBusyId("media-generation");
    try {
      const result = await api<{job:{id:string;status:string;asset_url?:string}}>("/api/media/voice-studio", {
        method:"POST",
        body:JSON.stringify({
          idempotencyKey:crypto.randomUUID(),
          lessonCode:mediaForm.lessonCode,
          videoCode:mediaForm.videoCode,
          jobType:mediaForm.jobType,
          sourceText:mediaForm.sourceText,
          voice:mediaForm.voice,
          model:mediaForm.model,
          ...(mediaForm.credentialSlot ? {credentialSlot:Number(mediaForm.credentialSlot)} : {}),
        }),
      });
      setNotice("Media berhasil dibuat dan disimpan. Job "+result.job.id+" · status "+result.job.status+".");
      await refresh();
    } catch (error) {
      setNotice("Produksi media gagal: "+(error instanceof Error ? error.message : "periksa konfigurasi Voice Studio."));
    } finally { setBusyId(""); }
  }

  async function decideMedia(jobId:string, decision:"approved"|"rejected") {
    setBusyId(jobId); setNotice("");
    try {
      await api("/api/media/voice-studio",{method:"PATCH",body:JSON.stringify({jobId,decision})});
      setNotice(decision==="approved" ? "Aset media disetujui." : "Aset media ditolak.");
      await refresh();
    } catch { setNotice("Keputusan review media gagal disimpan."); }
    finally { setBusyId(""); }
  }

  async function createPackage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice(""); setOneTimePassword("");
    if (!packageFile) { setNotice("Pilih satu file HTML materi terlebih dahulu."); return; }
    try {
      const html = await packageFile.text();
      const extractedManifest = extractCanonicalManifestFromHtml(html);
      if (!extractedManifest.success) throw new Error(extractedManifest.error);
      const validatedManifest = validateCanonicalManifest(extractedManifest.manifest);
      if (!validatedManifest.success) throw new Error("canonical_manifest_invalid");
      const canonicalManifest = validatedManifest.data as unknown as Record<string, unknown>;
      if (canonicalManifest.packageCode !== packageForm.packageCode || canonicalManifest.version !== packageForm.version || canonicalManifest.packageType !== packageForm.packageType) throw new Error("canonical_manifest_mismatch");
      const uploaded = await api<{contentUri:string;contentSha256:string}>("/api/packages/upload", {
        method:"POST",
        body:JSON.stringify({packageCode:packageForm.packageCode,version:packageForm.version,packageType:packageForm.packageType,html}),
      });
      const created = await api<{version:{id:string}}>("/api/packages", {
        method:"POST",
        body:JSON.stringify({
          ...packageForm,
          contentUri:uploaded.contentUri,
          contentSha256:uploaded.contentSha256,
          competencyIds:packageForm.competencyIds,
        }),
      });
      await api("/api/packages/review",{method:"POST",body:JSON.stringify({packageVersionId:created.version.id,action:"submit_for_review"})});
      setNotice("Paket HTML berhasil diunggah dan dikirim untuk persetujuan owner.");
      setPackageFile(null);
      setPackageForm({...packageForm,packageCode:"",title:"",competencyIds:[]});
      await refresh();
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      if (reason.includes("manifest_competency_mapping_mismatch")) {
        setNotice("Kode kompetensi di manifest HTML harus sama dengan kompetensi yang dipilih pada formulir.");
      } else if (reason.includes("canonical_manifest")) {
        setNotice("Manifest HTML tidak valid atau identitas paket tidak cocok. Periksa kode paket, versi, jenis, dan data soal.");
      } else if (reason.includes("uploaded_html_hash_mismatch")) {
        setNotice("Isi HTML berubah setelah diunggah. Unggah ulang file materi.");
      } else {
        setNotice("Paket gagal dibuat. Periksa storage, koneksi, dan metadata paket.");
      }
    }
  }

  async function approvePackage(packageVersionId: string) {
    setBusyId(packageVersionId); setNotice("");
    try {
      await api("/api/packages/review",{method:"POST",body:JSON.stringify({packageVersionId,action:"approve"})});
      await api("/api/packages/publish",{method:"POST",body:JSON.stringify({packageVersionId})});
      setNotice("Paket disetujui dan dipublikasikan.");
      await refresh();
    } catch { setNotice("Persetujuan gagal. Pastikan paket berstatus review dan aset/hash lengkap."); }
    finally { setBusyId(""); }
  }

  async function createAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setNotice("");
    try {
      await api("/api/assignments",{method:"POST",body:JSON.stringify(assignmentForm)});
      setNotice("Tugas berhasil diterbitkan untuk kelas.");
      setAssignmentForm({classId:"",packageVersionId:"",title:""});
      await refresh();
    } catch { setNotice("Tugas gagal dibuat. Periksa kelas, paket published, dan kewenangan."); }
  }

  async function decideMastery(studentUserId: string, competencyId: string, decision: "teacher_confirmed" | "developing") {
    const key = studentUserId + competencyId;
    setBusyId(key); setNotice("");
    try {
      await api("/api/teacher/mastery", {
        method:"POST",
        body:JSON.stringify({studentUserId,competencyId,decision}),
      });
      setNotice(decision === "teacher_confirmed" ? "Kompetensi dikonfirmasi oleh guru." : "Kompetensi ditandai masih perlu penguatan.");
      await refresh();
    } catch { setNotice("Keputusan kompetensi tidak dapat disimpan."); }
    finally { setBusyId(""); }
  }

  async function reviewSubmission(submissionId: string, decision: "confirmed" | "corrected" | "needs_follow_up", correctedScore?: number) {
    setBusyId(submissionId); setNotice("");
    try {
      await api("/api/teacher/reviews",{method:"POST",body:JSON.stringify({submissionId,decision,...(correctedScore===undefined?{}:{correctedScore})})});
      setNotice("Review guru tersimpan dan riwayat keputusan diperbarui.");
      setReviewScores(current=>{const next={...current};delete next[submissionId];return next;});
      await refresh();
    } catch { setNotice("Review tidak dapat disimpan."); }
    finally { setBusyId(""); }
  }

  if (activeSessionId) {
    return <LearningPlayer sessionId={activeSessionId} onExit={() => { setActiveSessionId(""); void refresh(); }} />;
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <a className="brand" href="/"><span className="brand-mark">C</span><span>CADAS</span></a>
        <div className="user-actions"><span>{profile.display_name}</span><button className="text-button" onClick={onSignOut}>Keluar</button></div>
      </header>
      <section className="dashboard-content">
        <p className="eyebrow">RUANG BELAJAR CADAS</p>
        <h1 className="dashboard-title">Halo, {profile.display_name.split(" ")[0]}.</h1>
        <p className="intro dashboard-intro">
          {profile.role === "student" ? "Lanjutkan latihan dan pantau perjalanan belajarmu." :
           profile.role === "teacher" ? "Kelola kelas dan tinjau pekerjaan siswa." :
           profile.role === "guardian" ? "Pantau kelas dan perkembangan belajar anak." :
           profile.role === "academic" ? "Pantau mutu pembelajaran, evidence kompetensi, dan kualitas paket." :
           "Kelola pengguna, kelas, paket materi, dan kegiatan belajar."}
        </p>
        {notice && <p className="form-message success">{notice}</p>}
        {(profile.role === "teacher" || profile.role === "student") && <TrialDashboard />}
        {profile.role === "super_admin" && (
          <section className="dashboard-panel account-settings-panel">
            <h2>Pengaturan akun Super Admin</h2>
            <p className="login-description">Ganti password kapan saja. Password lama tetap harus diverifikasi sebelum perubahan disimpan.</p>
            <ChangePassword onComplete={() => setNotice("Password akun Super Admin berhasil diperbarui. Sesi lain telah dicabut.")} />
          </section>
        )}
        {oneTimePassword && <div className="credential-reveal"><strong>Password awal (ditampilkan sekali)</strong><code>{oneTimePassword}</code><button className="text-button" onClick={() => navigator.clipboard?.writeText(oneTimePassword)}>Salin password</button></div>}

        {profile.role === "academic" && academicOverview && (
          <section className="dashboard-panel">
            <h2>Ringkasan akademik</h2>
            <div className="dashboard-grid">
              <article className="data-row"><div><strong>{academicOverview.active_students}</strong><small>Siswa aktif</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.active_teachers}</strong><small>Guru aktif</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.active_classes}</strong><small>Kelas aktif</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.active_competencies}</strong><small>Kompetensi</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.pending_submissions}</strong><small>Jawaban menunggu review</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.awaiting_mastery_review}</strong><small>Mastery menunggu keputusan guru</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.teacher_confirmed}</strong><small>Mastery dikonfirmasi guru</small></div></article>
              <article className="data-row"><div><strong>{academicOverview.developing}</strong><small>Kompetensi perlu penguatan</small></div></article>
            </div>
            <h3>Status paket materi</h3>
            {academicOverview.packageStatuses.map(item=><article className="data-row" key={item.publication_status}><strong>{item.publication_status.replaceAll("_"," ")}</strong><span>{item.total}</span></article>)}
          </section>
        )}

        {(profile.role === "super_admin" || profile.role === "admin") && (
          <section className="dashboard-panel">
            <h2>Atur jadwal kelas</h2>
            <form onSubmit={createSchedule}>
              <div className="form-grid">
                <div><label>Kelas</label><select required value={scheduleForm.classId} onChange={e=>setScheduleForm({...scheduleForm,classId:e.target.value})}><option value="">Pilih kelas</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name} ({x.code})</option>)}</select></div>
                <div><label>Mode</label><select value={scheduleForm.deliveryMode} onChange={e=>setScheduleForm({...scheduleForm,deliveryMode:e.target.value})}><option value="online">Online</option><option value="offline">Tatap muka</option></select></div>
                <div><label>Mulai</label><input type="datetime-local" required value={scheduleForm.startsAt} onChange={e=>setScheduleForm({...scheduleForm,startsAt:e.target.value})}/></div>
                <div><label>Selesai</label><input type="datetime-local" required value={scheduleForm.endsAt} onChange={e=>setScheduleForm({...scheduleForm,endsAt:e.target.value})}/></div>
                <div className="form-wide"><label>Lokasi / tautan (opsional)</label><input value={scheduleForm.location} onChange={e=>setScheduleForm({...scheduleForm,location:e.target.value})} placeholder="Ruang kelas atau tautan pertemuan"/></div>
              </div>
              <button className="submit-button">Simpan jadwal</button>
            </form>
          </section>
        )}

        {(profile.role === "super_admin" || profile.role === "admin") && (
          <div className="dashboard-grid">
            <section className="dashboard-panel">
              <h2>Buat kelas</h2>
              <form onSubmit={createClass}>
                <label>Kode kelas</label><input required value={classForm.code} onChange={e=>setClassForm({...classForm,code:e.target.value})} placeholder="SD4-MAT-A"/>
                <label>Nama kelas</label><input required value={classForm.name} onChange={e=>setClassForm({...classForm,name:e.target.value})} placeholder="Matematika Kelas 4A"/>
                <label>Program</label><select required value={classForm.programId} onChange={e=>setClassForm({...classForm,programId:e.target.value})}><option value="">Pilih program</option>{catalog.programs.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
                <label>Mata pelajaran</label><select required value={classForm.subjectId} onChange={e=>setClassForm({...classForm,subjectId:e.target.value})}><option value="">Pilih mata pelajaran</option>{catalog.subjects.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
                <label>Jenjang / kelas</label><select required value={classForm.academicLevelId} onChange={e=>setClassForm({...classForm,academicLevelId:e.target.value})}><option value="">Pilih jenjang</option>{catalog.academicLevels.map(x=><option key={x.id} value={x.id}>{x.education_level} Kelas {x.grade}</option>)}</select>
                <button className="submit-button">Simpan kelas</button>
              </form>
            </section>
            <section className="dashboard-panel">
              <h2>Buat akun staf</h2>
              <form onSubmit={createStaff}>
                <label>Nama lengkap</label><input required value={staffForm.name} onChange={e=>setStaffForm({...staffForm,name:e.target.value})}/>
                <label>Email aktif</label><input type="email" required value={staffForm.email} onChange={e=>setStaffForm({...staffForm,email:e.target.value})}/>
                <label>Peran</label><select value={staffForm.role} onChange={e=>setStaffForm({...staffForm,role:e.target.value})}><option value="teacher">Guru</option><option value="guardian">Orang tua</option>{profile.role==="super_admin"&&<><option value="admin">Admin</option>{catalog.features?.academicRole && <option value="academic">Akademik</option>}</>}</select>
                <button className="submit-button">Buat akun staf</button>
              </form>
            </section>
          </div>
        )}

        {(profile.role === "super_admin" || profile.role === "admin" || profile.role === "teacher") && (
          <div className="dashboard-grid">
            <section className="dashboard-panel">
              <h2>Buat akun siswa</h2>
              <form onSubmit={createStudent}>
                <label>Nama siswa</label><input required value={studentForm.name} onChange={e=>setStudentForm({...studentForm,name:e.target.value})}/>
                <label>Kode siswa / username</label><input required value={studentForm.studentCode} onChange={e=>setStudentForm({...studentForm,studentCode:e.target.value})} placeholder="CAD-G04-00125"/>
                <label>Masukkan ke kelas</label><select required value={studentForm.classId} onChange={e=>setStudentForm({...studentForm,classId:e.target.value})}><option value="">Pilih kelas</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name} ({x.code})</option>)}</select>
                <button className="submit-button">Buat akun siswa</button>
              </form>
            </section>
            <section className="dashboard-panel">
              <h2>{profile.role==="teacher"?"Siswa di kelas":"Daftar siswa"}</h2>
              {students.length ? students.map(x=><article className="data-row" key={x.id}><div><strong>{x.display_name}</strong><small>{x.student_code}</small></div></article>) : <p className="empty-state">Belum ada siswa.</p>}
            </section>
          </div>
        )}

        {(profile.role === "super_admin" || profile.role === "admin") && (
          <div className="dashboard-grid">
            <section className="dashboard-panel">
              <h2>Tugaskan guru ke kelas</h2>
              <form onSubmit={linkTeacher}>
                <label>Kelas</label><select required value={teacherLink.classId} onChange={e=>setTeacherLink({...teacherLink,classId:e.target.value})}><option value="">Pilih kelas</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select>
                <label>Guru</label><select required value={teacherLink.teacherUserId} onChange={e=>setTeacherLink({...teacherLink,teacherUserId:e.target.value})}><option value="">Pilih guru</option>{staff.filter(x=>x.role==="teacher").map(x=><option key={x.id} value={x.id}>{x.display_name}</option>)}</select>
                <button className="submit-button">Simpan penugasan</button>
              </form>
            </section>
            <section className="dashboard-panel">
              <h2>Hubungkan orang tua dan siswa</h2>
              <form onSubmit={linkGuardian}>
                <label>Orang tua</label><select required value={guardianLink.guardianUserId} onChange={e=>setGuardianLink({...guardianLink,guardianUserId:e.target.value})}><option value="">Pilih orang tua</option>{staff.filter(x=>x.role==="guardian").map(x=><option key={x.id} value={x.id}>{x.display_name}</option>)}</select>
                <label>Siswa</label><select required value={guardianLink.studentUserId} onChange={e=>setGuardianLink({...guardianLink,studentUserId:e.target.value})}><option value="">Pilih siswa</option>{students.map(x=><option key={x.id} value={x.id}>{x.display_name} · {x.student_code}</option>)}</select>
                <label>Hubungan</label><select value={guardianLink.relationship} onChange={e=>setGuardianLink({...guardianLink,relationship:e.target.value})}><option>Orang tua</option><option>Ayah</option><option>Ibu</option><option>Wali</option></select>
                <button className="submit-button">Hubungkan akun</button>
              </form>
            </section>
          </div>
        )}

        {(profile.role === "super_admin" || profile.role === "admin") && <TrialReviewerAdmin />}

        {(profile.role === "super_admin" || profile.role === "admin") && (
          <section className="dashboard-panel">
            <h2>Tambah kompetensi akademik</h2>
            <form onSubmit={createCompetency}>
              <div className="form-grid">
                <div><label>Kode kompetensi</label><input required value={competencyForm.code} onChange={e=>setCompetencyForm({...competencyForm,code:e.target.value})} placeholder="MAT-G04-NUM-01"/></div>
                <div><label>Nama kompetensi</label><input required value={competencyForm.name} onChange={e=>setCompetencyForm({...competencyForm,name:e.target.value})}/></div>
                <div><label>Mata pelajaran</label><select required value={competencyForm.subjectId} onChange={e=>setCompetencyForm({...competencyForm,subjectId:e.target.value})}><option value="">Pilih mata pelajaran</option>{catalog.subjects.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
                <div><label>Jenjang / kelas</label><select value={competencyForm.academicLevelId} onChange={e=>setCompetencyForm({...competencyForm,academicLevelId:e.target.value})}><option value="">Semua jenjang / umum</option>{catalog.academicLevels.map(x=><option key={x.id} value={x.id}>{x.education_level} Kelas {x.grade}</option>)}</select></div>
                <div className="form-wide"><label>Deskripsi (opsional)</label><input value={competencyForm.description} onChange={e=>setCompetencyForm({...competencyForm,description:e.target.value})}/></div>
              </div>
              <button className="submit-button">Simpan kompetensi</button>
            </form>
          </section>
        )}

        {(profile.role === "super_admin" || profile.role === "admin" || profile.role === "academic") && (
          <section className="dashboard-panel package-panel">
            <h2>Produksi audio pembelajaran · Voice Studio</h2>
            <p className="login-description">CADAS mengirim naskah/SRT dari server, menyimpan WAV ke Blob, dan mencatat versi serta checksum. Gunakan voice Charon. Periksa audio sebelum menyetujui aset.</p>
            <form onSubmit={generateMedia}>
              <div className="form-grid">
                <div><label>Kode materi / lesson</label><input required value={mediaForm.lessonCode} onChange={e=>setMediaForm({...mediaForm,lessonCode:e.target.value})}/></div>
                <div><label>Kode video</label><input required value={mediaForm.videoCode} onChange={e=>setMediaForm({...mediaForm,videoCode:e.target.value})}/></div>
                <div><label>Jenis produksi</label><select value={mediaForm.jobType} onChange={e=>setMediaForm({...mediaForm,jobType:e.target.value})}><option value="voiceover">Voiceover dari SRT (timeline)</option><option value="tts">Narasi dari teks</option></select></div>
                <div><label>Voice</label><select value={mediaForm.voice} onChange={e=>setMediaForm({...mediaForm,voice:e.target.value})}><option value="Charon">Charon · default CADAS</option><option value="Kore">Kore</option><option value="Aoede">Aoede</option><option value="Orus">Orus</option></select></div>
                <div><label>Model</label><select value={mediaForm.model} onChange={e=>setMediaForm({...mediaForm,model:e.target.value})}><option value="gemini-3.8-flash-lite-tts">Gemini 3.8 Flash-Lite TTS</option><option value="gemini-3.8-flash-tts">Gemini 3.8 Flash TTS</option></select></div>
                <div><label>Nomor project Google (opsional)</label><input type="number" min="1" max="152" value={mediaForm.credentialSlot} onChange={e=>setMediaForm({...mediaForm,credentialSlot:e.target.value})} placeholder="Default terkonfigurasi"/></div>
              </div>
              <label>{mediaForm.jobType==="voiceover" ? "Isi SRT lengkap" : "Naskah narasi"}</label>
              <textarea required rows={10} maxLength={30000} value={mediaForm.sourceText} onChange={e=>setMediaForm({...mediaForm,sourceText:e.target.value})} placeholder={mediaForm.jobType==="voiceover" ? "1\\n00:00:00,000 --> 00:00:10,000\\nNarasi..." : "Tempel naskah narasi yang sudah disetujui..."}/>
              <button className="submit-button" disabled={busyId==="media-generation" || !mediaForm.sourceText.trim()}>{busyId==="media-generation" ? "Memproduksi audio…" : "Generate audio ke CADAS"}</button>
            </form>
            <div className="package-review-list">
              <h3>Riwayat produksi dan persetujuan</h3>
              {mediaJobs.length ? mediaJobs.map(job=><article className="data-row" key={job.id}>
                <div><strong>{job.lesson_code} · {job.video_code} · {job.job_type}</strong><small>{job.status} · {job.voice ?? "—"} · {job.model ?? "—"} · {new Date(job.created_at).toLocaleString("id-ID")}</small>
                  {job.asset_url && <a href={job.asset_url} target="_blank" rel="noreferrer">Dengarkan / buka WAV</a>}
                  {job.asset_sha256 && <small>SHA-256: {job.asset_sha256}</small>}
                </div>
                {job.status==="generated" && <div className="row-actions"><button className="small-button" disabled={busyId===job.id} onClick={()=>decideMedia(job.id,"approved")}>Setujui</button><button className="small-button secondary" disabled={busyId===job.id} onClick={()=>decideMedia(job.id,"rejected")}>Tolak</button></div>}
              </article>) : <p className="empty-state">Belum ada hasil produksi Voice Studio.</p>}
            </div>
          </section>
        )}

        {(profile.role === "super_admin" || profile.role === "admin") && (
          <section className="dashboard-panel package-panel">
            <h2>Unggah paket materi HTML5</h2>
            <form onSubmit={createPackage}>
              <div className="form-grid">
                <div><label>Kode paket</label><input required value={packageForm.packageCode} onChange={e=>setPackageForm({...packageForm,packageCode:e.target.value})} placeholder="CADAS-MATH-G04-S1-C01"/></div>
                <div><label>Judul paket</label><input required value={packageForm.title} onChange={e=>setPackageForm({...packageForm,title:e.target.value})} placeholder="Misi Kurir Angka"/></div>
                <div><label>Versi</label><input required value={packageForm.version} onChange={e=>setPackageForm({...packageForm,version:e.target.value})}/></div>
                <div><label>Jenis paket</label><select value={packageForm.packageType} onChange={e=>setPackageForm({...packageForm,packageType:e.target.value})}><option value="core_learning">Core Learning</option><option value="game_practice">Game Practice</option><option value="teacher_test">Teacher Test</option><option value="mastery">Mastery</option><option value="reinforcement_bridge">Reinforcement / Bridge</option></select></div>
                <div><label>Mata pelajaran</label><select required value={packageForm.subjectId} onChange={e=>setPackageForm({...packageForm,subjectId:e.target.value,competencyIds:[]})}><option value="">Pilih mata pelajaran</option>{catalog.subjects.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
                <div><label>Jenjang / kelas</label><select required value={packageForm.academicLevelId} onChange={e=>setPackageForm({...packageForm,academicLevelId:e.target.value,competencyIds:[]})}><option value="">Pilih jenjang</option>{catalog.academicLevels.map(x=><option key={x.id} value={x.id}>{x.education_level} Kelas {x.grade}</option>)}</select></div>
              </div>
              <label>Kompetensi yang dicakup paket</label>
              <select multiple value={packageForm.competencyIds} onChange={e=>setPackageForm({...packageForm,competencyIds:Array.from(e.target.selectedOptions).map(o=>o.value)})}>
                {competencies.filter(x=>x.subject_id===packageForm.subjectId && (!x.academic_level_id || x.academic_level_id===packageForm.academicLevelId)).map(x=><option key={x.id} value={x.id}>{x.code} · {x.name}</option>)}
              </select>
              <p className="login-footnote">Pilih satu atau lebih kompetensi. Bukti belajar dari paket ini akan dikaitkan dengan kompetensi tersebut.</p>
                            <label>File HTML</label><input type="file" accept=".html,text/html" onChange={e=>setPackageFile(e.target.files?.[0] ?? null)} required/>
              <button className="submit-button">Unggah dan ajukan persetujuan</button>
              <p className="login-footnote">File disimpan sebagai versi immutable. Ukuran maksimum 4 MB. Storage membutuhkan BLOB_READ_WRITE_TOKEN.</p>
            </form>
            <div className="package-review-list">
              <h3>Daftar paket dan status</h3>
              {packageVersions.map(item => <article className="data-row" key={item.package_version_id}>
                <div><strong>{item.title}</strong><small>v{item.version} · {item.package_type} · {item.publication_status}</small></div>
                {profile.role === "super_admin" && item.publication_status === "review" && <button className="small-button" disabled={busyId===item.package_version_id} onClick={() => approvePackage(item.package_version_id)}>Setujui & publikasikan</button>}
              </article>)}
            </div>
          </section>
        )}

        {(profile.role === "super_admin" || profile.role === "admin" || profile.role === "teacher") && (
          <section className="dashboard-panel assignment-panel">
            <h2>Terbitkan tugas untuk kelas</h2>
            <form onSubmit={createAssignment}>
              <div className="form-grid">
                <div><label>Kelas</label><select required value={assignmentForm.classId} onChange={e=>setAssignmentForm({...assignmentForm,classId:e.target.value})}><option value="">Pilih kelas</option>{classes.map(x=><option key={x.id} value={x.id}>{x.name} ({x.code})</option>)}</select></div>
                <div><label>Paket published</label><select required value={assignmentForm.packageVersionId} onChange={e=>setAssignmentForm({...assignmentForm,packageVersionId:e.target.value})}><option value="">Pilih paket</option>{packageVersions.filter(x=>x.publication_status==="published").map(x=><option key={x.package_version_id} value={x.package_version_id}>{x.title} · v{x.version} · {x.package_type}</option>)}</select></div>
                <div className="form-wide"><label>Nama tugas</label><input required value={assignmentForm.title} onChange={e=>setAssignmentForm({...assignmentForm,title:e.target.value})} placeholder="Latihan Bab 1"/></div>
              </div>
              <button className="submit-button">Terbitkan tugas</button>
            </form>
          </section>
        )}

        <div className="dashboard-grid">
          <section className="dashboard-panel">
            <div className="panel-heading"><h2>Jadwal pembelajaran</h2><span>{schedules.length}</span></div>
            {schedules.length ? schedules.map(item=><article className="data-row" key={item.id}><div><strong>{item.class_name} · {item.subject_name}</strong><small>{new Date(item.starts_at).toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"})} – {new Date(item.ends_at).toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"})} · {item.delivery_mode==="online"?"Online":"Tatap muka"}{item.location ? " · "+item.location : ""}</small></div></article>) : <p className="empty-state">Belum ada jadwal yang diterbitkan.</p>}
          </section>
          {profile.role !== "guardian" && <section className="dashboard-panel">
            <div className="panel-heading"><h2>Kelas</h2><span>{classes.length}</span></div>
            {classes.length ? classes.map(item => <article className="data-row" key={item.id}><div><strong>{item.name}</strong><small>{item.code} · {item.subject_name ?? "Mata pelajaran"}</small></div></article>) : <p className="empty-state">Belum ada kelas yang terhubung dengan akun ini.</p>}
          </section>}
          <section className="dashboard-panel">
            <div className="panel-heading"><h2>{profile.role === "student" ? "Tugas belajar" : profile.role === "guardian" ? "Tugas anak" : "Tugas kelas"}</h2><span>{assignments.length}</span></div>
            {assignments.length ? assignments.map((item,i) => <article className="data-row" key={item.id+"-"+(item.student_name ?? i)}><div><strong>{item.title}</strong><small>{item.student_name ? item.student_name+" · " : ""}{item.package_title ?? "Paket belajar"} · {item.session_status ?? item.status}{item.answer_count ? " · "+item.answer_count+" jawaban" : ""}</small></div>{profile.role === "student" && <button className="small-button" disabled={busyId === item.id} onClick={() => startAssignment(item.id)}>{busyId === item.id ? "Memuat…" : "Mulai / lanjutkan"}</button>}</article>) : <p className="empty-state">Belum ada tugas yang tersedia.</p>}
          </section>
          {profile.role === "teacher" && <section className="dashboard-panel">
            <div className="panel-heading"><h2>Jawaban menunggu review</h2><span>{pending.length}</span></div>
            {pending.length ? pending.map(x=><article className="data-row review-row" key={x.submission_id}><div><strong>{x.student_name} · {x.student_code}</strong><small>{x.assignment_title} · {x.question_id} · Nilai otomatis: {x.assessment_score===null?"perlu review":String(x.assessment_score)+" / "+String(x.max_score??"—")}{x.evaluator_type ? " · "+x.evaluator_type : ""}{x.previous_review_decision?" · review sebelumnya: "+x.previous_review_decision:""}</small>{x.assessment_evidence?.feedback && <details className="essay-evidence"><summary>Bukti dan feedback evaluator</summary><p>{x.assessment_evidence.feedback}</p>{x.assessment_evidence.reviewReason && <p>Alasan review: {x.assessment_evidence.reviewReason}</p>}{x.assessment_evidence.dimensions?.map(d=><p key={d.id}><strong>{d.id}</strong>: {d.scorePercent}% · {d.awardedScore} poin{d.evidence.map(e=>" · "+e.blockId+": “"+e.quote+"”").join("")}</p>)}{x.assessment_evidence.deterministicChecks?.map(check=><p key={"math-"+check.blockId}>Pemeriksaan aritmetika {check.blockId}: {check.status}{check.value?" · "+check.value:""}{check.reason?" · "+check.reason:""}</p>)}</details>}</div><div className="row-actions"><button className="small-button" disabled={busyId===x.submission_id} onClick={()=>reviewSubmission(x.submission_id,"confirmed")}>Konfirmasi</button><input className="review-score-input" aria-label={"Nilai koreksi 0 sampai 100 untuk "+x.question_id} type="number" min="0" max="100" step="0.1" placeholder="Nilai 0–100" value={reviewScores[x.submission_id]??""} onChange={e=>setReviewScores(current=>({...current,[x.submission_id]:e.target.value}))}/><button className="small-button" disabled={busyId===x.submission_id||reviewScores[x.submission_id]===undefined||reviewScores[x.submission_id]===""||!Number.isFinite(Number(reviewScores[x.submission_id]))||Number(reviewScores[x.submission_id])<0||Number(reviewScores[x.submission_id])>100} onClick={()=>reviewSubmission(x.submission_id,"corrected",Number(reviewScores[x.submission_id]))}>Simpan koreksi</button><button className="small-button secondary" disabled={busyId===x.submission_id} onClick={()=>reviewSubmission(x.submission_id,"needs_follow_up")}>Tindak lanjut</button></div></article>) : <p className="empty-state">Tidak ada jawaban yang menunggu review.</p>}
          </section>}
          <section className="dashboard-panel">
            <div className="panel-heading"><h2>{profile.role === "student" ? "Perkembangan kompetensi" : "Ringkasan progres kompetensi"}</h2><span>{progress.length}</span></div>
            {progress.length ? progress.map((x,i)=><article className="data-row" key={x.student_user_id+"-"+x.competency_id+"-"+i}><div><strong>{profile.role==="student" ? x.competency_name : x.student_name+" · "+x.competency_name}</strong><small>{x.subject_name} · {x.status.replaceAll("_"," ")} · {x.evidence_count} bukti</small></div>{profile.role==="teacher" && x.status==="ready_for_review" && <div className="row-actions"><button className="small-button" disabled={busyId===x.student_user_id+x.competency_id} onClick={()=>decideMastery(x.student_user_id,x.competency_id,"teacher_confirmed")}>Konfirmasi mastery</button><button className="small-button secondary" disabled={busyId===x.student_user_id+x.competency_id} onClick={()=>decideMastery(x.student_user_id,x.competency_id,"developing")}>Perlu penguatan</button></div>}</article>) : <p className="empty-state">Belum ada kompetensi yang masuk tahap review guru.</p>}
          </section>
          <section className="dashboard-panel intelligence-panel">
            <div className="panel-heading"><h2>Learning Intelligence · 6 dimensi</h2><span>{learningReports.reduce((n,r)=>n+r.competencies.length,0)}</span></div>
            <p className="login-description">Analisis berbasis evidence yang tercatat. Dimensi tanpa telemetry atau pengulangan yang memadai ditandai belum cukup bukti—bukan diasumsikan sudah dikuasai.</p>
            {learningReports.some(r=>r.competencies.length>0) ? learningReports.map(report=>report.competencies.length>0 && <div className="intelligence-student" key={report.studentUserId}>
              <h3>{report.studentName} <small>{report.studentCode}</small></h3>
              {report.competencies.map(comp=><div className="intelligence-competency" key={comp.competencyId}>
                <strong>{comp.subjectName} · {comp.competencyName}</strong>
                <div className="intelligence-grid">
                  {comp.dimensions.map(d=><article className="intelligence-dimension" key={d.key}>
                    <span>{d.label}</span>
                    <b>{d.value===null ? "Belum cukup bukti" : d.unit==="percent" ? String(d.value)+"%" : d.unit==="milliseconds" ? String(d.value)+" ms" : d.unit==="delayed_correct" ? String(d.value)+" recall benar" : String(d.value)+" catatan"}</b>
                    <small>{d.interpretation}</small>
                  </article>)}
                </div>
              </div>)}
            </div>) : <p className="empty-state">Belum ada evidence belajar yang cukup untuk membentuk laporan enam dimensi.</p>}
          </section>
          {profile.role === "guardian" && <section className="dashboard-panel">
            <div className="panel-heading"><h2>Anak yang terhubung</h2><span>{children.length}</span></div>
            {children.length ? children.map(x=><article className="data-row" key={x.id}><div><strong>{x.display_name}</strong><small>{x.student_code} · {x.relationship} · {x.class_name ?? "Belum masuk kelas"}</small></div></article>) : <p className="empty-state">Belum ada hubungan orang tua–siswa yang terdaftar.</p>}
          </section>}
          {(profile.role === "super_admin" || profile.role === "admin") && <section className="dashboard-panel">
            <div className="panel-heading"><h2>Akun staf</h2><span>{staff.length}</span></div>
            {staff.map(x=><article className="data-row" key={x.id}><div><strong>{x.display_name}</strong><small>{x.role} · {x.email}</small></div></article>)}
          </section>}
        </div>
      </section>
      <footer>CADAS · Belajar terarah. Progres tercatat. Guru tetap mendampingi.</footer>
    </main>
  );
}

export default function App() {
  const { data: session, isPending } = authClient.useSession();
  const [mode, setMode] = useState<LoginMode>("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (session) {
      api<{ user: Profile }>("/api/me").then(data => {
        if (active) setProfile(data.user);
      }).catch(() => {
        if (active) setError("Akun autentikasi belum terhubung ke profil CADAS. Hubungi administrator.");
      });
    } else {
      setProfile(null);
    }
    return () => { active = false; };
  }, [session]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = mode === "student"
        ? await authClient.signIn.username({ username: identifier.trim().toLowerCase(), password })
        : await authClient.signIn.email({ email: identifier.trim().toLowerCase(), password });
      if (result.error) setError("Login belum berhasil. Periksa kembali identitas dan password.");
    } catch {
      setError("Layanan login belum siap atau tidak dapat dihubungi.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await authClient.signOut();
    setProfile(null);
  }

  if (isPending) return <main className="loading-screen">Menyiapkan ruang CADAS…</main>;
  if (session && profile?.must_change_password) {
    return <main className="app-shell"><header className="topbar"><a className="brand" href="/"><span className="brand-mark">C</span><span>CADAS</span></a></header><div className="onboarding-wrap"><ChangePassword onComplete={() => api<{ user: Profile }>("/api/me").then(v => setProfile(v.user)).catch(() => setError("Profil belum dapat dimuat ulang."))} /></div></main>;
  }
  if (session && profile) return <Dashboard profile={profile} onSignOut={signOut} />;
  if (session && !profile) return <main className="loading-screen">{error || "Memuat profil akun…"}</main>;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="CADAS beranda"><span className="brand-mark">C</span><span>CADAS</span></a>
        <span className="topbar-note">Learning Platform</span>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">CARA CERDAS</p>
          <h1>Belajar menjadi<br /><em>lebih cerdas.</em></h1>
          <p className="intro">Satu ruang belajar untuk materi, latihan interaktif, dan perkembangan kompetensi siswa.</p>
          <div className="trust-note"><span className="trust-icon">✦</span><span>Belajar terarah. Progres tercatat. Guru tetap mendampingi.</span></div>
        </div>
        <section className="login-card" aria-labelledby="login-title">
          <p className="login-kicker">SELAMAT DATANG</p>
          <h2 id="login-title">Masuk ke CADAS</h2>
          <p className="login-description">Gunakan akun yang telah dibuat oleh pengelola CADAS.</p>
          <div className="login-tabs" role="tablist" aria-label="Jenis akun">
            <button type="button" role="tab" aria-selected={mode === "student"} className={mode === "student" ? "active" : ""} onClick={() => { setMode("student"); setIdentifier(""); setError(""); }}>Siswa</button>
            <button type="button" role="tab" aria-selected={mode === "adult"} className={mode === "adult" ? "active" : ""} onClick={() => { setMode("adult"); setIdentifier(""); setError(""); }}>Guru / Admin / Orang Tua</button>
          </div>
          <form onSubmit={handleLogin}>
            <label htmlFor="identifier">{mode === "student" ? "Username atau kode siswa" : "Alamat email"}</label>
            <input id="identifier" autoComplete={mode === "student" ? "username" : "email"} inputMode={mode === "student" ? "text" : "email"} type={mode === "student" ? "text" : "email"} placeholder={mode === "student" ? "Contoh: CAD-G04-00125" : "nama@domain.com"} value={identifier} onChange={e => setIdentifier(e.target.value)} required />
            <label htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={e => setPassword(e.target.value)} required />
            {error && <p className="form-message error" role="alert">{error}</p>}
            <button className="submit-button" type="submit" disabled={busy || !identifier.trim() || !password}>{busy ? "Memeriksa akun…" : "Masuk"}</button>
          </form>
          <p className="login-footnote">{mode === "student" ? "Siswa tidak memerlukan alamat email untuk login." : "Gunakan email aktif yang terdaftar pada akun CADAS."}</p>
        </section>
      </section>
      <footer>CADAS · Platform pembelajaran hybrid</footer>
    </main>
  );
}
