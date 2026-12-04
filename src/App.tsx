import { useState } from "react";
import type { FormEvent } from "react";
import { authClient } from "./lib/auth-client";

type LoginMode = "student" | "adult";

export default function App() {
  const [mode, setMode] = useState<LoginMode>("student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result =
        mode === "student"
          ? await authClient.signIn.username({
              username: identifier.trim(),
              password,
            })
          : await authClient.signIn.email({
              email: identifier.trim(),
              password,
            });

      if (result.error) {
        setError("Login belum berhasil. Periksa kembali identitas dan password Anda.");
      } else {
        setMessage("Autentikasi berhasil. Area dashboard akan tersedia pada tahap implementasi berikutnya.");
      }
    } catch {
      setError("Layanan login belum siap atau tidak dapat dihubungi. Silakan coba kembali.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="CADAS beranda">
          <span className="brand-mark">C</span>
          <span>CADAS</span>
        </a>
        <span className="topbar-note">Learning Platform</span>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">CARA CERDAS</p>
          <h1>Belajar menjadi<br /><em>lebih cerdas.</em></h1>
          <p className="intro">Satu ruang belajar untuk materi, latihan interaktif, dan perkembangan kompetensi siswa.</p>
          <div className="trust-note">
            <span className="trust-icon">✦</span>
            <span>Belajar terarah. Progres tercatat. Guru tetap mendampingi.</span>
          </div>
        </div>

        <section className="login-card" aria-labelledby="login-title">
          <p className="login-kicker">SELAMAT DATANG</p>
          <h2 id="login-title">Masuk ke CADAS</h2>
          <p className="login-description">Gunakan akun yang telah dibuat oleh pengelola CADAS.</p>

          <div className="login-tabs" role="tablist" aria-label="Jenis akun">
            <button type="button" role="tab" aria-selected={mode === "student"} className={mode === "student" ? "active" : ""} onClick={() => { setMode("student"); setIdentifier(""); setError(""); setMessage(""); }}>
              Siswa
            </button>
            <button type="button" role="tab" aria-selected={mode === "adult"} className={mode === "adult" ? "active" : ""} onClick={() => { setMode("adult"); setIdentifier(""); setError(""); setMessage(""); }}>
              Guru / Admin / Orang Tua
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <label htmlFor="identifier">{mode === "student" ? "Username atau kode siswa" : "Alamat email"}</label>
            <input
              id="identifier"
              autoComplete={mode === "student" ? "username" : "email"}
              inputMode={mode === "student" ? "text" : "email"}
              type={mode === "student" ? "text" : "email"}
              placeholder={mode === "student" ? "Contoh: CAD-G04-00125" : "nama@domain.com"}
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              required
            />
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error && <p className="form-message error" role="alert">{error}</p>}
            {message && <p className="form-message success" role="status">{message}</p>}
            <button className="submit-button" type="submit" disabled={busy || !identifier.trim() || !password}>
              {busy ? "Memeriksa akun…" : "Masuk"}
            </button>
          </form>
          <p className="login-footnote">
            {mode === "student"
              ? "Siswa tidak memerlukan alamat email untuk login."
              : "Gunakan email aktif yang terdaftar pada akun CADAS."}
          </p>
        </section>
      </section>
      <footer>CADAS · Platform pembelajaran hybrid</footer>
    </main>
  );
}
