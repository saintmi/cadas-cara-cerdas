import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "./lib/auth-client";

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
type Assignment = { id: string; title: string; status: string; package_title?: string; package_type?: string };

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
      const result = await authClient.changePassword({
        currentPassword: current,
        newPassword: next,
        revokeOtherSessions: true,
      });
      if (result.error) throw new Error("Password belum dapat diganti. Periksa password saat ini.");
      onComplete();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengganti password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="login-card onboarding-card">
      <p className="login-kicker">LANGKAH PERTAMA</p>
      <h2>Ganti password awal</h2>
      <p className="login-description">Demi keamanan, ganti password sementara yang diberikan guru sebelum mulai belajar.</p>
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

function Dashboard({ profile, onSignOut }: { profile: Profile; onSignOut: () => void }) {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      api<{ classes: ClassItem[] }>("/api/classes"),
      api<{ assignments: Assignment[] }>("/api/assignments"),
    ]).then(([c, a]) => {
      if (!active) return;
      setClasses(c.classes);
      setAssignments(a.assignments);
    }).catch(() => {
      if (active) setNotice("Data belum dapat dimuat. Periksa koneksi dan hak akses akun.");
    });
    return () => { active = false; };
  }, []);

  async function startAssignment(id: string) {
    setBusyId(id);
    setNotice("");
    try {
      const result = await api<{ session: { id: string }; resumed: boolean }>("/api/learning/sessions", {
        method: "POST",
        body: JSON.stringify({ assignmentId: id }),
      });
      setNotice(result.resumed ? "Sesi belajar sebelumnya berhasil dipulihkan." : "Sesi belajar berhasil dimulai.") ;
    } catch {
      setNotice("Tugas belum tersedia atau sesi tidak dapat dimulai.");
    } finally {
      setBusyId("");
    }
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
           profile.role === "teacher" ? "Kelola kelas, tugas, dan tinjau pekerjaan siswa." :
           "Kelola pengguna, kelas, materi, dan kegiatan belajar."}
        </p>
        {notice && <p className="form-message success">{notice}</p>}
        <div className="dashboard-grid">
          <section className="dashboard-panel">
            <div className="panel-heading"><h2>Kelas</h2><span>{classes.length}</span></div>
            {classes.length ? classes.map(item => (
              <article className="data-row" key={item.id}>
                <div><strong>{item.name}</strong><small>{item.code} · {item.subject_name ?? "Mata pelajaran"}</small></div>
              </article>
            )) : <p className="empty-state">Belum ada kelas yang terhubung dengan akun ini.</p>}
          </section>
          <section className="dashboard-panel">
            <div className="panel-heading"><h2>{profile.role === "student" ? "Tugas belajar" : "Tugas kelas"}</h2><span>{assignments.length}</span></div>
            {assignments.length ? assignments.map(item => (
              <article className="data-row" key={item.id}>
                <div><strong>{item.title}</strong><small>{item.package_title ?? "Paket belajar"} · {item.status}</small></div>
                {profile.role === "student" && <button className="small-button" disabled={busyId === item.id} onClick={() => startAssignment(item.id)}>{busyId === item.id ? "Memuat…" : "Mulai"}</button>}
              </article>
            )) : <p className="empty-state">Belum ada tugas yang tersedia.</p>}
          </section>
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
        ? await authClient.signIn.username({ username: identifier.trim(), password })
        : await authClient.signIn.email({ email: identifier.trim(), password });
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
