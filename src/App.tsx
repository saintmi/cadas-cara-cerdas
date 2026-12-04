import { useEffect, useState } from "react";

type Health = { status: "ok" | "error"; database: "connected" | "unavailable" };

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then(async (response) => {
        if (!response.ok) throw new Error("Health check failed");
        return response.json() as Promise<Health>;
      })
      .then(setHealth)
      .catch(() => setHealth({ status: "error", database: "unavailable" }));
  }, []);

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
        <p className="eyebrow">CARA CERDAS</p>
        <h1>Belajar menjadi<br /><em>lebih cerdas.</em></h1>
        <p className="intro">Satu ruang belajar untuk materi, latihan interaktif, dan perkembangan kompetensi siswa.</p>
        <div className="status-card" role="status">
          <span className={health?.status === "ok" ? "status-dot good" : "status-dot"} />
          <div>
            <strong>{health ? (health.status === "ok" ? "Layanan aplikasi aktif" : "Layanan sedang disiapkan") : "Memeriksa layanan…"}</strong>
            <small>{health?.database === "connected" ? "Koneksi database tersedia" : health?.database === "unavailable" ? "Koneksi database belum tersedia" : "Memeriksa koneksi database"}</small>
          </div>
        </div>
      </section>
      <footer>CADAS · Platform pembelajaran hybrid</footer>
    </main>
  );
}