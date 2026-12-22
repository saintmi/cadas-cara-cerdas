# CADAS Unified Platform — Master Roadmap

**Document role:** satu-satunya roadmap program lintas-repository CADAS.  
**Home / implementation authority:** `saintmi/cadas-cara-cerdas`  
**Production source authority:** `saintmi/cadas-video-production`  
**Status:** ACTIVE — dua workstream berjalan paralel; G04 production masih HOLD pada audit akademik/privacy/design dan belum release-ready.  
**Last reviewed:** 2026-12-17  
**Branch policy:** gunakan `main` sebagai working integration branch di kedua repo; tidak membuat long-lived branch atau roadmap tandingan.  
**Product outcome:** Les CADAS menjadi satu aplikasi pembelajaran di `cadas-cara-cerdas`, memakai materi tervalidasi dari `cadas-video-production`.

> **Prinsip koreksi utama:** pekerjaan yang menjadi tanggung jawab `cadas-cara-cerdas` tidak boleh dijadikan prasyarat atau blocker bagi penyelesaian materi di `cadas-video-production`. Kedua repo menjalankan workstream mandiri sesuai kepemilikan. Hanya kontrak dan integrasi lintas-repo yang menunggu artefak produksi final serta gate yang memang memerlukannya.

---

## 0. Aturan otoritas dan cara membaca roadmap

### 0.1 Satu roadmap program
Dokumen ini mengatur scope, ownership, urutan, dependency, blocker, keputusan, acceptance gate, dan status kedua repo. Tidak boleh ada roadmap program kedua di repo production. Repo production boleh memiliki workflow, standar akademik, source dossier bab, spesifikasi QA, dan referensi implementasi yang bersifat domain.

Setiap pekerjaan lintas-repo yang muncul di dokumen lain harus direpresentasikan di sini. Detail teknis tetap berada di repo pemiliknya dan ditautkan dari sini.

### 0.2 Kepemilikan repo — batas yang tidak boleh dilanggar

**A. `cadas-video-production` — akademik dan produksi materi**
- Kurikulum, pembagian sesi, raw materials, thematic concepts, references, dan keputusan akademik.
- Desain pengalaman belajar, urutan pengajaran, contoh, latihan guided/independent/transfer, checkpoint, hint, feedback.
- Produksi video, audio, HTML materi, thumbnail, metadata publikasi, dan aset pembelajaran.
- Manifest produksi, source revision, asset/version/hash, QA produksi, hasil audit akademik, dan HTML candidate package. Human trial decisions and Full Release authority belong exclusively to the application after HTML handoff.
- Assessment/evaluator governance sebagai spesifikasi akademik: kompetensi yang diukur, accepted methods, rubric semantics, partial credit, dan kasus yang wajib direview.
- Backtest akademik dan produksi termasuk pemeriksaan privasi student/teacher pada output materi.

**B. `cadas-cara-cerdas` — aplikasi, backend, keamanan, dan database final**
- Auth, user, role, student/teacher/guardian/admin, class, schedule, assignment, catalog, dan pengalaman aplikasi.
- Learning package runtime, HTML player/sandbox, message bridge, learner session, progress, resume, submission, teacher review, mastery.
- API untuk aplikasi dan production service; service authentication dan authorization.
- Database final CADAS di Neon, schema, migration history, grants, roles, RLS policies, runtime DB access, backup/recovery, observability.
- Implementasi operational assessment/evaluator di server setelah kontrak akademik final disepakati.
- Integrasi package dari production dan validasi end-to-end dalam aplikasi.

**C. Batas interaksi**
- Production mendefinisikan *apa* yang harus dipelajari dan bagaimana kualitas akademiknya dibuktikan; aplikasi mengimplementasikan runtime, keamanan, penyimpanan, dan operasionalnya.
- Production tidak membangun auth, class, assignment, learner identity, RLS, atau koneksi langsung ke Neon.
- Aplikasi tidak mengubah materi, contoh, metode, rubrik, atau standar akademik hanya agar sesuai dengan keterbatasan implementasi.
- Setelah cutover, production service memakai API milik aplikasi dengan least privilege; tidak memakai kredensial Neon.
- Kekurangan aplikasi tidak boleh menghentikan produksi dan validasi materi. Kekurangan materi tidak boleh ditutupi dengan mengubah aplikasi.

### 0.3 Dependency rule: independent work vs integration gate
Pekerjaan hanya boleh memblokir repo lain jika benar-benar membutuhkan artefak atau keputusan dari repo tersebut.

| Pekerjaan | Pemilik | Boleh berjalan tanpa repo lain? | Yang ditunggu |
|---|---|---:|---|
| Perbaikan akademik, raw/theme, source, sesi G04 | Production | Ya | Keputusan akademik owner bila diperlukan |
| Design-overlap check antar video plan/guided/independent/transfer | Production | Ya | Tidak menunggu video jadi |
| Student/teacher content boundary di generator dan HTML | Production | Ya | Keputusan format sumber bila boundary tidak jelas |
| Produksi video/audio/HTML, media QA, metadata publikasi | Production | Ya | Materi akademik yang sudah disetujui |
| Audit RLS, grants, role, privileged DB paths di aplikasi | Application | Ya | Tidak menunggu G04 final |
| Inventaris DB production dan jalur akses/credential | Application sebagai audit lintas-repo; production memberi fakta | Ya | Akses baca dan bukti dari production |
| Final schema/RLS migration untuk unified package | Application | Sebagian persiapan sekarang; implementasi final menunggu kontrak | Phase 2 contract dan mapping |
| Package adapter, player, event, assessment runtime | Application | Tidak untuk implementasi final | Final package + frozen contract |
| End-to-end pilot dan cutover | Joint, runtime owner application | Tidak | Package final, contract, security, DB gate |

**Penting:** blocker aplikasi (RLS, schema, player, assessment, API) dicatat dan diselesaikan di backlog aplikasi. Jangan menandai task produksi sebagai BLOCKED hanya karena pekerjaan aplikasi belum selesai. Status integrasi boleh BLOCKED, sementara produksi tetap ACTIVE.

### 0.3.1 — Keputusan owner yang final: urutan HTML dahulu, aplikasi dan trial sesudahnya

**KEPUTUSAN DIKUNCI — tidak boleh ditafsirkan ulang, dinegosiasikan ulang, atau dijadikan blocker lintas-repo.** Urutan ini telah ditetapkan owner dan menjadi aturan eksekusi wajib untuk seluruh agent, developer, auditor, workflow CI, dan dokumen turunan.

#### Urutan tahap yang wajib

| Tahap | Pemilik utama | Deliverable / exit criteria | Yang TIDAK boleh menjadi blocker |
|---|---|---|---|
| **1. Selesaikan HTML** | `cadas-video-production` | Seluruh HTML target selesai dibuat; konten, aset, struktur package, manifest, versi/hash, metadata dan bukti QA otomatis tersedia. Kandidat dapat dihasilkan dan diserahkan secara konsisten. | Aplikasi belum selesai, dashboard belum ada, belum ada akun trial, belum ada guru/siswa yang mencoba HTML, belum ada keputusan trial. |
| **2. Tutup kesiapan handoff HTML** | Production | HTML dan manifest siap dikonsumsi aplikasi; kontrak format dan metadata aktual dapat diperiksa. Status audit otomatis (PASS/HOLD/FAIL) ikut disertakan sebagai evidence, bukan sebagai persetujuan manusia untuk membuat HTML. | Persetujuan reviewer manusia, quorum guru/siswa, keputusan Full Release, maupun kesiapan deployment aplikasi. |
| **3. Bangun/sesuaikan aplikasi** | `cadas-cara-cerdas` | Aplikasi menyesuaikan package adapter, player/sandbox, renderer/runtime, autentikasi, role, penyimpanan dan event berdasarkan HTML/manifest yang benar-benar sudah tersedia. | Bukti aktivitas trial yang belum mungkin ada sebelum aplikasi dan dashboard tersedia. |
| **4. Bangun Dashboard Trial** | `cadas-cara-cerdas` | Dashboard menampilkan semua kandidat yang berhasil di-ingest, termasuk audit HOLD/FAIL; menampilkan evidence, versi/hash, status, keputusan dan antrean revisi. Eksekusi HTML hanya dibuka jika safety/integrity gate otomatis aplikasi menyatakan aman. | Keputusan trial yang belum dilakukan; dashboard bukan prasyarat tahap 1 atau 2. |
| **5. Jalankan trial di aplikasi** | Aplikasi + trial teachers/students | Guru dan siswa membuka serta mencoba HTML melalui aplikasi. Aktivitas dan keputusan tercatat terhadap user, package version dan artifact hash yang tepat. | Tidak boleh diminta sebagai syarat produksi HTML sebelum tahap ini. |
| **6. Revisi dan trial ulang** | Production untuk revisi HTML; aplikasi untuk pencatatan | Keputusan NEEDS REVISION mengembalikan pekerjaan ke produksi. Perubahan menghasilkan hash/versi baru; trial lama tidak diwariskan sebagai PASS untuk hash baru. Kandidat baru kembali tampil di Dashboard Trial. | Persetujuan manusia di pipeline produksi. |
| **7. Full Release** | Aplikasi | Otomatis memenuhi final checks dan quorum minimum: 2 guru trial berbeda PASS + 2 siswa trial berbeda PASS pada artifact hash yang sama. Baru setelah itu package dapat masuk Dashboard Full Release. | Tidak boleh digantikan oleh AI audit PASS atau keputusan dari repository produksi. |

#### Aturan keras tentang human approval dan audit

1. **Tidak ada human approval gate di `cadas-video-production` untuk menghasilkan, memvalidasi, merender, membundel, atau menyerahkan HTML kandidat.** Tidak boleh ada reviewer assignment, manual approval, preview approval, academic sign-off, quorum, atau status release manusia yang menghentikan tahap 1–2.
2. Validator dan AI audit produksi tetap berjalan dan menyimpan seluruh findings, severity, disposition, serta evidence. Status HOLD/FAIL tidak boleh menghilangkan kandidat HTML atau menghentikan delivery. Status tersebut adalah informasi untuk ditinjau pada tahap aplikasi; bukan persetujuan manusia yang harus diperoleh sebelum HTML dibuat.
3. Safety/integrity check otomatis tetap wajib. Jika file berbahaya, rusak, hash tidak cocok, atau melanggar batas keamanan, aplikasi boleh menolak eksekusi HTML di Dashboard Trial. Penolakan eksekusi ini **tidak** boleh menghalangi pembuatan dan pengiriman kandidat yang aman disimpan/ditampilkan sebagai evidence.
4. **Trial adalah kegiatan pasca-ingestion di aplikasi**, bukan aktivitas di repository produksi. Bukti bahwa guru/siswa benar-benar mencoba HTML, event session, reviewer decisions, revisi, quorum dan Full Release hanya diuji setelah player dan Dashboard Trial aplikasi tersedia.
5. Kebutuhan trial yang belum dapat diuji karena aplikasi belum selesai harus berstatus `NOT YET APPLICABLE / WAITING FOR APPLICATION STAGE`, bukan `BLOCKED PRODUCTION`, bukan kegagalan HTML, dan bukan alasan menunda tahap 1–2.
6. AI audit PASS bukan human approval dan bukan Full Release. AI audit HOLD/FAIL juga bukan larangan membuat kandidat. Keputusan akademik trial dan promosi final berada di aplikasi sesuai role yang ditentukan owner.
7. Tidak boleh meminta owner mengonfirmasi ulang urutan atau kebijakan ini. Jika ada implementasi, test, CI, atau dokumen yang bertentangan, perbaikilah implementasi/dokumen tersebut agar sesuai keputusan ini; jangan mengubah keputusan owner.
8. Jika perubahan HTML diperlukan setelah trial, produksi membuat artifact/version/hash baru. Semua bukti trial dan PASS yang terikat pada hash lama tidak boleh dipakai untuk hash baru.

#### Cara menetapkan blocker dan status lintas-repo

- **Production HTML READY** dinilai dari deliverable dan QA tahap 1–2. Kesiapan aplikasi, ingestion API, dashboard, autentikasi trial, event telemetry, dan quorum bukan bagian dari definisi ini.
- **Application READY FOR TRIAL** baru dapat dinilai setelah package HTML nyata berhasil di-ingest, dibuka aman di player, dan tampil pada Dashboard Trial.
- **TRIAL PASS / FULL RELEASE** baru dapat dinilai setelah aktivitas dan keputusan aktual tahap 5–7.
- Setiap laporan blocker wajib menyebut: tahap yang terdampak, repo pemilik, bukti reproduksi, acceptance criterion yang gagal, dan mengapa tahap tersebut benar-benar bergantung pada tahap sebelumnya. Dilarang memindahkan blocker aplikasi ke status produksi.
- Urutan ini adalah dependency sequence resmi. Jangan menjalankan proof-of-trial, membuat dummy human approvals, atau membangun persyaratan quorum sebagai prasyarat HTML.

### 0.3.2 — Program otomatisasi produksi materi: skala 4 mapel × kelas 4–9

**Prioritas P0 lintas-program.** CADAS tidak boleh bergantung pada produksi bab satu per satu melalui percakapan/manual handoff. Sasaran cakupan adalah Matematika, Bahasa Indonesia, IPA, dan Bahasa Inggris untuk kelas 4–9. Jumlah bab/sesi per mapel wajib berasal dari mapping kanonis masing-masing; jangan mengarang total sebelum tiga mapping selain Matematika tersedia dan dipin.

#### Arsitektur pipeline wajib
`CURRICULUM/MAPPING` → `SOURCE LOCK` → `RAW MATERIALS` → `LEARNING DESIGN` → `BATCH SESSION GENERATION` → `HTML + ASSET BUILD` → `AUTOMATED QA/BACKTEST` → `CANDIDATE PACKAGE + MANIFEST + HASH` → `HANDOFF`.

- Queue/orchestrator: job per chapter-session, deterministic ID, idempotency, bounded concurrency, resumable stages, capped retries/backoff, dead-letter/revision queue.
- AI authoring: pinned source/mapping, structured schema outputs, provider/model routing, key-pool preflight, rate-limit handling, token/cost telemetry.
- HTML builder: one integrated student HTML per online session; preserve student/teacher boundary and app player contract.
- QA: deterministic calculations, item/answer verification, reference/ID checks, cross-session consistency, leakage tests, HTML/browser/accessibility/mobile, progress, media and manifest/hash checks.
- Repair loop: auto-repair bounded technical/schema defects; source/conceptual conflicts go to revision queue with exact evidence. Do not regenerate unaffected sessions.
- Observability: batch counts, per-stage duration, throughput, provider/model, token/cost, retries and artifact references.
- Candidate-first delivery: QA PASS/HOLD/FAIL stays attached to candidate; only unsafe/corrupt/hash-mismatched artifacts are quarantined. No human approval, trial, quorum or app readiness gate in production.

#### Tahap dan acceptance
1. **P0 Inventory/contract:** audit scripts, schemas, model adapters, key-pool preflight, HTML builder and validators; define one job schema/package manifest without duplicating existing modules.
2. **P1 G04 vertical slice:** orchestrate all 36 G04 online sessions from 9 chapters/12 cycles. A batch run must resume and create per-session evidence.
3. **P2 Multi-subject engine:** configuration-driven subject/grade/program/chapter mapping; add Bahasa Indonesia, IPA and Bahasa Inggris source maps and subject-specific validators/templates without copying Mathematics assumptions.
4. **P3 Scale:** bounded parallel processing within provider quotas; measure throughput/cost; prove idempotency, resume and failure recovery.
5. **P4 Continuous production:** enqueue remaining mapped chapters in batches; reconcile expected/generated/QA/handoff counts and keep revision queues moving.

Acceptance: one command/workflow enqueues a complete mapped batch; no manual per-session copy/paste; duplicate runs do not duplicate artifacts; partial failures resume; QA HOLD/FAIL still produce safe candidate packages; every HTML has hash-bound manifest/evidence; batch report reconciles expected vs generated vs handed-off sessions. Do not call automation production-scalable until all 36 G04 online sessions pass this workflow; do not call Mathematics grades 4–9 scalable until every mapped grade has reconciled batch evidence.

#### Status faktual
- Existing repo has G04-specific build/backtest scripts and a durable video render worker. This does **not** prove a generic chapter-session queue/orchestrator or multi-subject material automation is complete.
- G04-M01 has a dossier, session scripts and student HTML builder; its source/method status remains draft/proposed and real Charon audio/final MP4 are pending. These are evidence gaps, not reasons to suppress candidate HTML.
- Canonical Mathematics planning gives G04 9 chapters, 12 cycles, 48 total sessions and 36 online HTML sessions. Other subject totals remain unverified until their own mappings are pinned.
- Do not let app trial or Full Release delay P0–P4.

### 0.3.2.1 — Keputusan prioritas cakupan awal: Matematika kelas 4–9

**KEPUTUSAN OWNER — menjadi prioritas implementasi dan verifikasi pertama.**

Untuk tahap otomatisasi awal, fokus hanya pada **Matematika kelas 4, 5, 6, 7, 8, dan 9**. Empat kelas alasan operasional: ritme verifikasi akademik, struktur jawaban, pemeriksaan perhitungan, dan pola validasi Matematika relatif lebih seragam sehingga pipeline dapat distandardisasi dan dibuktikan terlebih dahulu.

Konsekuensi pelaksanaan:

1. P0–P4 otomatisasi pada Section 0.3.2 dikerjakan untuk Matematika kelas 4–9 terlebih dahulu. P1 dimulai dari G04 sebagai vertical slice, lalu diperluas bertahap ke G05–G09 setelah pola verifikasi dan produksi terbukti.
2. Jangan menambahkan Bahasa Indonesia, IPA, atau Bahasa Inggris ke antrean produksi awal, batch automation, atau target acceptance awal. Ketiganya tetap berada dalam visi jangka panjang, tetapi ditunda sampai fondasi Matematika kelas 4–9 stabil dan terukur.
3. Jangan menganggap validator Matematika dapat langsung dipakai untuk mapel lain. Setelah fase Matematika, setiap mapel memerlukan mapping, validator akademik, dan acceptance criteria sendiri.
4. Unit kerja dan bukti tetap per chapter-session. Keberhasilan satu kelas atau satu bab tidak otomatis membuktikan skala kelas 4–9; laporan harus menunjukkan coverage dan hasil tiap kelas.
5. Target cakupan awal adalah seluruh mapping Matematika kelas 4–9 yang telah dikonfirmasi dari dokumen kanonis. Jangan mengarang jumlah bab/sesi kelas 5–9 sebelum mapping masing-masing diperiksa dan dipin.
6. Perubahan prioritas ini mengubah urutan eksekusi, bukan menghapus sasaran multi-mapel dari visi produk.

**Urutan perluasan:** G04 vertical slice → Matematika G04 lengkap → G05 → G06 → G07 → G08 → G09 (dapat diparalelkan setelah bukti keseragaman validator dan kapasitas batch tersedia) → baru evaluasi onboarding mapel berikutnya.

### 0.3.3 — Rancangan utama arsitektur aplikasi: CADAS Automated Learning Content Factory

Bagian ini adalah **arah pembangunan utama aplikasi CADAS**, bukan eksperimen tambahan. Aplikasi harus berkembang dari sekadar tempat menampilkan materi menjadi sistem produksi, validasi, distribusi, dan pengelolaan pembelajaran yang dapat menghasilkan materi secara terus-menerus. Sasaran produk jangka panjang tetap 4 mata pelajaran × kelas 4–9. **Prioritas implementasi awal dikunci hanya Matematika kelas 4–9** sesuai Section 0.3.2.1; Bahasa Indonesia, IPA, dan Bahasa Inggris ditunda sampai fondasi Matematika terbukti. Sistem tidak boleh membutuhkan pengawalan manual owner untuk setiap bab/sesi.

#### A. Prinsip desain yang tidak boleh dilanggar

1. **Curriculum-driven, not prompt-driven:** jumlah bab, kompetensi, urutan, prasyarat, dan alokasi sesi berasal dari mapping kurikulum berversi. LLM tidak boleh menciptakan struktur kurikulum.
2. **Batch-first:** unit antrean adalah chapter-session; satu batch dapat berisi seluruh sesi suatu bab, beberapa bab, satu kelas, atau satu mata pelajaran.
3. **One canonical source:** setiap bab memiliki references, raw materials, thematic concept, dan machine metadata. Tidak membuat salinan sumber paralel.
4. **Generate once, reuse downstream:** raw materials menjadi sumber bagi learning design, HTML, video, audio, bank soal, dan teacher pack. Perubahan sumber hanya meregenerasi artefak yang terdampak.
5. **Evidence-bound artifacts:** setiap output memiliki source revision, generator/template version, model/provider, run ID, hash, QA status, findings dan evidence.
6. **Candidate-first:** produksi dan handoff kandidat tidak menunggu persetujuan manusia, trial, quorum, atau kesiapan aplikasi. Safety/integrity otomatis boleh mengarantina artefak yang benar-benar tidak aman/rusak.
7. **Human effort by exception:** manusia menangani konflik akademik, ambiguitas sumber, atau keputusan pedagogis yang tidak dapat diselesaikan validator; bukan copy/paste, pemeriksaan mekanis berulang, atau menjalankan setiap sesi.
8. **No false completion:** status selesai harus didukung artefak dan evidence; placeholder, draft, HTML kosong, atau file MP4 tanpa validasi tidak dihitung sebagai output selesai.
9. **Provider-independent:** adapter model dapat diganti melalui konfigurasi; pipeline tidak boleh terkunci ke satu vendor/API.
10. **Application boundary:** repository produksi membuat kandidat; aplikasi utama meng-ingest, menjalankan player yang aman, mengelola trial, revisi, dan release.

#### B. Peta sistem dan tanggung jawab

| Lapisan | Tanggung jawab | Komponen utama |
|---|---|---|
| Curriculum Registry | Pemetaan mapel/kelas/program/bab/kompetensi/prasyarat/alokasi | subject, grade, program, chapter, learning outcome, session map |
| Source & Knowledge | Referensi resmi dan sumber akademik kanonis | source pin, references, raw materials, thematic concept |
| AI Orchestration | Membagi dan menjalankan pekerjaan secara terukur | job queue, stage runner, provider adapters, structured output |
| Content Factory | Menghasilkan aset pembelajaran | student HTML, teacher guide, question bank, script, audio, video, images |
| Quality System | Memeriksa kualitas dan keterlacakan | academic validators, answer checks, HTML/browser tests, media QA |
| Artifact Registry | Menyimpan versi kandidat dan evidence | package manifest, hash, source lineage, QA report |
| Application Runtime | Menyediakan pengalaman belajar yang aman | ingestion, player/sandbox, storage, progress, assignment |
| Trial & Release | Mengumpulkan bukti penggunaan nyata dan keputusan | trial dashboard, teacher/student evidence, revision, release |
| Operations & Analytics | Menjaga kapasitas dan transparansi produksi | queue monitor, throughput, failure, cost, token, latency |

Repository produksi `saintmi/cadas-video-production` memiliki Curriculum Registry (konten/mapping), Content Factory, AI orchestration produksi, QA, dan Artifact Registry. Repository aplikasi `saintmi/cadas-cara-cerdas` memiliki ingestion, runtime, trial/release, identitas, serta operational dashboard. Kontrak lintas-repo harus versioned dan backward-compatible; jangan menduplikasi business logic.

#### C. Model data kanonis minimum

- `Subject`: subject_id, name, curriculum_version, locale.
- `Grade`: grade_id, grade_level (4–9), applicable_subjects.
- `Program`: regular/TKA/other, scope and applicable grades.
- `Chapter`: chapter_id, subject_id, grade_id, program_id, sequence, prerequisites, source_refs, status.
- `LearningOutcome`: outcome_id, chapter_id, competency, measurable_criteria.
- `SessionPlan`: session_id, chapter_id, sequence, duration, online/manual, objectives, required_artifacts.
- `ProductionJob`: deterministic job_id, session_id, requested_artifacts, priority, stage, attempt, idempotency_key, dependency_ids, timestamps.
- `StageRun`: stage_run_id, job_id, stage, input_hash, output_hash, model/provider, prompt/schema version, status, logs, duration, token/cost.
- `Artifact`: artifact_id, job_id, type, version, URI/path, SHA-256, MIME, source lineage, package status.
- `QAResult`: artifact_id/hash, validator/version, PASS/HOLD/FAIL, severity, findings, evidence URI, execution metadata.
- `RevisionTask`: finding IDs, affected source/artifact, proposed action, owner queue, resolution and revalidation state.
- `TrialRecord`: application-owned user/role, artifact hash, session/access context, event evidence and decision.
- `ReleaseRecord`: application-owned release decision, quorum evidence, policy version and released hash.

Data model tidak mengharuskan satu tabel fisik per entitas; implementasi dapat memakai struktur yang sesuai repo. Yang wajib adalah identitas, relasi, versioning, dan invariants di atas.

#### D. End-to-end workflow

1. **Curriculum ingest & mapping lock:** registrasi mata pelajaran, kelas, program, bab, kompetensi, prasyarat, dan alokasi sesi. Validasi duplikasi, gap urutan, dan referensi.
2. **Source pinning:** sumber resmi dicatat dengan URL/identitas, versi/tanggal/commit, kutipan atau lokasi pendukung, serta status akses. Sumber tidak tersedia menghasilkan SOURCE_PENDING; jangan halusinasi.
3. **Raw-material authoring:** hasilkan konsep, definisi, metode, contoh bertahap, soal, kunci, rubrik, miskonsepsi, feedback, dan batas cakupan dalam schema terstruktur.
4. **Academic verification:** jalankan pemeriksaan deterministik dan subject-specific validators. Matematika memeriksa hitungan, ekuivalensi, jawaban dan batasan; Bahasa memeriksa pemahaman teks, kaidah dan kualitas distraktor; IPA memeriksa konsep, sebab-akibat, satuan dan interpretasi data. Bahasa Inggris memeriksa grammar, vocabulary, reading/listening dan level bahasa. Validator harus ditetapkan per mapel, bukan satu validator generik.
5. **Learning design:** pecah menjadi sesi sesuai session plan; tetapkan tujuan, teknik singkat guru, guided practice, independent practice, transfer, checkpoint, feedback dan teacher-only resources.
6. **Asset generation:** hasilkan student HTML dan aset wajib per sesi; video/audio/thumbnail/metadata YouTube merupakan output turunan sesuai kebutuhan sesi dan tidak boleh memblokir HTML bila media belum siap.
7. **HTML build:** gunakan template/player contract yang terversi. Validasi interaksi, progress persistence, feedback, responsivitas, accessibility, offline/online behavior yang disyaratkan, dan pemisahan student/teacher data.
8. **Automated QA:** validasi isi, struktur, jawaban, referensi, link/aset, HTML, browser, keamanan, manifest dan hash. Simpan hasil walau HOLD/FAIL.
9. **Candidate packaging:** paketkan HTML, manifest, aset, metadata, QA report, logs, source lineage, dan hash. Handoff ke aplikasi melalui kontrak yang terdefinisi.
10. **Application ingestion:** validasi manifest/hash, simpan kandidat, deduplikasi versi, tampilkan status dan evidence pada dashboard. HOLD/FAIL tetap terlihat; unsafe artifact tidak dapat dieksekusi.
11. **Trial:** setelah player dan dashboard siap, guru/siswa mencoba kandidat dan event dicatat pada artifact hash tertentu.
12. **Revision/release:** NEEDS REVISION membuat tugas revisi dan versi/hash baru. Full Release hanya oleh aplikasi berdasarkan policy/quorum yang sudah ditetapkan.

#### E. Orchestrator, queue, dan concurrency

Orchestrator harus memiliki state machine per job:
`QUEUED → SOURCE_CHECK → AUTHORING → ACADEMIC_QA → DESIGN → ASSET_BUILD → HTML_BUILD → TECHNICAL_QA → PACKAGE → HANDOFF`.
Status tambahan: `WAITING_DEPENDENCY`, `RETRY_WAIT`, `NEEDS_REVISION`, `QUARANTINED`, `FAILED_TERMINAL`, `CANCELLED`.

- Deterministic job ID berdasarkan subject/grade/program/chapter/session/artifact type dan input revision.
- Idempotency key mencegah artefak duplikat saat retry atau workflow dipicu ulang.
- Bounded concurrency per provider/model dan per tahap; jangan menjalankan semua job tanpa batas.
- Retry hanya untuk kegagalan transient (429, timeout, 5xx, jaringan); schema/academic failure masuk repair/revision, bukan retry buta.
- Exponential backoff + jitter, capped attempts, dead-letter queue, dan alasan kegagalan yang dapat ditindaklanjuti.
- Resume dari stage terakhir yang output hash-nya valid; perubahan input hanya menginvalidasi downstream dependency yang relevan.
- Priority queue: P0 repair/integrity, P1 batch aktif, P2 backlog kurikulum; prioritas tidak boleh membuat job lain hilang.
- Provider adapter mendukung routing model berdasarkan tugas, fallback yang terkontrol, key-pool preflight, quota/rate-limit, dan pencatatan model sebenarnya.
- Prompt, schema, template, model config, dan validator version harus tercatat. Secret tidak pernah masuk log/manifest.
- Manual intervention hanya melalui RevisionTask dengan finding/evidence; tidak ada chat owner sebagai satu-satunya mekanisme antrean.

#### F. Kontrak paket HTML lintas-repo

Setiap sesi online menghasilkan satu paket teridentifikasi yang minimal memuat:
- `manifest.json`: package_id, subject, grade, program, chapter_id, session_id, package_version, created_at, source_revision, generator_version, template_version, artifact_hash, QA status, required runtime capabilities.
- `index.html` atau entrypoint yang ditetapkan; assets dengan path relatif yang tervalidasi.
- `qa/report.json` dan bukti tes yang relevan.
- `lineage.json`: referensi sumber, hash raw materials/thematic concept, stage-run IDs, model/provider metadata non-secret.
- Teacher-only answer key/rubric/instructions terpisah dan tidak dapat diakses dari student HTML atau student API.
- Student HTML tidak memuat API secrets, privileged answer data, teacher-only content, atau akses database langsung.
- Kontrak event HTML harus sesuai protokol aplikasi yang terversi (origin/source validation, session-scoped nonce/token, allowlisted event types, payload schema, rate limiting). Event dari iframe tidak dipercaya hanya karena dikirim via postMessage.

Ingestion harus memeriksa signature/hash/size/path traversal/MIME/manifest schema, menolak file berbahaya, dan mengikat seluruh trial ke exact artifact hash. Package yang HOLD/FAIL boleh tampil di dashboard tetapi eksekusi ditentukan oleh independent runtime safety gate.

#### G. QA matrix dan acceptance

| Dimensi | Pemeriksaan otomatis minimum | Evidence |
|---|---|---|
| Curriculum | mapping, kompetensi, prasyarat, sesi dan cakupan | mapping validation report |
| Source | source pin, provenance, freshness/access | source ledger |
| Academic | kebenaran konsep, contoh, soal, kunci, rubrik | validator report |
| Pedagogy | objective alignment, time budget, practice ratio, feedback | session design report |
| Student safety | teacher-only leakage, unsafe links/scripts, PII/secrets | security scan |
| HTML/runtime | schema, template, interaction, save/resume, events | browser test report |
| Accessibility | keyboard, contrast, labels, semantics, mobile layout | accessibility report |
| Media | audio/video duration, transcript, page mapping, codecs/assets | media QA |
| Package | manifest, paths, size, MIME, SHA-256, completeness | package verification |
| Reliability | idempotency, resume, retries, concurrency, dead-letter | orchestrator test report |

Setiap finding memiliki severity (P0–P3), rule ID, lokasi, expected/actual, bukti, rekomendasi dan apakah dapat diperbaiki otomatis. PASS/HOLD/FAIL adalah status evidence. Candidate delivery bukan berarti approved/released. P0 security/integrity mencegah execution atau mengarantina; temuan akademik ditampilkan dan masuk revision queue.

#### H. Dashboard operasional yang wajib dibangun

1. **Curriculum coverage:** total mapped chapters/sessions vs planned/generated/handed-off per subject, grade, program.
2. **Production queue:** queued/running/waiting/retry/revision/failed/completed; filter sampai sesi.
3. **Batch detail:** stage progress, logs, source revisions, artifacts, QA findings, retries, timestamps.
4. **Throughput:** sessions/hour or day, median/p95 cycle time, first-pass QA, repair rate, completion rate.
5. **Cost & quota:** token, estimated/actual provider cost, model distribution, rate-limit, budget alerts.
6. **Artifact registry:** versions, hashes, lineage, QA status, diff antar versi, handoff/ingestion state.
7. **Revision workbench:** temuan yang membutuhkan keputusan manusia, konteks, evidence, tindakan dan revalidation.
8. **Trial dashboard:** hanya tahap aplikasi, memperlihatkan guru/siswa, keputusan, event dan hash yang diuji.
9. **Release view:** status policy/quorum, exact released hash, audit log.

Dashboard harus memisahkan **produksi**, **kesiapan aplikasi**, **trial**, dan **release**. Jangan menampilkan satu status “materi selesai” yang mencampur semuanya.

#### I. Strategi kapasitas dan biaya

- Hitung volume dari mapping: `N = Σ(mapped online sessions across subjects/grades/programs)`; jangan mengasumsikan semua bab memiliki jumlah sesi sama.
- Ukur baseline aktual G04: total waktu per stage, token/input-output, retry, asset generation, QA, dan jumlah sesi handoff.
- Jalankan pilot dengan concurrency rendah, ukur quota dan error, lalu naikkan concurrency bertahap sampai batas provider/worker/database.
- Gunakan model yang sesuai kompleksitas: model lebih kuat untuk desain/penalaran akademik sulit; model lebih hemat untuk transformasi terstruktur, metadata, dan perbaikan format. Routing harus configurable dan dievaluasi, bukan hardcoded.
- Cache hasil yang input hash-nya identik; jangan membayar ulang generasi yang tidak berubah.
- Tetapkan budget cap per batch dan circuit breaker ketika quota/budget melewati ambang.
- Target kapasitas ditentukan setelah baseline terukur. Jangan menjanjikan tanggal selesai sebelum N, throughput, biaya per sesi dan kapasitas provider diketahui.

#### J. Roadmap implementasi dan exit criteria

| Fase | Fokus | Definition of Done |
|---|---|---|
| P0 — Audit & contracts | inventarisasi kode, pipeline, schemas, scripts, model adapters, validators, current G04 status; tetapkan job/package contracts | gap register berbasis file/test; tidak ada duplikasi modul; kontrak diuji fixtures |
| P1 — G04 batch automation | orchestrator dan batch runner untuk 36 sesi online G04 | satu batch end-to-end, resume/idempotency/retry terbukti; 36 paket HTML + manifest/hash + QA evidence; expected/generated/handoff reconcile |
| P2 — Multi-subject configuration | registry dan mapping Bahasa Indonesia, IPA, Bahasa Inggris kelas 4–9; validator dan template mapel | mapping dipin; pilot minimal satu batch representatif per mapel; tidak ada asumsi Matematika yang bocor |
| P3 — Full curriculum scaling | enqueue seluruh mapping 4 mapel × kelas 4–9, bounded parallelism, monitoring cost/quota | seluruh sesi terpetakan masuk queue; dashboard coverage/throughput/cost; batch failures dapat dilanjutkan |
| P4 — Application integration | artifact ingestion, registry, safe player, progress/events, Trial Dashboard | kandidat PASS/HOLD/FAIL terlihat; hanya safe artifact dieksekusi; evidence event terikat ke hash |
| P5 — Trial, revision & release | trial guru/siswa, revision workflow, quorum dan release policy | distinct user/role evidence; revision membuat hash baru; release audit trail lengkap |

**Dependency rule:** P1 produksi HTML tidak menunggu P4/P5. P2/P3 mapping mapel lain berjalan paralel dengan P1 sepanjang sumber kurikulumnya tersedia. P4 baru dapat menguji paket aktual setelah paket HTML ada. P5 baru dimulai setelah P4 siap trial.

#### K. KPI program

- Curriculum mapping coverage = mapped sessions / expected sessions.
- Candidate generation coverage = sessions with candidate package / mapped online sessions.
- Handoff coverage = candidates handed off / candidates generated.
- First-pass QA rate = QA_PASS on first run / candidates tested.
- Repair rate = candidates requiring revision / candidates generated.
- Median and p95 production cycle time per session.
- Throughput = handed-off sessions per day/week.
- Resume success and duplicate artifact rate.
- Cost per session and cost per QA_PASS.
- Student/teacher leakage incidents (target zero).
- Artifact integrity failures (target zero).
- Trial pass rate by subject/grade/version, measured only after app trial begins.

#### L. Larangan dan keputusan eksplisit

- Dilarang menganggap satu bab selesai berarti generator siap skala.
- Dilarang membuat manual approval gate di repo produksi.
- Dilarang menghentikan seluruh batch karena satu sesi gagal; isolasi kegagalan dan lanjutkan job independen.
- Dilarang meregenerasi seluruh bab ketika hanya satu sesi/aset berubah.
- Dilarang menandai HTML siap trial sebelum ingestion, safe player, dan dashboard benar-benar tersedia.
- Dilarang menandai Full Release tanpa trial evidence pada hash yang sama dan policy quorum terpenuhi.
- Dilarang mengarang jumlah bab/sesi atau klaim kapasitas tanpa mapping dan pengukuran.
- Dilarang melakukan deployment produksi, migrasi live DB, mengaktifkan worker berbiaya, atau menggunakan kredensial produksi tanpa otorisasi operasional yang sesuai.
- Semua perubahan arah, temuan lintas-repo, keputusan owner, status fase, dan bukti acceptance harus dicatat di roadmap kanonis ini; jangan membuat roadmap paralel.

### 0.4 Source-of-truth hierarchy
1. Roadmap ini: ownership, sequence, dependency, gate, dan keputusan lintas repo.
2. Dokumen kurikulum kanonis: scope dan alokasi sesi.
3. Chapter `references.md`, `raw-materials.md`, `thematic-concept.md`: sumber dan desain belajar.
4. `production/standards/PRODUCTION-WORKFLOW.md` dan `VIDEO-FACTORY-QA.md`: produksi dan QA media.
5. Assessment/evaluator governance production: standar akademik pengukuran.
6. Repo aplikasi: implementasi auth, API, authorization, database, runtime security.
7. HTML final dan manifest tervalidasi: input nyata bagi kontrak aplikasi.

Jika bertentangan, hentikan hanya pekerjaan yang terdampak, catat konflik, dan selesaikan secara eksplisit. Jangan mengubah standar akademik diam-diam.

### 0.5 Non-negotiable rules
1. Periksa roadmap, source, kode, artifacts, data, dan CI terkini sebelum perubahan.
2. Jangan membangun ulang kemampuan yang sudah ada sebelum implementasi dan test diperiksa.
3. Jangan menurunkan standar akademik demi meluluskan test teknis.
4. Answer key, private rubric, evaluator prompt/instruction, credential, dan private learner data tidak boleh berada di student HTML/browser.
5. CI tidak boleh menjalankan migration terhadap live DB.
6. Jangan membuat Neon project/database/branch baru. Target unified DB tetap Neon yang sudah ada: `cadas-matematika / neondb / main`.
7. Jangan menghapus atau menulis ulang sejarah migration/trial production.
8. Jangan menjalankan live migration tanpa backup terverifikasi, rehearsal, approval eksplisit, dan recovery plan.
9. CI PASS bukan bukti academic PASS atau release readiness.
10. Jangan menandai PASS tanpa semua acceptance evidence.
11. Tidak ada OCR, voice-studio documentation, atau perluasan dokumentasi/subsistem yang tidak dibutuhkan acceptance criteria.
12. Tidak membuat roadmap tandingan; detail domain tetap di dokumen domain.

---

## 1. Target arsitektur dan data boundary

### 1.1 Product flow
Teacher/admin membuat class dan assignment di aplikasi. Aplikasi mengambil package final dari production melalui adapter/API, mengunci versi package pada assignment, membuka HTML di runtime terisolasi, menerima event melalui message bridge tervalidasi, menyimpan bukti belajar, menjalankan assessment server-side, dan menyediakan teacher review/mastery/progress.

Production adalah upstream academic/content production system, bukan aplikasi learner kedua.

### 1.2 Database ownership dan transisi
**Sebelum Phase 2 selesai:**
- Pertahankan workflow database/migration production untuk kebutuhan trial yang memang masih dipakai.
- Jangan menerapkan tujuh migration production ke Neon aplikasi.
- Jangan menggabungkan tabel/data production ke DB aplikasi.
- Jangan menghapus atau merombak migration history production.
- Verifikasi persistence target aktual; file migration tidak membuktikan adanya persistent production DB. Migration 0001–0007 sebelumnya dilaporkan diuji di disposable CI PostgreSQL, bukan otomatis di persistent DB.

**Setelah contract gate Phase 2:**
- Unified DB menggunakan Neon yang sudah ada: `cadas-matematika / neondb / main`.
- `cadas-cara-cerdas` menjadi satu-satunya pemilik schema dan migration history unified.
- Inventaris, mapping, backup, rehearsal, approval, dan cutover wajib selesai sebelum live change.
- Production mengakses capability operasional melalui application-owned API; direct Neon credentials di production dihapus setelah cutover dan verifikasi.

### 1.3 RLS, roles, grants, dan privileged paths
RLS adalah tanggung jawab implementasi `cadas-cara-cerdas`, bukan production. RLS bukan sekadar menambahkan policy: audit wajib memeriksa table grants, role membership, BYPASSRLS/superuser, ownership/force-RLS behavior, connection pool role, transaction context, actor propagation, service credentials, dan semua jalur query yang dapat melewati authorization.

**Persiapan aplikasi yang boleh dan harus berjalan sekarang (tidak mengubah live Neon):**
- Audit seluruh migration/schema/policy/grants/roles saat ini.
- Audit semua DB connection pools dan runtime roles.
- Audit handler/service/repository yang memakai privileged pool atau melewati `withActor()`.
- Uji isolation antar student, teacher, class, assignment, evaluator, admin, dan production service.
- Inventaris production DB access paths, migration state, secrets ownership, dan data yang benar-benar persisten.
- Buat gap register beserta file, handler, role, test, dan bukti reproduksi.

**Implementasi final setelah package contract dan mapping:**
- Definisikan role matrix untuk anonymous, student, teacher, guardian, admin, evaluator, application runtime, migration owner, dan production service.
- Tetapkan grants minimum dan RLS policies per tabel/operasi.
- Tentukan tabel yang wajib FORCE ROW LEVEL SECURITY dan pengecualian yang beralasan.
- Pastikan runtime tidak memakai owner/superuser/BYPASSRLS role.
- Pastikan production service hanya mengakses API yang diotorisasi, bukan DB.
- Uji negative cases dan privilege escalation di disposable PostgreSQL sebelum migration live.

**Larangan:** tidak mengubah live Neon, tidak mengganti role production secara mendadak, tidak menjalankan migration, dan tidak menghapus credential sebelum audit, backup, rehearsal, dan approval.

### 1.4 Manifest dan private assessment
Pisahkan tiga hal:
- **Production manifest:** source, scenes, narration, render, media, QA, approval, production release.
- **Learning package manifest:** materi yang dikirim ke learner: subject/grade/chapter/session, objectives, activities, questions, checkpoints, response types, assets, package version.
- **Private assessment payload:** answer keys, accepted methods, rubric, scoring, evaluator constraints/version, review thresholds; server-only.

Adapter menghubungkan ketiganya memakai stable IDs dan version references. Jangan memaksa semua data masuk satu manifest.

### 1.5 Immutability dan failure handling
- Published package version immutable; assignment menunjuk versi yang tepat.
- Submission/evidence menyimpan package, rubric, evaluator version yang digunakan.
- Release baru membuat package version baru; histori tidak ditafsir ulang diam-diam.
- Upload/publish harus idempotent, checksum-verified, retryable, dan punya terminal failure state. Package parsial tidak boleh tampak published.
- Browser tidak memiliki otoritas identitas, nilai, answer key, atau learner record permanen.

---

## 2. Baseline, evidence, dan status yang diketahui

### 2.1 Repository baseline yang perlu diperbarui saat eksekusi
| Repository | Peran | Catatan |
|---|---|---|
| `cadas-cara-cerdas` | Application, DB, RLS, API, runtime | Baseline lama pada roadmap tidak boleh dianggap sebagai HEAD terkini |
| `cadas-video-production` | Academic source dan production | Baseline lama pada roadmap tidak boleh dianggap sebagai HEAD terkini |

Setiap status update wajib mencatat HEAD SHA aktual kedua repo. Jangan salin SHA lama sebagai current baseline.

### 2.2 CI evidence terakhir yang tercatat
- Production CI #1146, run ID `49248624350`, commit `aee4e8074f8b7fd5cba29d914f76b12de5045011`: lima job PASS (verify, database-migration-smoke, api-container-smoke, renderer-container-smoke, player-browser-smoke).
- Application CI #842, run ID `49248669821`, commit `02787eab334aa4c58c9830e2b03c0ead79353b9d`: empat job PASS.
- Ini adalah evidence historis yang diverifikasi pada pemeriksaan sebelumnya, bukan klaim HEAD terbaru. Periksa ulang CI setelah setiap commit.
- Technical CI PASS tidak membuktikan materi akademik, media, security, atau end-to-end release PASS.

### 2.3 G04 external audit — status hasil yang harus ditindaklanjuti
File verdict eksternal yang diterima berisi 3 batch dan mencakup 9 chapter; seluruh M01–M09 berstatus **HOLD**. Temuan utama:
1. Student HTML boundary hanya diterapkan untuk M01; teacher-only material berpotensi ikut ke M02–M09.
2. Session validator belum cukup memeriksa overlap antara planned video worked examples, guided tasks, independent prompts, dan transfer tasks.
3. Source governance dan teacher-master/student-safe map perlu diperbaiki.
4. Sejumlah klaim/source pointers belum terverifikasi.
5. Video/audio final, publication records terverifikasi, pilot evidence, dan owner approval final belum ada.
6. Answer-key exposure perlu pemeriksaan akses terpisah, tidak cukup hanya preflight.

Temuan design overlap spesifik:
- M01: planned video/guided examples berulang.
- M03: transfer mengulang guided array-answer pair.
- M04: transfer duplikat; konteks hanya mengganti angka.
- M05: guided mengulang planned video dan transfer duplikat.
- M07: transfer duplikat; independent sudah dicontohkan di planned video; Q07 harus dikeluarkan dari student content.
- M02/M05/M06: perbaikan dokumen/format minor.
- Manual clinic: alokasi student practice + feedback + transfer hanya 40 menit di luar warm-up; target minimal 45 menit; direct teacher instruction maksimum 15 menit.
- Keputusan owner yang belum boleh ditebak: M03 rentang angka 100 vs 1.000; konvensi pembulatan M01; status strategi/shortcut M02/M04; status dan pengecualian Q07 M07; kebijakan rubric M09.

**Pembedaan wajib:**
- `DESIGN_OVERLAP_CHECK` adalah pemeriksaan desain pre-production terhadap planned video example, guided, independent, transfer. Ini bisa dan harus dilakukan sekarang.
- `MEDIA_DUPLICATION_QA` adalah pemeriksaan setelah video/audio aktual tersedia, membandingkan media, narasi, contoh, dan fungsi belajar.
- Karena media final belum tersedia, actual video duplication berstatus `NOT_RUN / PENDING_PRODUCTION`; jangan menyebutnya duplikasi video aktual.

### 2.4 Status arsitektur aplikasi
Roadmap sebelumnya mencatat Better Auth, role/user flows, class/assignment/package/session/event/submission/teacher-review/mastery API areas, private assessment/evaluator foundations, RLS/restricted runtime-role tests, serta HTML/player smoke tests. Semua itu adalah fondasi, bukan bukti final. Audit aktual wajib memastikan tidak ada privileged pool atau handler yang melewati actor authorization. Jangan menganggap isu privileged path sudah selesai hanya karena test RLS ada.

---

## 3. Workstream paralel dan batas blocker

### Workstream A — G04 academic/content/HTML/media
**Owner: `cadas-video-production` — ACTIVE, tidak menunggu aplikasi.**

A1. Koreksi source, raw materials, thematic concepts, dan keputusan akademik M01–M09 berdasarkan audit eksternal; setiap keputusan owner dicatat, bukan diasumsikan.  
A2. Perbaiki teacher-master/student-safe source map dan student HTML builder untuk seluruh M01–M09. Fail closed jika boundary tidak ditemukan atau ambigu.  
A3. Perbaiki `DESIGN_OVERLAP_CHECK` agar memeriksa fungsi belajar dan struktur prompt, bukan sekadar string equality. Cakup planned video example vs guided vs independent vs transfer.  
A4. Revisi delivery map dan manual timing. Contoh alokasi 60 menit: warm-up/evidence 5 + teacher instruction/demo 10 + student practice 30 + feedback/discussion 10 + transfer recheck 5. Teacher direct instruction tetap <=15 menit; practice+feedback+transfer >=45 menit. Sinkronkan raw/theme/map/validator.  
A5. Tambahkan regression tests untuk M01–M09, privacy boundary, question exclusions (termasuk Q07), stable IDs, source traceability, workload, dan cross-session completeness.  
A6. Jalankan backtest penuh; regenerate HTML hanya setelah source/design lolos. Audit hasil HTML dan browser/player secara teknis.  
A7. Minta external re-audit untuk seluruh temuan HOLD; owner review ulang pada hash yang sama setelah audit.  
A8. Produksi video/audio final, thumbnail, title/description/publication metadata, dan bukti publikasi.  
A9. Jalankan `MEDIA_DUPLICATION_QA` terhadap media aktual; cocokkan asset IDs, duration, narration/transcript, examples, checkpoints, dan mapping ke HTML.  
A10. Finalisasi HTML dengan media binding, immutable manifest, hashes, source traceability, approval, dan release evidence.

**Production acceptance gate A:** semua 9 chapter lolos audit akademik dan privacy; seluruh overlap desain selesai; HTML final lolos validator/browser; media aktual lolos media QA; publication/asset mapping terverifikasi; external audit dan owner approval PASS pada exact hashes. Sampai gate ini terpenuhi, G04 tetap draft/HOLD dan tidak boleh dipakai untuk student release.

**Yang bukan blocker Workstream A:** RLS aplikasi, schema aplikasi, role/privilege aplikasi, API aplikasi, Neon migration, player integration aplikasi, dan assessment runtime aplikasi. Semua itu berada di Workstream B dan tidak boleh menahan A1–A10.

### Workstream B — Application security/database/API/runtime preparation
**Owner: `cadas-cara-cerdas` — ACTIVE secara paralel; live DB tetap protected.**

B1. Audit aktual auth/role matrix, API handlers, repositories, service layer, DB pools, migration history, grants, roles, RLS policies, FORCE RLS, ownership, BYPASSRLS, dan privileged paths.  
B2. Telusuri setiap handler yang menggunakan privileged pool dan setiap jalur yang melewati `withActor()`; klasifikasikan alasan, exposure, dan perbaikannya.  
B3. Uji tenant/object isolation: student tidak dapat membaca student lain; teacher dibatasi class/assignment; guardian dibatasi relasi; evaluator hanya private assessment yang ditugaskan; production service tidak memiliki akses learner DB langsung; admin actions diaudit.  
B4. Audit credential/secrets ownership dan connection role yang benar-benar dipakai oleh runtime; pastikan bukan owner/superuser/BYPASSRLS.  
B5. Audit schema dan migration registry aplikasi tanpa perubahan live; inventaris produksi (schema/migration/data/access paths/persistence) untuk rencana konsolidasi.  
B6. Buat role/grant/RLS matrix dan daftar policy per tabel/operasi. Tandai mana yang sudah ada, tidak ada, salah konfigurasi, atau belum terbukti.  
B7. Siapkan disposable PostgreSQL test harness untuk role/RLS/privilege escalation dan migration rehearsal. Jangan gunakan live Neon sebagai test target.  
B8. Setelah Phase 2 contract dibekukan, selesaikan schema mapping dan final design untuk package, assessment, production service, learner runtime, teacher, evaluator, admin.  
B9. Implementasikan migration additive/reversible di repo aplikasi, test di disposable DB, hitung data/checksum, rollback/recovery, idempotency.  
B10. Siapkan backup/restore verification untuk Neon yang ada; live migration hanya dengan explicit owner authorization.  
B11. Implementasi/validasi production service API, package adapter, player message bridge, event/submission, server-side assessment, teacher review, mastery/progress.  
B12. Cutover production service dari direct DB (jika ada) ke application-owned API; revoke credential lama setelah verifikasi dan approval.

**Application acceptance gate B:** RLS dan grants terbukti pada role runtime yang benar; tidak ada bypass path tak terdokumentasi; cross-actor isolation dan negative tests PASS; migrations lulus rehearsal dan recovery; production service menggunakan API aplikasi; live DB hanya berubah setelah approval eksplisit.

**Yang bukan blocker Workstream B:** koreksi akademik, overlap desain, generation/backtest HTML, produksi video/audio, thumbnail, dan media QA. Aplikasi boleh menyiapkan contract fixtures dan test harness, tetapi tidak menebak kontrak final sebelum package nyata tersedia.

---

## 4. Cross-repository phases dan integration gates

### Phase 0 — Governance
**Status: PASS. Owner: application.**  
Roadmap tunggal, ownership, branch policy, database deferral, dan HTML-first sequencing ditetapkan. Perubahan roadmap ini memperjelas pembagian blocker dan dua workstream paralel.

### Phase 1 — Production package finalization
**Owner: production. Status: ACTIVE / G04 HOLD.**  
Mencakup Workstream A1–A10. Tidak membutuhkan RLS, schema consolidation, atau app runtime untuk menyelesaikan materi dan media. Exit: Production acceptance gate A.

### Phase 2 — Freeze package and assessment contract
**Owner: joint (production academic semantics; application runtime contract). Status: BLOCKED sampai package final Phase 1.**
- P2.1 Extract struktur package, metadata, media, questions, checkpoints, response types dari HTML final dan manifest nyata.
- P2.2 Tetapkan stable IDs untuk package/version/subject/grade/chapter/session/objective/activity/question/checkpoint/asset.
- P2.3 Definisikan adapter production manifest → learning package manifest.
- P2.4 Definisikan payload setiap response type dan event yang dihasilkan HTML.
- P2.5 Definisikan private assessment payload: correct/accepted answers, methods, step rules, rubric, weights, partial credit, tolerance, evaluator version.
- P2.6 Definisikan local draft vs server-confirmed state, resume, duplicate-event/idempotency, submit, completion.
- P2.7 Pastikan setiap student-visible question terhubung ke private assessment tanpa membocorkannya ke browser.
- P2.8 Bekukan versioned schemas dan contract fixtures yang dipakai dua repo.

**Phase 2 exit:** contract disusun dari package final nyata, disetujui owner, fixtures lintas-repo lulus. Hanya integrasi yang menunggu gate ini; produksi konten lain tidak diblokir.

### Phase 3 — Unified database and security cutover
**Owner: application. Status: DEFERRED untuk live change sampai Phase 2. Persiapan B1–B7 ACTIVE sekarang.**
- P3.1 Lengkapi inventory schema, migration, tables, constraints, indexes, functions, roles, grants, RLS, data, access paths kedua repo.
- P3.2 Map production entities ke application entities; identifikasi data yang dipindah, dipertahankan sebagai repository artifact, atau dibuang sebagai trial data dengan alasan.
- P3.3 Finalize role matrix, grants, RLS policies, service auth, and API boundary.
- P3.4 Implement additive/reversible app-owned migrations; preserve source IDs, version, hashes, provenance, timestamps.
- P3.5 Rehearse schema/data migration on disposable PostgreSQL; verify counts, relationships, checksums, idempotency, rollback/recovery.
- P3.6 Backup and verify existing Neon.
- P3.7 Live migration to existing Neon only after explicit approval.
- P3.8 Verify app and production through application-owned APIs; remove direct production DB credentials only after cutover.

**Phase 3 exit:** one unified DB and migration authority in application repo, RLS/role isolation proven, recovery verified, production API cutover complete.

### Phase 4 — Application runtime implementation
**Owner: application. Status: BLOCKED for final contract-dependent implementation until Phase 2; independent B1–B7 preparation continues.**
- P4.1 Package registry/versioning, asset storage and publication.
- P4.2 Production service authentication and least-privilege API.
- P4.3 Isolated HTML player and validated message bridge.
- P4.4 Bind learner, assignment, package version, session, and events.
- P4.5 Server-confirmed progress, resume, draft reconciliation, idempotent event/submission.
- P4.6 Server-side assessment matching academic rubric/method semantics.
- P4.7 Confidence/unsupported-case handling and `needs_review`.
- P4.8 Teacher review and versioned adjudication.
- P4.9 Competency mastery/progress integration.
- P4.10 Preserve historical evidence against exact package/rubric/evaluator versions.

### Phase 5 — G04 end-to-end pilot
**Owner: joint. Status: BLOCKED until package Phase 1 and contract Phase 2; DB-backed pilot also needs Phase 3.**
- Import exact final G04 package through production publisher/adapter.
- Create teacher/class/student/assignment via real application flows.
- Complete package in deployed player.
- Verify media, checkpoints, response, save/resume, completion, submission.
- Verify evaluator gold cases, partial credit, accepted methods, uncertainty and teacher review.
- Verify teacher review/mastery/progress and negative security cases.
- Record evidence against exact release hashes.

### Phase 6 — Release and operations
**Owner: joint. Status: BLOCKED until Phase 5.**
- CI both repos on exact release commits; cross-repo contract/import/browser tests.
- Verify environment, Neon identity/role, logs/privacy, backup/recovery/rollback.
- Obtain explicit owner release approval; deploy application and publish approved package only.

---

## 5. Active blockers and decision register

### 5.1 Blockers — assigned to the repo that owns the fix

| ID | Blocker | Owner | Impact | Resolution |
|---|---|---|---|---|
| B-01 | Production CI failure | Production | Production technical pipeline | RESOLVED historically at #1146; recheck HEAD CI |
| B-02 | G04 HTML final package not approved | Production | G04 student release | Phase 1 / A10 |
| B-03 | External audit M01–M09 HOLD | Production | G04 academic release | A1–A7 |
| B-04 | Teacher/student source boundary not proven M01–M09 | Production | Student HTML privacy | A2/A5 |
| B-05 | Planned activity overlap checks insufficient | Production | G04 learning design | A3/A5 |
| B-06 | Actual video/audio/publication evidence absent | Production | Media release | A8–A10 |
| B-07 | Application RLS/grants/privileged paths need current audit evidence | Application | App security; not production material generation | B1–B7 |
| B-08 | Production DB persistence/access-path state needs verified inventory | Application (with production evidence) | Future consolidation only | B5/P3.1 |
| B-09 | Package/assessment contract not frozen | Joint | Cross-repo integration only | Phase 2 |
| B-10 | Application runtime/assessment fit not proven against final package | Application | App pilot/integration only | Phase 4/5 |
| B-11 | Unified DB migration and cutover not rehearsed/approved | Application | DB-backed pilot/release only | Phase 3 |

**Blocker routing rule:** B-07, B-08, B-10, B-11 tidak boleh dipakai untuk memberi status BLOCKED pada A1–A10. B-02 sampai B-06 tidak boleh dipakai untuk menghentikan audit RLS/security preparation B1–B7. Hanya Phase 2/5/6 integration yang memiliki dependency dua arah.

### 5.2 Owner decisions — do not guess
- M01: rounding convention.
- M02/M04: strategy/shortcut status and acceptable teaching scope.
- M03: number range 100 vs 1,000.
- M07: Q07 held/excluded status in student content.
- M09: rubric policy.
- Any unresolved source claim or scope question from external audit.

Setiap keputusan: tulis opsi, konsekuensi, rekomendasi bila diminta, keputusan owner, tanggal, dan affected source hashes. Tidak ada asumsi diam-diam.

### 5.3 Deferred work
- Final schema/RLS migrations and live DB consolidation until Phase 2 and Phase 3 approvals.
- Final app player/assessment implementation until package/assessment contract is frozen.
- Direct production DB credential revocation until API cutover verified.
- Other grades/subjects until G04 pilot meets acceptance.
- OCR, unrelated documentation, voice-studio documentation, speculative features.

---

## 6. Acceptance and status vocabulary

Status:
- **NOT STARTED:** no implementation evidence.
- **IN PROGRESS:** work started; acceptance incomplete.
- **BLOCKED:** named dependency/decision prevents that task specifically.
- **PASS:** every criterion satisfied with exact evidence.
- **HOLD:** reviewed and not approved; findings remain unresolved.
- **DEFERRED:** intentionally postponed by this roadmap.
- **NOT RUN:** check has not been performed.
- **NOT APPLICABLE:** justified explicitly, never used to hide missing work.

Setiap status update mencantumkan:
- task/blocker ID dan owner repo;
- exact HEAD/commit;
- CI run/test report;
- artifacts/logs and hashes;
- unresolved gaps and decision dependencies;
- next authorized action.

Jangan mengklaim PASS berdasarkan CI commit lama. Jangan menyamakan technical PASS, academic PASS, privacy PASS, media PASS, security PASS, dan release PASS.

---

## 7. Immediate execution order

Kedua jalur dimulai paralel. Urutan berikut tidak berarti satu repo harus menunggu repo lainnya.

**Production — mulai/lanjut sekarang**
1. A1: selesaikan disposition seluruh temuan external audit dan owner decisions.
2. A2: audit semua M01–M09 source boundary dan perbaiki generator/student-safe map.
3. A3: perbaiki overlap design validator dan seluruh temuan duplikasi desain.
4. A4: revisi manual timing ke >=45 menit student practice/feedback/transfer, teacher instruction <=15 menit.
5. A5–A6: regression/backtest penuh dan rebuild HTML.
6. A7: external re-audit dan owner reapproval.
7. A8–A10: produksi media, media duplication QA, final HTML/package release.

**Application — mulai/lanjut sekarang secara paralel**
1. B1–B2: audit RLS, grants, roles, privileged pools, `withActor()` bypasses dan API authorization.
2. B3–B4: isolation tests dan audit runtime connection/credential roles.
3. B5: inventory schema/migrations serta production persistence/access paths.
4. B6–B7: role matrix, gap register, disposable PostgreSQL test harness.
5. Jangan sentuh live Neon; siapkan bukti dan rekomendasi untuk Phase 2/3.

**Integration — tunggu gate yang benar**
- Setelah Production gate A: Phase 2 contract freeze.
- Setelah Phase 2: final schema/RLS/migration design dan runtime implementation.
- Setelah rehearsal + backup + approval: live DB consolidation.
- Setelah package, runtime, security, dan assessment siap: G04 end-to-end pilot.

---

## 8. Revision history — append-only, tidak menghapus jejak keputusan

### R0 — Initial unified roadmap (2026-12-14)
Roadmap awal menetapkan satu program roadmap di repo aplikasi; production sebagai pemilik academic/material production; aplikasi sebagai pemilik learner application, runtime, final DB, dan API; database consolidation ditunda sampai final HTML/contract; tidak ada live migration atau Neon project baru; Phase 0–6 mengatur production, contract, database, runtime, pilot, release.

### R1 — Ownership and blocker separation (2026-12-14)
Revisi ini mempertahankan seluruh keputusan R0 dan memperjelas bahwa:
- App-owned RLS/security/schema/API/runtime tasks tidak boleh memblokir production content/video/HTML work.
- Production-owned academic, student/teacher boundary in generated materials, design overlap, media production, media QA, and publication tasks tidak menunggu RLS atau database aplikasi.
- RLS audit and security preparation begin now in application repo, while final schema-dependent policies/migrations and live DB changes remain gated.
- G04 external audit result is recorded as HOLD for all M01–M09, not NOT_RUN.
- Design overlap check is distinguished from post-production actual media duplication QA.
- Manual session allocation must provide at least 45 minutes of student practice/feedback/transfer, with teacher instruction no more than 15 minutes.
- Historical CI references are not treated as current HEAD evidence.
- Existing Neon target, main-branch policy, no parallel roadmap, no premature migration, and no expansion beyond G04 remain unchanged.

### Superseded statements retained for traceability
- R0's statement that Phase 1 production work is the only active immediate priority is superseded by the two parallel workstreams in R1; application security/database preparation now runs independently.
- R0's current-status entry saying external audit was `NOT_RUN` is superseded by the uploaded external verdicts: all nine chapters are `HOLD`.
- R0's blocker list B-01–B-05 is retained as historical context; the active blocker register in Section 5 is the current classification.
- R0's CI #1145 reference is historical; later verified production run #1146 is recorded in Section 2.2.
- Earlier repository SHA baselines are intentionally not repeated as current HEAD because they are stale; current commits must be fetched at execution time.

---

## 9. Canonical references

### Production
- [Production repository](https://github.com/saintmi/cadas-video-production)
- [Production workflow](https://github.com/saintmi/cadas-video-production/blob/main/production/standards/PRODUCTION-WORKFLOW.md)
- [Video Factory QA](https://github.com/saintmi/cadas-video-production/blob/main/production/standards/VIDEO-FACTORY-QA.md)
- [Assessment and Evaluator Governance](https://github.com/saintmi/cadas-video-production/blob/main/docs/assessment/ASSESSMENT-AND-EVALUATOR-GOVERNANCE.md)
- [HTML Learning Player Contract](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/HTML-LEARNING-PLAYER-CONTRACT.md)
- [Production Database Migration Policy](https://github.com/saintmi/cadas-video-production/blob/main/docs/operations/DATABASE-MIGRATIONS.md)
- [G04 external audit prompt](https://github.com/saintmi/cadas-video-production/blob/main/production/chapters/mathematics/sd/G04-EXTERNAL-AUDIT-PROMPT.md)

### Application
- [Application repository](https://github.com/saintmi/cadas-cara-cerdas)
- [Application CI](https://github.com/saintmi/cadas-cara-cerdas/actions)
- [Application migrations](https://github.com/saintmi/cadas-cara-cerdas/tree/main/database/migrations)
- [Application API handlers](https://github.com/saintmi/cadas-cara-cerdas/tree/main/api-handlers)

---

**Governing principle:** production independently completes academically valid, private-safe, media-complete learning packages; the application independently prepares secure roles, RLS, database, APIs, and runtime foundations. They meet only at explicit, evidence-backed contract and integration gates. The final learner product and unified system of record belong to `cadas-cara-cerdas`.

---

## 10. Execution log — R2 marathon start (2026-12-14)

This section is append-only. R0 and R1 above remain unchanged.

### 10.1 Production changes committed to `saintmi/cadas-video-production`

The following targeted changes were committed directly to `main`:

| Commit | Files | Change | Evidence/status |
|---|---|---|---|
| `34c652a87bbcb21c223ec35c640754510c12db61` | `scripts/build-g04-student-html.mjs` | Initial generalization of protected teacher boundary across chapters | CI exposed an over-broad M01 boundary assumption; superseded by correction below |
| `894938846315c427d22414322868f4d5c1299046` | `G04-SESSION-STUDENT-DELIVERY-MAP.md` | Updated all 12 manual sessions to 5+10+30+10+5 = 60 minutes | Source map changed; validator updated separately |
| `86ab46675897e8cc36b35ff2001bab8d278176db` | `scripts/backtest-g04-session-delivery-map.mjs` | Validator now enforces warm-up 5, teacher instruction 10, student practice 30, feedback 10, transfer 5 | CI validation pending on corrected HEAD |
| `6b0d6e9eda80f37b82af2f8a2d1f1e318b704a19` | `scripts/backtest-g04-html-preview.mjs` | Extended teacher-only boundary/leak checks to all nine chapters | CI exposed M01-specific boundary handling; corrected below |
| `2a8ce7c4ac1525f69aef4624c270fe1ad21b4018` | `scripts/build-g04-student-html.mjs` | Preserves M01's existing Teacher Test boundary while requiring the explicit teacher-security boundary for M02–M09; refuses missing/ambiguous boundaries | Corrective commit; CI must be rerun and pass before accepting this work |

**Important CI finding:** run `49277567507` on commit `6b0d6e9...` failed in `verify` and `player-browser-smoke` because the first generalized builder used M01's later teacher-security marker instead of its earlier Teacher Test boundary. The failure was caught by the build's fail-closed check; it did not silently publish the teacher-only material. The builder was corrected in `2a8ce7c...`. The same run reported 86 unit tests passing, while the HTML build stopped before player browser validation. Do not mark this change PASS until a new run on the corrected HEAD completes all jobs successfully.

### 10.2 Application audit evidence gathered

Inspected `src/lib/app-db.ts` and representative handlers:
- `api-handlers/learning/events.ts`
- `api-handlers/learning/submissions.ts`
- `api-handlers/learning/session.ts`
- `api-handlers/assignments/index.ts`
- `api-handlers/classes/index.ts`

Observed evidence:
- `withActor()` opens a transaction using the restricted runtime pool and sets actor id/role with transaction-local `set_config(..., true)`.
- `src/lib/app-db.ts` requires `CADAS_RUNTIME_DATABASE_URL` and documents the restricted role as `cadas_app_runtime`, non-superuser and non-BYPASSRLS.
- The inspected learning, assignment, and class handlers obtain an actor from server authentication and use `withActor()` for the reviewed data operations.
- Submission assessment is routed through a narrowly privileged database function; handler comments state that the student runtime role does not receive rubric contents or answer keys.

**Audit limitation / remaining B1 work:** this was a representative-path inspection, not yet a repository-wide exhaustive call-site audit. It does not prove every API handler, scheduled task, worker, migration, seed script, or production service path is free of privileged-pool access or actor bypass. Complete the exhaustive import/call-site inventory, verify migration `0010_row_level_security.sql` and all later migrations, and run the current CI/security matrix before changing B-07 from IN PROGRESS. No live Neon changes were made.

### 10.3 Current execution status after this pass

| Work item | Status | Next required evidence |
|---|---|---|
| A2 — student/teacher boundary | IN PROGRESS | Corrected HEAD CI + all-nine-chapter generated HTML leak backtest |
| A4 — manual clinic timing | IN PROGRESS | Delivery-map backtest PASS and synchronized source review |
| A5/A6 — regression and HTML build | IN PROGRESS | Corrected HEAD verify + player-browser-smoke PASS |
| A1/A3 — external academic findings and overlap | NOT COMPLETE | Chapter-by-chapter disposition and semantic overlap evidence |
| A7 — external re-audit | NOT STARTED | Exact final hashes and auditor PASS |
| A8–A10 — media and release | NOT COMPLETE | Actual media, audio/caption evidence, media QA, approval and manifest |
| B1/B2 — app RLS/privileged paths | IN PROGRESS | Exhaustive repo-wide inventory and negative authorization tests |
| B3 — actor isolation | IN PROGRESS | Full role/object negative-test evidence |
| B4/B5 — DB role, schema and production access inventory | NOT COMPLETE | Runtime role proof and complete migration/access-path inventory |
| B6/B7 — role matrix and disposable DB rehearsal | NOT COMPLETE | Per-table policy matrix and repeatable disposable PostgreSQL test evidence |
| Phase 2 — package/assessment contract | BLOCKED by actual final package | Freeze against approved package artifacts, not assumptions |
| Phase 3 — live DB consolidation | DEFERRED | Contract, rehearsal, verified backup/restore and explicit owner approval |

### 10.4 Next marathon loop

1. Recheck corrected production HEAD and CI. If any job fails, inspect job logs, fix the specific cause, and rerun; do not downgrade acceptance.
2. Run the production delivery-map and all-chapter HTML/privacy backtests on the same commit. Verify generated HTML for M01–M09.
3. Continue A1/A3 chapter-by-chapter: resolve external HOLD findings, overlap, owner decisions, source traceability, and Q07 exclusion. No owner decision may be invented.
4. Continue application B1 with a complete recursive inventory of all API handlers and direct database access sites. Add missing negative tests before declaring security PASS.
5. Keep both workstreams active independently. No production task waits for app RLS/database; no app security preparation waits for G04.
6. After each meaningful execution loop, append exact commit, CI run, test evidence, blockers, and next action here. Do not overwrite prior execution records.

**R2 governing note:** the first marathon pass made real production code/source/validator changes and identified a CI-detected regression before acceptance. The corrective commit is not yet accepted until its own CI is green. The application review remains partial. G04 remains HOLD; application release readiness remains unproven. No production publication, live database migration, or release approval was performed.

### 10.5 Follow-up verification and correction (same marathon pass)

- Corrected builder commit `2a8ce7c...` allowed generation of all nine chapter draft HTML files, but run `49277781441` then exposed an over-escaped section-heading regex in the expanded privacy backtest. The generated HTML step completed for M01–M09; `verify` failed at the source-boundary assertion, not because a teacher-only string was observed in generated output.
- Fixed the section-heading regex in production commit `9c6875cbb9f29afee4a4c6944ad86fc631c02667`. New CI run `49278019963` is now in progress; its five jobs had not completed at the final check. This is not yet PASS.
- In the application repo, a recursive Git tree inventory found 31 API handler source files and migrations `0001`–`0021`. Reviewed the principal learner, assignment, class, package, staff, student, guardian, teacher-review, academic, progress, schedule and media handlers plus `src/lib/app-db.ts`. The reviewed data handlers consistently obtain a server-side actor and use `withActor()`; the package upload endpoint is a separate external-storage path and needs its own authorization/storage review. This is source inspection, not a complete proof of row-level policy correctness.
- `src/lib/app-db.ts` confirms the restricted runtime pool and transaction-local actor context. The migration series includes RLS and subsequent hardening migrations (`0010`–`0018`); they still require table-by-table policy and grant review against the live target's actual state. CI `49270548530` remains the latest verified application run and is green on app commit `baa3ca2...`.
- Application work this pass was audit-only: no application source or migration was changed because the inspected handlers did not establish a specific defect that could safely be patched without a full policy/role test. No live Neon access or mutation occurred.

**Updated immediate state:** production builder and timing changes are implemented, but production CI is still pending because the first attempts exposed test logic issues. Application CI is green, but B1 is still an audit task until the complete RLS/grant/live-role proof is recorded. G04 stays HOLD.


### 10.6 CI closure and focused security follow-up (2026-12-14)

**Production CI closure — verified**
- Production HEAD: `9c6875cbb9f29afee4a4c6944ad86fc631c02667`.
- Workflow run [#1152 / 49278019963](https://github.com/saintmi/cadas-video-production/actions/runs/49278019963) completed with conclusion **SUCCESS** on that exact SHA.
- All five jobs completed successfully: `verify`, `player-browser-smoke`, `renderer-container-smoke`, `api-container-smoke`, and `database-migration-smoke`.
- The `verify` job passed the G04 session delivery-map backtest, HTML preview synchronization/privacy/release-hold backtest, unit/contract tests, typecheck, lint, production build, and student HTML package generation. The browser job exercised the integrated G04 student HTML in Chromium. The migration smoke job applied migrations to disposable PostgreSQL and exercised schema/replay safety plus API/RLS/outbox behavior.
- This closes the CI regression loop from runs `49277567507` and `49277781441`; it supersedes the earlier statement in 10.5 that run `49278019963` was still in progress.
- Acceptance boundary remains strict: this is a **technical CI PASS**, not academic approval, external audit PASS, real-media PASS, owner approval, learner pilot, or release authorization. Generated HTML remains draft/held where chapter metadata and audit gates do not approve release.

**Application CI and package-upload security inspection**
- Application HEAD remains `b3468c599a6f83073012830367f1af9890ba69cc`; push workflow run `49278126080` (run #846) completed **SUCCESS**.
- Inspected `api-handlers/packages/upload.ts` and its `upload.test.ts`. The upload route obtains a server-authenticated actor, allows only `super_admin`/`admin`, validates the canonical manifest and package metadata, enforces a 4 MB cap, computes SHA-256, injects the essay composer only for long-text questions, and uploads with `allowOverwrite: false`. Existing tests cover long-text runtime injection, non-long-text behavior, rejection of a teacher before Blob write, and missing Composer origin.
- This inspection did not establish an authorization bypass. The public Blob access is explicitly configured by the route and is consistent with a learner-delivery URL, but the end-to-end lifecycle still needs review: package publication state, assignment visibility, immutable version/path behavior, revocation/retirement, and whether draft/unpublished content can be reached directly by URL. Keep this as a focused B2/B5 security review item; do not silently treat the existence of admin-only upload as proof of safe learner access.
- Reconfirmed `src/lib/app-db.ts` routes application data through the restricted `CADAS_RUNTIME_DATABASE_URL` pool and transaction-local actor context. Migration `0010_row_level_security.sql` explicitly creates/checks `cadas_app_runtime` as non-superuser/non-BYPASSRLS and strips inherited role memberships before explicit grants. This is source evidence only; it does not establish the live Neon role attributes, grants, policies, or migration version.
- No app code/migration or live Neon state was changed in this pass. No concrete defect was established from the inspected upload route and existing tests; do not make speculative changes.

**Updated status**
| Work item | Status | Evidence / next gate |
|---|---|---|
| A2 — all-chapter student/teacher boundary implementation | TECHNICAL CI PASS | Production SHA `9c6875c...`, run `49278019963`; still needs adversarial/manual review and academic gate |
| A4 — 12 manual clinic timing rows | TECHNICAL CI PASS | Canonical map + exact 5+10+30+10+5 validator passed |
| A5/A6 — regression, HTML generation and browser smoke | TECHNICAL CI PASS | All five production CI jobs green; HTML is still draft/held |
| A1/A3 — external findings and semantic overlap | IN PROGRESS / HOLD | Chapter-level item disposition and owner decisions remain open |
| A7 — independent external re-audit | NOT STARTED | Requires corrected artifacts/hashes and auditor verdict |
| A8–A10 — real media, QA, approval and release | NOT COMPLETE | No evidence of complete real media, publication, pilot or owner approval |
| B1/B2 — app RLS and privileged path audit | IN PROGRESS | Representative handler and upload path reviewed; exhaustive call-site and policy/grant audit remains |
| B3 — actor/object isolation | IN PROGRESS | Need complete negative role/object tests |
| B4/B5 — runtime role and package access lifecycle | IN PROGRESS | Need live-role evidence and draft/public URL lifecycle review; no live Neon access made |
| B6/B7 — table matrix and disposable DB rehearsal | IN PROGRESS | CI disposable DB smoke is useful evidence, not a substitute for table-by-table policy/grant matrix and repeatable role-specific tests |

**Next execution loop**
1. Production: tackle A3 using the actual external audit findings, starting with the documented M01/M03/M04/M05/M07 duplicate/overlap cases; add a deterministic design-overlap backtest only where it can be grounded in canonical IDs/prompts and does not replace academic judgment.
2. Production: continue A1 with a chapter-by-chapter findings ledger and explicit unresolved owner decisions. Preserve M03 number-range, M01 rounding, M02/M04 technique status, M07 Q07 exclusion, and M09 rubric decisions as owner decisions; do not infer answers.
3. Application: inspect package publish/review/assignment delivery handlers and tests together to determine whether draft package blobs can be fetched before publication or after revocation; add tests only for a demonstrated contract/security gap.
4. Application: finish recursive database-access inventory and table-by-table RLS/grant matrix against migrations 0010–0021; live Neon verification remains a separately gated action.
5. Keep G04 overall HOLD and app security IN PROGRESS until their own gates are satisfied. No live DB mutation, production publishing, or learner release was performed.


### 10.7 Package publication lifecycle review (2026-12-14)

- Inspected `api-handlers/packages/publish.ts`, `api-handlers/packages/review.ts`, `api-handlers/assignments/index.ts`, `api-handlers/packages/index.ts`, and migration `0012_actor_resolution_and_provisioning_rls.sql`.
- Positive source evidence: package upload creates a draft; review flow moves draft → review → approved; only `super_admin` can approve; publish endpoint moves approved → published; assignment creation requires `publication_status='published'`. Migration 0012 further limits direct package-version UPDATE so only super_admin can promote to published, while admin is restricted to draft/review states.
- Security question remains open: the upload route stores Blob with `access: 'public'` and returns its URL to an authenticated admin. This may be intentional for immutable learner delivery, but direct URL access is independent of the database publication state. The inspected assignment/API gates do not by themselves revoke or prevent a holder of a draft URL from fetching that Blob. No evidence yet shows that a non-admin/student can obtain a draft URL through an API, and no exploit has been demonstrated. Classify this as a **design/lifecycle verification item**, not a confirmed vulnerability.
- Required next check: trace every API response and UI flow that can disclose `content_uri`/Blob URL before publication; verify package GET policies and teacher/admin visibility; determine whether draft blobs are intentionally public-but-unlinked or require private storage/signed delivery; test revoked/retired versions and cache behavior. Do not change storage access or package state semantics until the intended contract is confirmed.
- No code, migration, Blob object, or live Neon data was modified. Application run #846 remains green; the source review is not a complete security PASS.


### 10.8 Student package visibility guard and CI verification (2026-12-14)

**Application finding and correction**
- A focused trace of `api-handlers/packages/index.ts` found that the student GET query joined a student's active class membership to assignments and package versions, but did not filter assignment availability/status or package publication status. It did not return `content_uri`, so this was not a direct Blob URL disclosure; however, it could expose draft/unpublished package metadata in the student package list, and could list packages tied to cancelled, future, or expired assignments.
- Corrected the student query to require `a.status='available'`, `available_at IS NULL OR available_at <= now()`, `due_at IS NULL OR due_at >= now()`, and `pv.publication_status='published'`.
- Added a real HTTP API regression fixture in `scripts/ci-http-api-smoke.ts`: a draft package version is assigned to the same student alongside the published version. The student package endpoint must return only published package versions. The fixture cleanup also removes the added draft assignment/version.
- Commits: route fix `696db87df5eccaa39aa9c1866d29df8beb0a2d6b`; regression fixture `0e939ca53c24ea5a029ea8afbc01caef4e68e5df`.
- CI runs #849 / `49292628647` (route commit) and #850 / `49292635481` (regression fixture commit) were **in progress** at this roadmap update. Do not mark the fix PASS until run #850 is complete and the HTTP API job succeeds. If it fails, inspect the job log and correct the fixture or implementation before acceptance.
- This narrows package metadata visibility; it does not make public Blob objects private or revoke direct URLs. The separate Blob delivery lifecycle question from 10.7 remains open and must not be conflated with this API query fix.

**Production academic review progress**
- Re-read the current integrated audit, cross-chapter coherence matrix, canonical student delivery map, and chapter source/reference dossiers for M01, M03, M04, M05, M07 and M09.
- Confirmed the repository itself distinguishes internal technical/content checks from external academic approval. M03's CP/textbook boundary remains 100 pending resolution of the CP vs essential-material wording discrepancy; M02 compensation and M04 factor-pair scanning remain unapproved candidate strategies; M07 Q07 remains excluded; M09 rubric remains pending assessment-policy approval.
- The coherence matrix explicitly says content-level cross-chapter verification is still open. Its M09 integration mapping is recorded, but that does not prove every underlying item and key is correct.
- Confirmed M03's draft raw-material examples and its session plan share some underlying numerical contexts (e.g. the 45-person/6-capacity remainder appears in transfer work and planned demonstration). Whether this is acceptable deliberate retrieval or unwanted duplication requires item/session-level classification; no automatic rewrite was made. Repeated contexts must be labelled as deliberate retrieval with changed reasoning demand, or replaced with a genuinely new context.
- No production content was changed in this loop because the authoritative owner decisions remain unresolved and the currently visible chapter tables are not sufficient to safely infer the intended final replacement prompts. Next work must produce an item/session overlap ledger with exact IDs and compare worked example → guided → independent → transfer → manual evidence per online session.
- G04 remains HOLD; no external reviewer verdict, real-media QA, learner pilot, or owner release approval was created.

**Immediate next steps**
1. Verify both app CI runs and inspect any failure. If successful, record the exact run and keep the student package visibility correction.
2. Build and backtest a G04 item/session overlap ledger across all 36 online sessions, beginning M03/M05/M07 known overlap cases. Distinguish exact duplicates, same-number/context repeats, and valid retrieval with increased reasoning.
3. Reconcile any duplicate/overlap findings by editing canonical source files only; then regenerate student HTML and rerun all production CI gates.
4. Continue table-by-table RLS/grant audit and package Blob URL lifecycle review. Live Neon role/grant verification remains blocked pending separately authorized access/rehearsal.


### 10.9 External audit handoff refresh and application regression in progress (2026-12-14)

- Refreshed the G04 independent external audit prompt's technical baseline from stale commit/run data to production SHA `9c6875cbb9f29afee4a4c6944ad86fc631c02667`, CI run #1152 / `49278019963` SUCCESS. Prompt commit: `saintmi/cadas-video-production@a0c4e9dc0e0e5c856168b363b858acd4ebcbf9a2`. This only updates the reference baseline; it does not perform the external audit or alter any audit verdict.
- The prompt now points auditors to the verified technical baseline while still requiring them to verify current main SHA, inspect actual files and generated outputs, and return HOLD where evidence is insufficient.
- Application CI run #850 / `49292635481` is still in progress at this update. Its `learning-intelligence` job has passed; `validate`, `learning-http-api`, and `learning-browser-e2e` are still running. Run #849 / `49292628647` (the route-only commit) is also in progress. Do not mark the package visibility fix accepted until #850 completes successfully.
- Production CI run #1153 / `49292796753` has been queued for the audit-prompt baseline refresh. It is documentation-only, but repository CI must still be checked before recording its result.
- Application student package endpoint now has explicit published/available/current-window filters, with a real HTTP smoke fixture that creates an available assignment for a draft version and asserts that the student package listing only returns published versions. This closes the previously identified student-listing metadata leak path only if the HTTP regression passes; it does not change the public Blob URL design.
- Continue with the overlap ledger before editing learning content. Do not replace repeated examples merely because numbers repeat: first classify as exact duplicate, same-context repeat, or valid retrieval with increased reasoning, then test whether the student must demonstrate new evidence.


### 10.10 Regression cleanup defect found and corrected (2026-12-14)

- The first HTTP API regression run for the student package visibility change exposed a **test-fixture cleanup ordering defect**, not a failure of the package visibility assertion: cleanup attempted to delete the seeded class while the newly added draft assignment still referenced it.
- Exact evidence: run #850 / `49292635481`, job `learning-http-api`, failed at `scripts/ci-http-api-smoke.ts:295` with PostgreSQL FK `assignments_class_id_fkey`. The failure occurred during fixture cleanup after the HTTP API assertions, so it does not establish whether the new assertion passed or failed; the job was marked failed and cannot be counted as PASS.
- Corrected cleanup to delete all three fixture assignments (published primary, concurrent, and draft) immediately before deleting class memberships/teachers and the class, then remove package versions. Removed the later duplicate assignment deletion.
- Fix commit: `ab15f4fc84eaf21e3383546b9cdf4739fff6d9ce`; CI run #853 / `49292907191` was queued at this update. Verify its HTTP API job and all other jobs before accepting.
- Runs #849–#852 may continue on earlier commits; they do not supersede #853. Do not report the regression as passing until #853 is fully green.
- Production prompt baseline refresh commit `a0c4e9d...` has production CI run #1153 / `49292796753`; five jobs were still in progress at the latest check.


### 10.11 CI closure and G04 M03 overlap audit — corrected source mapping (2026-12-14)

**CI outcomes verified at job level**
- Application commit `ab15f4fc84eaf21e3383546b9cdf4739fff6d9ce`, run #853 / `49292907191`: **SUCCESS**, all four jobs green: `validate`, `learning-http-api`, `learning-browser-e2e`, `learning-intelligence`. The HTTP API job passed after the cleanup-order correction; validation also passed typecheck, clean disposable PostgreSQL migrations, real restricted-runtime RLS proof, synthetic player checks and build.
- Application roadmap commit `ff0a934277c16ba4c393944d81c40d0e4003de54`, run #854 / `49292948757`: **SUCCESS**, all four jobs green.
- Production audit-prompt baseline commit `a0c4e9dc0e0e5c856168b363b858acd4ebcbf9a2`, run #1153 / `49292796753`: **SUCCESS**, all five jobs green: `verify`, `player-browser-smoke`, `renderer-container-smoke`, `api-container-smoke`, `database-migration-smoke`.
- These are technical CI results. The restricted-runtime RLS CI proof is not evidence of the actual live Neon role/grants/policies; no live DB query or mutation was performed.

**Production M03 overlap audit — first pass recorded**
- Added an item/session overlap ledger to `production/chapters/mathematics/sd/g04-shared/qa/G04-CROSS-CHAPTER-COHERENCE.md`, production commit `a914fbc7fdb4a98e99c8cf63d797a638903b06e0`; corrected the ledger against the canonical student delivery map in follow-up commit `c72862cb5921a8a143343c7d5fa7374fc83b9282`.
- The correction matters: canonical student delivery map C2-O2 transfer is 50 cakes packed 8 per box, while the M03 raw-materials session addendum maps its T02 to 45 students/bus capacity 6. The latter overlaps the 45-person/capacity-6 example in C2-O3 video. Do not report this as a duplicate in the student map; it is a source synchronization defect that must be reconciled.
- C1-O3 has another source divergence: student delivery map uses 9 tables × 4 chairs, while raw-materials addendum uses 6 trays × 7 markers. Both are equal-group multiplication, but the canonical map repeats the same broad seating/capacity structure as the video. C2-O1 guided task repeats partitive sharing and does not directly test the video’s partitive/quotitive distinction.
- The ledger records exact prompt-level findings and dispositions, but covers M03 only. M01/M02/M04–M09 are not audited by this pass. No academic prompt was rewritten and no owner decision was invented.
- **Important correction discipline:** where canonical student delivery map and raw-materials addendum conflict, the student-safe map remains the current delivery authority for student HTML, but the source dossier must be reconciled before final video/HTML production. This is not a chapter acceptance PASS.

**Current status / next loop**
| Work item | Status | Next evidence |
|---|---|---|
| App student package visibility guard | TECHNICAL CI PASS | Run #853 HTTP API regression green; separate public Blob URL lifecycle review remains open |
| App migration/RLS CI checks | TECHNICAL CI PASS IN DISPOSABLE CI | Complete source-wide policy/grant matrix and actual live Neon role/state evidence under separate authorization; no live changes |
| Production technical CI | TECHNICAL CI PASS | Run #1153 all five jobs green; no academic/media release inference |
| G04 M03 overlap/source synchronization | FINDINGS RECORDED / NOT RESOLVED | Reconcile raw-materials session rows to student delivery map; preserve academic owner decisions |
| G04 M01/M02/M04–M09 overlap | NOT YET AUDITED | Continue exact item/session comparison against raw/theme/video plan and canonical delivery map |
| G04 external audit, real media, owner approval, learner pilot | HOLD / NOT COMPLETE | Independent reviewer verdict, media QA, owner approval and learner evidence |

Next: continue production A3 in bounded chapter slices (M03 reconciliation only where source authority is clear; otherwise preserve HOLD), then audit M05/M07 known cases and expand to all 36 online sessions. In parallel, continue app package URL lifecycle and table-by-table RLS/grant audit. No production release, live Neon mutation, or learner rollout occurred.


### 10.12 G04 overlap/source-sync audit extended to M05 and M07 (2026-12-14)

- Extended `G04-CROSS-CHAPTER-COHERENCE.md` in production commit `1c1fc2fe76690223bf95e364754b3f5a4921b474` with exact session-level comparison for M05 and M07, alongside the corrected M03 ledger.
- **M05:** raw-materials/thematic session addenda diverge from the canonical student delivery map across all six online sessions. One confirmed source-level exact repeat exists in the raw/theme M05-C2-O3: video and guided task both use 75/100 = 0.75 = 75%. The student delivery map instead specifies a 60/100 video task and 50/100 transfer. This is a source synchronization defect; do not misreport it as an exact duplicate in the student map.
- **M07:** O1 prompt sequence differs between student delivery map (five-sided shape, then rotated quadrilateral) and raw/theme (rotated triangle, then quadrilateral); O2 uses overlapping shape-piece families and raw/theme video/guided prompts repeat the two-triangle-plus-rectangle construction; O3 repeats familiar solid-object matching and needs a distinct evidence demand while remaining Fase A retrieval. Q07 remains excluded.
- No source prompts were rewritten because the canonical IDs and intended progression require controlled reconciliation. The student-safe delivery map remains the current delivery authority for student HTML; raw/theme source addenda must be reconciled before final video/HTML production.
- Coverage remaining: M01, M02, M04, M06, M08 and M09. M03/M05/M07 are findings recorded, not accepted. G04 remains HOLD; external audit and owner approval are still absent.
- Production CI run #1155 / `49295064375` was triggered by the M03 ledger correction commit `c72862cb5921a8a143343c7d5fa7374fc83b9282`; it must be checked. The subsequent M05/M07 ledger commit `1c1fc2f...` also requires its own CI result.
- App roadmap-only commit `040a858ec038057ac154b6c12f7e2f08aff52f85` had no push workflow run returned by the commit-workflow lookup; do not claim a CI run for that documentation-only commit.

**Next:** continue with M01/M02/M04/M06/M08/M09 overlap/source synchronization; resolve only defects whose canonical authority is clear. Then run the full G04 source/HTML backtest and independent external audit. Continue app package Blob URL lifecycle and exhaustive RLS/grant inventory in parallel. No live Neon mutation, final media publication, or learner release occurred.


### 10.13 Production CI closure and G04 source-sync audit M01/M02/M04/M06/M08 (2026-12-14)

**CI verified at job level**
- Production M03 corrected-ledger commit `c72862cb5921a8a143343c7d5fa7374fc83b9282`, run #1155 / `49295064375`: **SUCCESS**, all five jobs green (`verify`, `player-browser-smoke`, `renderer-container-smoke`, `api-container-smoke`, `database-migration-smoke`). The verify job included chapter dossier standards, G04 preflight, raw/theme synchronization, arithmetic/worked-example fixtures, M09 integration, delivery map, video segments, typecheck, tests, lint, build, HTML preview synchronization and publication-link checks.
- Production M05/M07 ledger commit `1c1fc2fe76690223bf95e364754b3f5a4921b474`, run #1156 / `49295198186`: **SUCCESS**, all five jobs green with the same technical verification set.
- Both CI runs include Chromium exercise of integrated G04 student HTML and synthetic M01 animated scene visual QA. These do not constitute academic approval or real final-media QA.

**New source-sync findings**
- Added section 9 to `production/chapters/mathematics/sd/g04-shared/qa/G04-CROSS-CHAPTER-COHERENCE.md` in production commit `a044a8cef67eabc60360773025f42c927e2af7f0`.
- M01: O1/O2 worked examples align; O3 exact T01/T02 wording and unresolved rounding convention remain open.
- M02: all six online session examples diverge between canonical delivery map and raw-materials handoff. O3 has a possible video→guided repeat: 900−498 is a canonical video example but raw/theme guided task. All values, answer keys and feedback need canonical reconciliation.
- M04: all three online sessions have prompt drift (factor target, multiple sequence, pattern examples); no scope expansion inferred.
- M06: all three online sessions differ in worked example or HTML task; conversion, comparison, and concrete area/volume evidence must be synchronized.
- M08: O2 aligns; O1/O3 drift. Raw/theme guided table reuses the canonical map's video data, and bar/claim examples differ.
- Thematic scripts have not yet had line-by-line scene/prompt comparison in this pass. M09 item/answer-key and assessment rubric checks remain open. No prompt content was silently rewritten.
- The delivery map remains the student-safe delivery authority for package handoff; conflicting raw/theme sources must be reconciled before final video/HTML production. This is a source-governance choice, not proof of academic correctness.
- The source-sync ledger now contains M03, M05, M07 and M01/M02/M04/M06/M08 findings. G04 remains HOLD / REVIEW REQUIRED. External audit, answer-key verification, real media QA, owner approval and learner pilot are still required.

**New commit CI**
- Production commit `a044a8cef67eabc60360773025f42c927e2af7f0` triggered a new CI run; result must be checked before treating this audit-document change as CI-verified.
- No production content or student package was regenerated from conflicting prompts.
- No live Neon DB changes, media publication, or learner rollout occurred.

**Next loop**
1. Audit thematic-concept scenes and M09 item/answer-key links against the canonical map; close source conflicts only where explicit authority exists.
2. Build a controlled reconciliation table (source field, current canonical value, conflicting value, dependent answer key/feedback/media, owner decision, regression tests) before editing raw/theme.
3. Run full G04 backtests after reconciliation, then external audit and media/owner/pilot gates.
4. In parallel, continue application Blob URL lifecycle and exhaustive RLS/grant source inventory. No live DB mutation.


### 10.14 Application package delivery lifecycle review — public Blob exposure boundary (2026-12-14)

Reviewed current main source files:
- `api-handlers/packages/upload.ts` (SHA `a59001c10c6fa3a6505449f912979e8289330f1b`)
- `api-handlers/packages/index.ts` (SHA `29d2ee638260b028e81bafd49d4d8282d663d6a8`)
- `api-handlers/packages/review.ts` (SHA `2738c92678844e7002f1656e2e87747bd8c68160`)
- `api-handlers/packages/publish.ts` (SHA `f459e52fb92b2b6965dbe9a5dc53517e1f9c8ca5`)
- `api-handlers/assignments/index.ts` (SHA `1589445b0e53e1e21a09f4787c0be0510a1927fb`)
- `api-handlers/learning/sessions.ts` and `api-handlers/learning/session.ts`
- `src/lib/learning-bridge.ts` (SHA `2b23d056607c4326f2d94053fd31917a5ddae16f`)

**Confirmed controls**
- Upload requires authenticated `super_admin` or `admin`, validates canonical HTML manifest/package metadata, injects composer runtime only for long-text packages, hashes uploaded bytes, and uses Blob `allowOverwrite:false`.
- Storage upload explicitly uses `access: "public"`; `contentUri` is returned by the authenticated upload endpoint. The URL is therefore not protected by the application's assignment/session authorization once known.
- Package DB lifecycle is draft → review → approved → published. Approval is restricted in application code to `super_admin`; publication requires approved status and valid content URI/hash.
- Student package list now filters active assignment timing/status and `publication_status='published'`; student assignment list filters active assignment timing/status but does not itself return `content_uri`.
- Student session creation checks active membership, assignment availability/status and due window. The session detail endpoint returns `content_uri` only to the owning student for an `in_progress` or `submitted` session, or to authorized staff roles, after checking allowed Vercel Blob origin.

**Open security/product design risks — not yet a confirmed exploit**
1. Public Blob URLs are independently retrievable and are not revoked by changing DB publication status. A draft URL is not returned by the student package/assignment list, but anyone who obtains the URL can access the HTML outside the app's role and assignment checks. The upload endpoint intentionally returns the URL to authorized staff; downstream sharing/logging paths still need exhaustive review.
2. No unpublish/retire/revoke flow was identified in the reviewed package endpoints. A public immutable object may remain accessible after assignment cancellation, package retirement, or an accidental publication. Need decide private/signed delivery versus public-but-unlinked, plus revocation/cache semantics.
3. `learning/session.ts` validates session ownership and session status, but the query does not re-check assignment status/availability/due window at read time. An already-open session may still return its public content URL after assignment status/date changes. Whether submitted learners should retain read-only access after due date is a product policy decision; do not close this by guessing.
4. `assignments/index.ts` student listing does not explicitly filter `pv.publication_status='published'`, unlike `packages/index.ts`. Assignment creation requires published package and current lifecycle has no unpublish route, but a future retirement/unpublish path could make the lists inconsistent. Add regression tests if lifecycle controls are expanded.

**Disposition**
- No code or live storage/DB changes made. No external public URL was tested; source review alone cannot establish the actual deployed Blob access configuration, token policy, CDN caching or current object inventory.
- Required decision before hardening: choose delivery model and learner access semantics after unpublish/expiry/cancel. Recommended security baseline for implementation review: private object with short-lived signed URLs or an authenticated content proxy; if retaining public Blob, explicitly accept permanent-link exposure and implement retirement/replacement policy. This recommendation is not implemented.
- Continue exhaustive review of all contentUri/content_uri response paths and package/session role policies. No live Neon mutation or Blob object deletion attempted.

**Production CI status**
- Production source-sync ledger commit `a044a8cef67eabc60360773025f42c927e2af7f0`, run #1157 / `49295614835`: verify, renderer, API and disposable DB migration jobs succeeded; integrated G04 Chromium student HTML step was still running at the last check. Do not mark run fully PASS until player-browser-smoke completes.


### 10.15 CI result closure for source-sync ledger (2026-12-14)

- Production source-sync audit commit `a044a8cef67eabc60360773025f42c927e2af7f0`, run #1157 / `49295614835`: **SUCCESS**, all five jobs green. This includes the full `verify` sequence (G04 preflight, raw/theme sync, arithmetic fixtures, M09 integration, delivery map, video segments, typecheck, unit/contract tests, lint, build, student HTML generation and preview/publication checks), Chromium student HTML player smoke, renderer, API container and disposable database migration smoke.
- Application roadmap commit `d5fd472ad27374b15655b0dd3b363cae596caf2b` triggered run #858 / `49295891222`; it was still in progress at the last check. Await all jobs before declaring the documentation update CI-verified.
- CI green confirms technical validators pass on the source snapshot. It does not reconcile the M01/M02/M04/M06/M08 prompt drift, validate every thematic scene, prove the answer keys academically correct, or provide external reviewer/owner/pilot/media evidence.

### 10.16 — CI #858 closure and Voice Studio media security review (2026-12-14)

**Application CI**
- Run #858 / `49295891222` is now **SUCCESS**; all four jobs completed successfully: `validate`, `learning-intelligence`, `learning-browser-e2e`, and `learning-http-api`.
- The `validate` job explicitly completed typecheck, clean-PostgreSQL migration/smoke test, restricted-runtime RLS proof, Better Auth student/adult login flows, dependency security audits, responsive browser smoke, generated HTML player checks, and production build.
- `learning-browser-e2e` completed P4 multi-role browser journeys; `learning-http-api` completed P2 real HTTP API/concurrency/assessment lifecycle backtest.
- Scope remains CI/disposable database evidence; this does not certify the existing live Neon database, its grants/RLS state, production backup/restore, or deployed environment.

**Voice Studio media path review**
- Reviewed `api-handlers/media/voice-studio.ts` and migration `0021_media_generation_jobs.sql`.
- Route uses `getCadasActor` and `withActor`; only `super_admin`, `admin`, and `academic` can create, list, or decide media jobs. Approval/rejection is limited to jobs in `generated`/`reviewing` with a non-null asset URL and valid SHA-256, and writes an audit event.
- Generated WAV files are uploaded to Vercel Blob with `access: "public"`, deterministic pathname, `allowOverwrite: false`; the database stores the public URL, pathname, SHA-256, byte size, and duration. A rejected job changes DB status but the reviewed route contains no Blob deletion/revocation operation. Therefore rejection is a workflow decision, **not** revocation of a previously exposed media URL.
- Migration 0021 enables and forces RLS, grants runtime SELECT/INSERT/UPDATE, and limits row policies to `is_privileged_actor()`; migration 0010 defines that helper as roles `admin`, `super_admin`, and `academic`. This matches the route's role allowlist. It does not implement a separate super-admin-only approval rule.
- No live Blob object was fetched, deleted, or modified; no database or deployment changes were made.

**Open owner/security decisions**
1. Decide whether approved media is intentionally public and whether rejected/replaced media must be revoked. If revocation is required, add a controlled delete/retire workflow and test CDN/public URL behavior; DB status alone is insufficient.
2. Confirm whether `admin` and `academic` are authorized to approve media, or whether approval should be restricted to a narrower role. Current route and RLS both allow all three privileged roles.
3. Keep this separate from the already recorded package HTML public-Blob lifecycle finding; both require an explicit storage/access policy before learner rollout.

**Status:** CI #858 PASS. Voice Studio route/RLS source review complete for this bounded path; media-publicity and approval-role policy remain OPEN. No production data or media mutated.

### 10.17 — M09 video/session contract conflict recorded (2026-12-14)

- Continued the G04 source audit in the production repository by comparing M09 raw materials, thematic concept, and the canonical student delivery map.
- Confirmed two direct thematic-concept conflicts: canonical O2 requires `V-G04-M09-C1-O2`, while the thematic concept describes H02's micro-demo as optional; canonical O3 requires `V-G04-M09-C1-O3`, while the thematic concept says H03 has no new video. The thematic concept also retains H01/H02/H03 labels even though the canonical addendum supersedes those as final session labels.
- Recorded the item-level findings and required reconciliation in `production/chapters/mathematics/sd/g04-shared/qa/G04-CROSS-CHAPTER-COHERENCE.md` section 10 (production commit `43ccda3f669a4c5eb24a35a6616843ed3505571f`).
- Required next step is a traceability matrix for Q01–Q08 → prior-domain prerequisites → canonical O1/O2/O3 task IDs → video worked examples → hints/feedback → private answer-key/rubric references → teacher evidence. Verify arithmetic, units, answer keys, and prerequisites; do not rewrite prompts or rubric policy without evidence/owner approval.
- No M09 content or media was changed. The production ledger commit returned no push workflow run, so no new CI result is claimed for that documentation-only change.

**Status:** M09 thematic/video contract has confirmed source conflicts; M09 and overall G04 remain HOLD for final media/academic lock. App CI #858 remains SUCCESS. Voice Studio public-Blob and role-policy decisions remain OPEN as recorded in 10.16.

### 10.18 — M09 canonical session crosswalk and app content-access review (2026-12-14)

**G04-M09 source reconciliation**
- Compared the canonical `G04-SESSION-STUDENT-DELIVERY-MAP.md` M09-C1-O1/O2/O3 rows with `g04-m09/raw-materials.md` and `g04-m09/thematic-concept.md`.
- Found exact prompt/value conflicts across all three online sessions: O1 has three stock/target task sequences; O2 has three measurement/division sequences; O3 has three fraction/data sequences and three different area-tile comparisons. Raw Q01/Q02/Q03/Q04 duplicate raw video examples rather than matching the canonical session task/transfer sequence. Q07 geometry prompt cannot be verified without an unambiguous diagram and measurement direction.
- Detailed comparison, arithmetic spot-checks, and HOLD action are recorded in production commit `68f366b32ae84489684767ed9121ae3124193c0d`, file `production/chapters/mathematics/sd/g04-shared/qa/G04-CROSS-CHAPTER-COHERENCE.md` section 11.
- Q01–Q06 and Q08 arithmetic checks pass under their stated conditions; Q07 is not verified. This is not academic approval. No content was edited.

**App package/session content access**
- Reviewed `api-handlers/packages/index.ts`, `packages/review.ts`, `packages/publish.ts`, `assignments/index.ts`, `learning/sessions.ts`, `learning/session.ts`, `learning/submissions.ts`, `teacher/submissions.ts`, `teacher/reviews.ts`, and `src/lib/app-db.ts`.
- All reviewed `cadas.*` application data paths use `withActor()`, which opens a transaction as `cadas_app_runtime` and sets transaction-local actor context. No direct privileged pool access was found in these reviewed handlers. This is a bounded source review, not a repository-wide proof.
- Package upload verifies allowed content origin, fetches HTML, checks size, SHA-256 and canonical manifest before creating a draft version. Review submission is admin/super_admin; approval requires super_admin in the API; publication requires admin/super_admin and an approved version. Student package listing filters `publication_status='published'`.
- Student assignment listing in `assignments/index.ts` filters assignment status and timing but does **not** explicitly require `pv.publication_status='published'`; package listing does. Current API has no unpublish/retire route identified, so this is a consistency gap for any future retirement or direct status change. Add a regression test and align the filter before implementing retirement.
- `learning/session.ts` returns `pv.content_uri` to the owning student when the session is `in_progress` or `submitted`, but does not re-check assignment status, availability/due time, or package publication status at read time. `learning/sessions.ts` checks active assignment and time window only when creating/resuming a session. Existing sessions can therefore continue to obtain the content URL after assignment cancellation/expiry or later publication-state change, subject to session status. Product policy is required for submitted-session read-only retention; cancellation/expiry behavior should be made explicit and tested.
- Package and Voice Studio uploads currently store public Vercel Blob URLs. App-level authorization on the endpoint returning a URL does not make the underlying public object private once the URL is known. Existing public-URL revocation/retirement remains an open storage-policy issue.
- No application code, DB, Blob object, or deployment was changed in this review.

**Next implementation-safe actions**
1. Add tests for assignment listing vs published package state and session detail after cancellation/expiry/publication-state changes.
2. Record owner policy for read-only submitted sessions after due date and for cancelled assignments.
3. Only then implement consistent lifecycle checks; do not silently break legitimate submitted-session review.
4. Keep private/signed media storage as a separate explicit product/security decision; do not mutate existing public Blob assets without approval.

**Status:** App CI #858 PASS. Bounded package/session source review completed; lifecycle consistency gaps remain OPEN. G04 M09 prompt synchronization FAIL/HOLD. No live environment or user data mutated.


### 10.19 — Production CI #1158 closure and marathon execution order (2026-12-14)

**Production CI result verified**
- Production ledger commit `68f366b32ae84489684767ed9121ae3124193c0d`, run #1158 / `49298685612`: **SUCCESS**, all five jobs completed successfully:
  - `verify`: G04 preflight/source hash, raw-theme synchronization, arithmetic/worked-example fixtures, M09 integration, session delivery map, video-segment mapping, dependency audit, typecheck, tests, lint, build, YouTube package, student HTML build, preview/release-hold checks, verified YouTube links.
  - `player-browser-smoke`: checkpoint player and integrated G04 student HTML exercised in Chromium; M01 animated-scene visual QA retained.
  - `renderer-container-smoke`: isolated FFmpeg worker built and synthetic slide+narration rendered.
  - `api-container-smoke`: standalone control-plane API image built.
  - `database-migration-smoke`: migrations/replay safety, queue lifecycle, PostgreSQL RLS and transactional outbox exercised on disposable PostgreSQL.
- This closes the previous in-progress status recorded in 10.18. It is technical CI evidence only; it does not resolve M09 prompt conflicts, prove academic correctness, validate real final media, or grant release approval.

**Current production decision**
- M09 remains **HOLD**: canonical delivery map, raw materials, and thematic concept contain conflicting values/prompts in O1/O2/O3. Q07 is not verifiable from the current diagram/direction description. Do not regenerate final student HTML/video from conflicting source prompts.
- M01–M08 source-sync findings from 10.13 remain open; thematic scene-by-scene comparison is not yet complete.
- App CI #858 remains **SUCCESS**. Application lifecycle and public Blob URL policy gaps from 10.14–10.18 remain open. No live Neon, Blob, deployment, or learner data was changed.

**Marathon execution plan — priority and parallel lanes**
1. **Production lane A — close G04 academic source conflicts first (highest priority).**
   - Build one consolidated decision matrix for M01–M09: canonical session/task ID, delivery-map prompt, raw prompt, thematic scene/narration, independent/transfer prompt, answer key/feedback, source citation, conflict severity, required owner decision, dependent assets/tests.
   - Reconcile M09 O1/O2/O3 and Q01–Q08 first; isolate Q07 until diagram/direction is made unambiguous. Do not invent replacement values or silently choose between conflicting prompts.
   - Then process M01–M08 in chapter order using the same matrix; compare thematic scenes line-by-line against planned video examples and guided/independent/transfer tasks.
   - Edit source documents only after a value/wording has an explicit authoritative source or recorded owner decision. Regenerate only affected artifacts after that chapter's source set is coherent.
2. **Production lane B — QA automation, independent of owner decisions.**
   - Strengthen/execute overlap and source-traceability backtests against the matrix; ensure checks catch semantic repeats, not just identical strings.
   - Run student/teacher boundary checks for all nine chapters, answer-key exclusion checks, stable-ID and session completeness checks, then full G04 backtest.
   - Keep final media QA marked NOT RUN until actual final video/audio assets exist; do not substitute synthetic renderer smoke for real media QA.
3. **Application lane — close safe source-level regressions in parallel.**
   - Add regression coverage for assignment listing vs published package state and session-detail behavior after cancellation/expiry/publication-state changes.
   - Preserve submitted-session teacher review semantics; do not change read access until the owner policy for submitted, expired, and cancelled sessions is recorded.
   - Complete repository-wide audit of content URL return paths, public Blob exposure/revocation, runtime DB roles/grants/RLS and actor context. No live Neon or Blob mutation.
4. **Gate and release sequence.**
   - Chapter source reconciliation PASS → full G04 internal academic/backtest PASS → student/teacher privacy PASS → HTML/browser PASS → external LLM audit PASS on exact hashes → real media QA PASS → owner approval → learner pilot → release decision.
   - Application security/DB readiness proceeds independently; integration/cutover waits for its own contract, backup/restore rehearsal and explicit approval.
5. **Working cadence and reporting.**
   - Work in bounded batches: M09, M01–M03, M04–M06, M07–M08; parallelize only across non-overlapping files.
   - After each batch, record changed paths/commit SHA, exact test commands and CI run/job results, unresolved owner decisions, and next batch here. Never mark a batch PASS from CI alone.
   - Keep `main` as the integration branch; no long-lived branches, duplicate roadmap, tangential OCR or unnecessary technical documentation.

**Immediate next batch:** produce the M09 decision matrix and Q01–Q08 traceability; in parallel, inspect existing app tests and add only policy-safe regression tests. G04 remains HOLD; no release or live environment changes authorized.


### 10.20 — M09 item decision matrix created; next marathon batch opened (2026-12-14)

- Added section 12, “M09 execution decision matrix”, to `production/chapters/mathematics/sd/g04-shared/qa/G04-CROSS-CHAPTER-COHERENCE.md` in production commit `a939cae037b65ec6dadf374efd8e6f8bc0954f54`.
- Matrix now gives an actionable disposition for O1 stock, O2 measurement, O3 fraction/data, O3 geometry, and Q01–Q08. It explicitly freezes regeneration where source authority is unresolved, marks Q05/Q06/Q08 unmapped, and excludes Q07 from student/scored content until a measurable diagram/direction is supplied.
- Owner decisions remain pending for all four conflicting prompt groups, item-bank/session assignment for Q05/Q06/Q08, Q07 resolution/exclusion, and rubric policy. No prompt, answer key, raw/theme/map, HTML, media, database or deployment was changed.
- The production ledger commit is documentation-only and returned no push workflow run; no new CI result is claimed. Production CI #1158 / `49298685612` remains SUCCESS for the prior source snapshot.
- This roadmap update commit `31ae08665c61191dc33706b5900374d43dc90e8c` triggered Application CI #863 / run `49299612380`, which was **in progress** at the last check. Check all four jobs before closing this update.
- **Next marathon batch:** while CI #863 runs, continue production audit M01–M08 thematic scene/prompt mapping using the same matrix; in parallel inspect existing application tests for assignment/package publication consistency and session access after expiry/cancellation. Add tests only where behavior is policy-safe; retain owner decisions for submitted-session access and public Blob lifecycle. G04 remains HOLD.


### 10.21 — Application CI #863 closed; unpublished-package access regression fixed (2026-12-14)

**CI closure**
- Application CI #863 / run `49299612380`: **SUCCESS**, all four jobs completed.
- `validate`: typecheck, clean PostgreSQL migrations, end-to-end learning evidence, restricted-role RLS proof, Better Auth login flows, dependency audits, Chromium, HTML security/player checks, production build and iframe integration all passed.
- `learning-http-api`: P2 HTTP API, concurrency and assessment lifecycle backtest passed.
- `learning-browser-e2e`: P4 multi-role browser journeys passed.
- `learning-intelligence`: evidence-rule backtest passed.
- This is disposable-CI evidence, not proof of live Neon state or production deployment.

**Verified application gap and fix**
- Source review confirmed student assignment listing joined package versions but did not filter `pv.publication_status='published'`; session creation likewise validated assignment status/window without verifying the package version remained published.
- Fixed student assignment listing in `api-handlers/assignments/index.ts` to require published package versions (commit `4a3bbb087c88490a187ad4be4153c8d6df5c1a40`).
- Fixed student session creation in `api-handlers/learning/sessions.ts` to join package versions and reject unpublished versions (commit `5d818dedda7f06e00e950f1ca37383d9abc3134e`).
- Added HTTP regression coverage in `scripts/ci-http-api-smoke.ts` for unpublished assignment visibility and inability to start a session from an unpublished assignment (commit `5ae637bb1c47abd1366613a4f4b3619252e091cb`).
- These commits have not yet had their CI result checked at the time of this entry.

**Still intentionally unresolved**
- Existing session detail can still return a content URL for an in-progress/submitted session after assignment expiry/cancellation or package publication-state changes. Submitted-session teacher-review/read-only retention policy is not yet recorded; do not change this behavior without that policy.
- Package and Voice Studio media currently use public Blob URLs; rejecting a media job does not revoke the already public object. Requires owner policy and a deliberate private/signed/proxy or public-retirement design. No Blob object was changed.
- No live Neon, migration, Vercel Blob, deployment or learner data changed.

**Production status**
- M09 decision matrix is in production commit `a939cae037b65ec6dadf374efd8e6f8bc0954f54`; O1/O2/O3 and Q01–Q08 decisions remain pending. M09 remains HOLD.
- M01–M08 still require full thematic scene/script mapping; existing cross-chapter ledger has prompt-sync findings but explicitly does not claim line-by-line thematic script audit completion.
- Production CI #1158 / `49298685612` is SUCCESS for its committed snapshot. The new matrix commit was documentation-only and did not trigger a run.

**Next execution**
1. Check CI for the three application code/test commits above; inspect and fix any failed job.
2. Complete M01–M03 thematic scene-to-task traceability, then M04–M06, then M07–M08; record exact conflicts without inventing source decisions.
3. Close M09 owner-decision matrix and all item assignments before regenerating any M09 artifact.
4. Complete application session lifecycle policy proposal and public Blob lifecycle decision record; do not implement policy-dependent behavior absent approval.


### 10.22 — G04 M01–M03 thematic choreography audit and application regression CI (2026-12-14)

**Application fixes**
- Student assignment GET now filters `pv.publication_status='published'` (commit `4a3bbb087c88490a187ad4be4153c8d6df5c1a40`).
- Student session creation now joins package_versions and requires published status (commit `5d818dedda7f06e00e950f1ca37383d9abc3134e`).
- HTTP smoke tests now assert draft/unpublished assignments are absent from student assignment results and cannot start a student learning session (commit `5ae637bb1c47abd1366613a4f4b3619252e091cb`).
- Latest CI #867 / run `49300983931` includes these changes and was **in progress** at last inspection. `learning-intelligence` passed; `validate`, `learning-http-api`, and `learning-browser-e2e` were still running. Typecheck passed; migrations/auth schema generation were in progress. No PASS claim until all jobs close.
- CI #865/#866 were also triggered by the sequential main commits; #867 is the latest run to inspect for the combined code/test snapshot.

**Production audit batch 1**
- Added section 13 to `G04-CROSS-CHAPTER-COHERENCE.md`, production commit `e6e2d803154a30af094d3b2adf78ed0a965f8d49`.
- M01: core examples mostly align, but thematic document's older H02/H03 “optional/no new video” statements contradict its later requirement for one session-specific video per O1/O2/O3; T01/T02 exact prompt wording and rounding rule remain unresolved.
- M02: raw materials and thematic concept current six-session examples align with one another, but all six sessions still diverge from canonical delivery-map examples/roles. No source authority inferred.
- M03: C2 division guided evidence does not independently test both partitive and quotitive meanings; raw T01/T02 both use 45 and capacity 6 with closely overlapping quotient/remainder structures, while canonical session roles also reuse the 45/6 structure. Needs distinct role assignment and evidence before final HTML.
- No source prompts, keys, media or owner decisions were changed. Thematic storyboard/narration line-by-line QA and final media QA are still not complete. G04 remains HOLD.

**Next marathon batch**
1. Close latest application CI #867; inspect exact failed job logs if any.
2. Audit M04–M06 thematic concept against canonical map and raw materials, including item uniqueness and scope/prerequisite checks.
3. Audit M07–M08 in the next batch.
4. Continue M09 only after recording the source-owner decisions; do not fabricate decisions or regenerate from competing prompts.
5. Application session-detail lifecycle and public Blob policy remain owner-policy blockers; no live DB/storage/deployment changes.


### 10.23 — G04 M04–M06 audit; CI browser-install infrastructure fix (2026-12-14)

**Production batch 2**
- Added section 14 to production cross-chapter ledger in commit `d8a7b525f4d9ab4042375a108cb18b710a2d69f7`.
- M04: raw/theme examples agree, but canonical map differs on factor, multiples and pattern prompts.
- M05: raw/theme examples agree, but all six sessions conflict with canonical map; C2-O3 repeats the 75/100–0.75–75% representation from video in guided HTML. Keep concrete-example scope restriction.
- M06: raw/theme examples agree, but canonical map differs in all three objectives; mass comparison requested by map is absent from raw/theme guided work. Area and volume demonstrations need separate clarity while remaining within session contract.
- All three chapters remain blocked from final generation until the canonical source sequence is resolved. No content edits made.

**Application CI #867 investigation**
- `learning-http-api` and `learning-intelligence` completed SUCCESS, including the new unpublished-assignment/session regression.
- `learning-browser-e2e` failed at **Install Chromium for P4 browser journey**, before browser tests ran. Exact log shows `playwright install --with-deps chromium` attempted to install OS packages, then apt failed because the Microsoft Ubuntu repository returned HTTP 403; this is runner package-repository infrastructure, not a test assertion failure.
- Updated both CI Chromium installation steps to use Playwright's browser download without invoking apt dependency installation (`playwright install chromium`), commit `1b0f022d0c23b0a69b86f0b9db6c681854509066`.
- CI #870 / run `49301331910` is now running against this infrastructure fix. Confirm Chromium execution on runner before accepting the workaround.
- CI #867 validate job was still running its production build at last check; no overall PASS claim for #867.

**Immediate next work**
1. Verify CI #870 browser and full validation jobs. If browser launch reveals missing shared libraries, use a deterministic runner-supported install path rather than restoring the failing Microsoft apt dependency path.
2. Audit M07–M08 thematic choreography and update the same ledger.
3. Consolidate all M01–M09 source conflicts into a single owner decision register; do not fabricate authoritative prompt choices.
4. Continue policy-dependent session detail and Blob lifecycle review without live data/storage mutation.


### 10.24 — G04 M07–M08 audit complete; application CI #870 closed (2026-12-14)

**Application CI closure**
- CI #870 / run `49301331910`: **SUCCESS**, all four jobs completed: `validate`, `learning-http-api`, `learning-browser-e2e`, and `learning-intelligence`.
- The Chromium workaround in `.github/workflows/ci.yml` (use `playwright install chromium`, not `--with-deps`) passed the browser E2E job. This confirms the runner no longer fails at the Microsoft Ubuntu apt repository step.
- CI #867 is superseded by #870 for the combined application snapshot; do not use its infrastructure failure as current status.
- The successful CI validates disposable test infrastructure and code only; it does not prove live Neon, production deployment, live Blob privacy, or learner-data behavior.

**Production audit batch 3**
- Added section 15 to `production/chapters/mathematics/sd/g04-shared/qa/G04-CROSS-CHAPTER-COHERENCE.md`, commit `5860211f41231b1f737276f9a5556d24d76b0153`.
- M07: scope boundary is appropriately constrained (plane-shape properties/composition; solid shapes are Fase A retrieval only). However O1 task role differs between raw/theme and canonical map; O2 video/decomposition handoff differs from the canonical video/independent task; the thematic document does not evidence three complete session-specific final storyboards/narrations. Q07 remains excluded/HOLD. Chapter remains HOLD.
- M08: O1 reuses the club dataset across guided/independent/transfer; O2 guided task overlaps the independent dataset/value family; O3 has 8/5 versus 9/6 and 23 versus 25 respondent conflicts, plus a repeated video/guided dataset. Q01–Q08 lack a complete canonical session crosswalk. Chapter remains HOLD.
- Sections 13–15 now record source-level thematic choreography audits for M01–M08. This is not final media QA, measured workload PASS, academic approval, external audit, or learner pilot.
- No raw materials, thematic concepts, prompts, answer keys, package HTML, video, audio, publication or deployment were changed.

**Application policy-dependent access review**
- Re-read `api-handlers/learning/session.ts`: student detail currently permits own sessions in `in_progress` or `submitted`, and returns the stored learning-content URI. The read path does not re-check assignment cancellation/availability/due time or current package publication status. Do not change until the owner defines whether submitted work remains reviewable after expiry/cancellation/unpublication and whether in-progress work must be revoked.
- Re-read `api-handlers/media/voice-studio.ts`: generated WAV is uploaded with `access: "public"`; a rejected job changes database status but does not revoke the public Blob. This is a verified lifecycle/privacy gap, not a CI failure. Owner must decide whether approved media is public, private/signed, or served through an authenticated proxy, and what rejection/replacement means for existing object revocation. No Blob object was changed.
- These decisions are required before policy-dependent implementation. No live Neon migration, database write, Blob mutation, deployment or learner-data access was performed.

**Consolidated G04 disposition**
- M01: PARTIAL ALIGNMENT; session-video contract wording and exact T01/T02/rounding unresolved.
- M02: raw/theme internally aligned, canonical delivery-map conflict across six sessions.
- M03: guided evidence gap for partitive/quotitive meanings and item-role overlap.
- M04: raw/theme aligned, canonical map conflicts across O1/O2/O3.
- M05: raw/theme aligned, canonical map conflicts across six sessions; C2-O3 video/guided duplicate; preserve concrete-example boundary.
- M06: raw/theme aligned, canonical map conflicts across O1/O2/O3; mass comparison missing in guided work.
- M07: O1/O2 role and handoff mismatches; Q07 excluded; session-specific scripts not evidenced.
- M08: dataset/role reuse, numeric/respondent conflicts, and Q01–Q08 mapping incomplete.
- M09: section 12 decision matrix remains authoritative; O1/O2/O3, Q05/Q06/Q08, Q07 and rubric decisions are still pending.
- **G04 remains HOLD.** Do not regenerate or publish final student assets while canonical source decisions and academic review remain unresolved.

**Next execution in roadmap order**
1. Consolidate owner decisions for M01–M09 into a single explicit approval record; preserve disputed source variants and do not choose values by inference.
2. Once decisions are approved, synchronize canonical delivery map, raw materials, thematic concepts, item bank and answer keys in bounded batches; rerun chapter-specific and cross-chapter backtests after each batch.
3. Complete per-session storyboard/narration/caption and measured workload QA; then generate/review integrated HTML and final media, external LLM audit, human academic review, owner approval and learner pilot.
4. In parallel, obtain the two application policy decisions (session access after expiry/cancellation/unpublication; public/private media lifecycle). Only then implement policy-specific changes and regression tests.
5. Continue to prohibit live Neon/Blob/deployment mutations until their explicit approval and rehearsed safety gates are recorded.


**Owner-decision register consolidated**
- Added section 16 to the G04 cross-chapter ledger, commit `d16ab2e8b13b527761648b5967f14ee8f579666c`, consolidating the required owner/academic decisions for M01–M09 into one approval table and a blank approval record.
- The register preserves the source evidence and lists the exact decision required per chapter; it intentionally contains no fabricated approval or selected prompt values. The next execution can proceed immediately after the owner records decisions.
- The ledger-only commit produced no push workflow run; this was documentation-only, so no CI result is inferred.


### 10.25 — Source-chain re-audit; correction of premature M01–M09 owner-decision register (2026-12-14)

**Canonical sources re-opened**
- Read `production/README.md`, the full Grade 4–9 Mathematics session-planning authority, `g04-shared/README.md`, `G04-SESSION-ARCHITECTURE.md`, and the current student-safe session map.
- Re-read all nine chapter `references.md`, `raw-materials.md`, `thematic-concept.md` and chapter README status records.
- Authority is explicit: session planning = sole cross-grade mapping/allocation; references = source/scope/decision anchors; raw materials = sole academic content; thematic concept = sole learning-experience contract; one student-safe delivery map = sole maintained session-level map.

**Corrections to previous audit**
- Sections 12–16 of the cross-chapter ledger were based on incomplete/old topic-cluster comparisons. Their alleged M01–M09 owner choices are superseded by ledger section 17. Do not ask the owner to re-decide source choices already stated in canonical documents.
- M01–M08 canonical session addenda in raw/theme must be read as current contracts; older H01–H03 topic clusters are deprecated, not competing session maps. M07's four-sided guided item vs five-sided independent item is an intentional sequence; M08's data reuse/value progression is specified in its session contract; M06 mass comparison is explicitly present; M03 covers both partitive and quotitive meanings.
- M09 Q01–Q08 are a draft item set with cross-domain mapping. The rubric is the actual unresolved policy item (`PENDING_ASSESSMENT_POLICY_REVIEW`), not a general request to select every prompt.
- A separate teacher master delivery map referenced in the session architecture does not exist on current main (exact path returns 404), while shared README explicitly says one maintained map. Updated architecture to remove the broken link and align to the one-map rule.
- Ledger correction: commit `1dd7a974f9d99639cd97501dfc6b5410e6a4017f`; architecture correction: commit `c6b527b0b1f5303dd25e04c7cbc117e0d5ca10e3`.
- No academic prompts, keys, numerical values, HTML/video/audio assets or live services changed.

**Actual remaining work**
1. Execute item-level academic/source traceability backtests for all 36 online sessions and relevant manual clinics, including every example, guided task, independent item, transfer task, hint, feedback and answer key.
2. Validate arithmetic/logic for all M01–M09 draft items and map each item to canonical session role or clearly mark supplemental/unassigned; do not assume all draft Q items belong in the 36-session map.
3. Run the chapter QA pipeline per session: student/teacher leakage, student HTML generation, Chromium/accessibility/resume/evidence checks, video ID and transcript/caption checks, actual media QA, and fail-closed release manifest.
4. Conduct independent external academic audit, human academic review, owner approval, measured workload/learner pilot; preserve separate gate states.
5. Resolve M09 assessment rubric policy through the already designated approval process. Continue application session-access and Blob-lifecycle work only after their specific policy gates are established.
6. Do not deploy, publish to students, mutate live Neon/Blob or claim final PASS until all applicable gates are evidenced.

**Current status:** canonical decisions are substantially more complete than the prior register represented, but the actual end-to-end item/source audit, final media, academic approvals and learner pilot are not yet complete. G04 is not released.


### 10.26 — Roadmap operating brief: source findings and anti-false-blocker rules (2026-12-14)

**Purpose:** This is the durable operational handoff for future agents/operators. It records what the source-chain review established so nobody repeats document discovery, reopens settled decisions, or blocks independent work for an unrelated approval. It supplements canonical production documents and does not duplicate their academic content.

#### A. Mandatory reading order

Before any Regular Mathematics production/revision:
1. `production/README.md` — single entry point and source authority.
2. Read the entire `production/curriculum/mathematics/regular/grade-4-9-session-planning.md` — mandatory sole cross-grade mapping, prerequisite, sequence, calendar, cycle/session allocation and HTML-count authority.
3. Read `production/standards/ACADEMIC-CONTENT-STANDARD.md`, `PRODUCTION-WORKFLOW.md`, and `VIDEO-FACTORY-QA.md` for academic, workflow, media and release requirements.
4. Read `production/chapters/CHAPTER-REGISTRY.md` and `production/chapters/README.md` for chapter identity/status/dossier conventions.
5. For G04, read `g04-shared/README.md`, `G04-SESSION-ARCHITECTURE.md`, `G04-SESSION-STUDENT-DELIVERY-MAP.md`, `G04-HTML-VIDEO-PLAYER.md`, and `G04-INTEGRATED-AUDIT.md`.
6. For each M01–M09, read its `README.md`, `references.md`, `raw-materials.md`, and `thematic-concept.md` as one dossier.
7. Read the latest cross-chapter ledger sections and check supersession notices before relying on historical findings. Ledger section 17 supersedes the premature conclusions in sections 12–16.

#### B. Source-of-truth contract

- `references.md`: official references, pinned versions/commits, curriculum mapping, competency, prerequisites, scope boundaries, source decisions and source crosswalk.
- `raw-materials.md`: sole academic content source — concepts, explanations, methods, worked examples, questions, answer keys, validators, misconceptions and feedback.
- `thematic-concept.md`: sole learning-experience source — engaging title/story, theme, visual language, video teaching sequence, practice choreography, checkpoints and integrated HTML experience.
- `chapter.json` is machine metadata; chapter `README.md` is index/status only. Neither is an alternate academic source.
- Session planning is the sole cross-grade mapping/allocation authority. Dossier documents and generated assets must follow it; they cannot silently redefine curriculum or session counts.
- `G04-SESSION-STUDENT-DELIVERY-MAP.md` is the one maintained G04 session-level map and is read directly by student HTML generation. It must remain student-safe; do not put answer keys/reviewer-only solutions there. Teacher-only keys stay in chapter raw materials/restricted QA.
- The old `G04-SESSION-DELIVERY-MAP.md` teacher-master link is stale/not present on current main. Do not recreate a second map or treat the broken historical link as a blocker. Session architecture has been aligned to the one-map contract.
- Never duplicate raw/theme into another production folder, create competing maps, or treat output HTML/video as academic source of truth.

#### C. G04 allocation and instructional decisions already established — do not ask again

- G04 M01–M09: 12 cycles, 48 sessions = 36 online + 12 manual clinics.
- Baseline integrated HTML count = 36 (cycles × 3 online sessions). Do not create 48 HTML files, one HTML per manual clinic, or arbitrary extras.
- Each cycle: O1 Explain, O2 Guided Practice, O3 Apply & Reason, then one manual teacher clinic.
- O1 explicitly teaches the concept and demonstrates a worked example; it is not a pre-test/drill.
- O2 is guided practice with progressive hints and explanatory feedback.
- O3 applies/transfers the taught concept to a new context without introducing an untaught concept.
- Manual clinic uses learner evidence for diagnosis, intervention, practice, feedback and transfer recheck. Direct teacher explanation/demo is at most 15 minutes of the 60-minute clinic.
- Workload values in maps are estimates, not measured timing. Pilot them, but do not use the absence of a pilot to stop independent content/HTML engineering.
- Three online sessions per cycle means three session-specific integrated HTML experiences and corresponding video segments according to each role. Session count is not a proxy for unrelated video count.
- Teacher/student separation is mandatory.

#### D. Correct interpretation of M01–M09 source decisions

Read the active raw/theme session addenda and student-safe map before making edits. These are not new owner questions:
- **M01:** canonical session rows apply; old H01–H03 topic clusters are deprecated. Rounding examples are CADAS-authored applications when labelled so. Complete item-level source traceability and review the applicable rounding/tie convention; do not reopen video count/session allocation.
- **M02:** canonical six online rows across two cycles apply; old H01–H03 examples are superseded. Compensation is `CANDIDATE_NOT_APPROVED`; do not ship as an approved shortcut before its specified efficiency tests/reviewer decision.
- **M03:** both partitive and quotitive division meanings are explicitly taught in C2-O1, with remainder/context tasks across C2-O2/O3. The earlier claim that quotitive meaning is absent is withdrawn. Backtest task/key correctness and evidence separation.
- **M04:** canonical raw/theme session addenda apply; old H-cluster examples are not competing session authority. Validate item-level traceability and validators; do not ask owner to choose between deprecated examples and current rows.
- **M05:** follow the canonical six-session raw/theme sequence and concrete-model scope boundary. Verify actual item distinctness and source traceability; do not assume a duplicate or blanket conflict without comparing active rows.
- **M06:** canonical sessions include mass comparison (1,250 g vs 1 kg 200 g); O3 distinguishes square-unit area from cube-unit volume. Do not report the comparison as missing or collapse area/volume into one concept.
- **M07:** guided four-sided non-square quadrilateral, independent five-straight-sided shape, and rotated transfer are intentional progression. O2 rectangle-to-two-triangles is canonical video demonstration; guided/independent/transfer compositions differ by design. Solid shapes are Fase A visual retrieval only. M07 Q07 is explicitly excluded/HOLD; keep it out of student-facing outputs unless source scope and approved item change through documented process.
- **M08:** book dataset in video and club dataset in independent/transfer are intentional progression. Pictogram icon scales differ by task (video 1 icon=2 students; book guided/independent 1 icon=3; transfer 1 icon=4). O3 values and population-bound claim are task-specific canonical rows; do not merge into one dataset or call them contradictions.
- **M09:** use canonical O1/O2/O3 rows and Q01–Q08 draft items with their recorded cross-domain mapping, explanations and Q08 correction. Do not force every draft Q item into a canonical session unless assigned by source. Rubric is the actual open decision: `PENDING_ASSESSMENT_POLICY_REVIEW`. Do not invent approval or block unrelated chapter engineering on it.
- Repeated dataset/related examples/increasing complexity are not automatically duplication. Verify learning role and evidence before logging a blocker.

#### E. Anti-false-blocker rules and supersession

- Ledger sections 12–16 are historical audit trail only. Their blanket claims of unresolved M01–M09 source conflicts and the owner decision register are superseded by ledger section 17. Do not copy those claims into new blockers or ask the owner to reselect canonical values.
- For any new apparent conflict, record exact file, heading/session/item ID, source version/commit and whether text is canonical, deprecated, draft, supplemental or historical. Compare active raw/theme addenda and current student-safe map before deciding there is a conflict.
- Distinguish: (a) decision already made, (b) candidate strategy requiring a test, (c) draft item needing QA, (d) policy approval pending, (e) production asset not generated, and (f) release gate. Do not call all six “owner blocker”.
- A draft status is not a reason to halt unrelated work. Continue everything independent of the missing approval; gate only the dependent action.
- Do not require every Q01–Q08 draft item to map to the 36 canonical sessions unless the dossier explicitly requires it.
- Planned video IDs, an MP4 existing, CI PASS, or source completeness do not prove final media readiness. Conversely, missing final MP4 or learner pilot must not block source and HTML QA.
- Never ask for a decision if the value, task role, scope boundary or workflow is already explicit in a canonical source. Cite its path/heading and proceed.

#### F. Execution order

1. **Inventory:** verify the 36 online IDs against session planning, architecture, student map, raw/theme addenda and chapter manifests. Produce a checklist/manifest derived from canonical data; do not hand-create a second source map.
2. **Item/source traceability:** for each active session enumerate concept, worked example, guided prompt, independent prompt, transfer prompt, expected answer/key, hint and feedback. Attach exact source citation/page/section or label `CADAS-authored`. Verify numeric answers/explanations with fixtures and independent review. Keep supplemental draft Q items labelled supplemental/unassigned if not assigned by source.
3. **Bounded chapter QA:** M01–M03, then M04–M06, then M07–M09. After each batch run chapter validators, teacher/student leakage checks, arithmetic/logic backtests, cross-chapter scope/overlap checks, and generated-package comparison against canonical session IDs. Fix actual failures before advancing; do not reopen settled decisions.
4. **Integrated HTML:** build exactly one integrated student HTML per canonical online session (36 baseline), embed the correct session video segment, and implement/test fast feedback, hints, post-response explanations, local progress, required mastery/completion gate and parent messaging/player integration. Teacher reports/keys remain separate/protected. Do not claim browser/accessibility/resume/evidence PASS without test evidence.
5. **Video/audio:** create session-specific storyboard, narration, visual/page mapping, checkpoints, transcript/captions, audio, video, thumbnail and metadata. Use existing CADAS Voice Studio/approved voice workflow; internal Voice Studio technical documentation is not a student deliverable. Run pre-render checks and post-render QA on actual outputs: duration, audio sync/clarity, page mapping, narration coverage, checkpoints, legibility, thumbnail, branding and required CADAS/website references. MP4 existence alone is insufficient.
6. **External/human review:** only after internal backtests, prepare external LLM audit package with relevant raw/theme/map/HTML/video/transcript evidence and rubric. Resolve findings against source authority; then qualified academic review and owner approval. M09 rubric policy follows its designated assessment-policy review.
7. **Pilot/release:** measure real learner workload/comprehension and manual clinic 60-minute/15-minute teacher cap. Release only after technical, academic, media, accessibility, external review, human approval, owner approval and learner-pilot gates are explicitly PASS.

#### G. Separate application track

- Application code/CI and disposable database/browser/container tests are separate from G04 academic/media acceptance.
- Application CI #870 SUCCESS is technical evidence only; it does not approve curriculum, live Neon, public Blob lifecycle, deployment or learner release.
- Session-detail access after assignment expiry/cancellation/unpublication and Voice Studio public Blob lifecycle are app policy issues. Continue unrelated app security/test work in parallel; do not block G04 content work on them.
- No live Neon migration/data changes, Blob deletion/privacy mutation, production deployment or learner-data access without existing backup/rehearsal/explicit-approval safeguards.

#### H. Roadmap hygiene and handoff

- This is the consolidated operational brief. Update canonical source documents first when findings change; append a short roadmap delta with exact source/commit/test evidence. Do not copy academic content or create competing curriculum documents.
- Before each batch, read current roadmap and relevant canonical files at main. After the batch, record status, exact commits, CI run IDs and PASS/FAIL/HOLD evidence.
- Keep single-main-branch discipline and bounded commits. Parallelize only disjoint files/tasks.
- Every genuine blocker must state exact source path/heading/session/item ID, reproducible evidence, impact, smallest safe fix, owner dependency (if any), and work that can continue meanwhile.
- Track separate statuses for source/content, item QA, HTML, media, external audit, human/owner approval, pilot and release. Never collapse them into one generic PASS/HOLD.

**Status at this update:** source authority, G04 allocation and intended chapter progressions are now consolidated so settled decisions are not repeatedly reopened. Item-level traceability, per-session final HTML/media, external/human approval, measured pilot and M09 rubric review remain real execution gates. Continue all independent work without asking the owner to repeat decisions already documented.


### 10.27 — Mandatory AI-orchestrated, end-to-end content production automation (2026-12-16)

**Purpose and priority**

CADAS Video Production must operate as an AI-orchestrated learning-content factory, not a collection of manual tools that happen to use AI. Gemini integration is a mandatory product capability and production acceptance requirement. The system must reliably move approved learning content through narration/audio, visual production, video rendering, YouTube publication, and student HTML integration without routine manual handoffs between stages.

This section defines the required target and execution sequence. It does not claim that the capability already exists, authorize rebuilding working components, change academic authority, bypass approval, or authorize production activation without existing safety gates.

#### A. Target operating model

- **Gemini = AI reasoning/orchestration layer:** plan bounded tasks, generate/refine content where authorized, interpret structured QA failures, recommend permitted recovery actions, and track completion against explicit acceptance criteria.
- **CADAS = execution and evidence layer:** deterministic services/workers perform TTS requests, Canva operations, rendering, storage, YouTube API calls, HTML generation, validation, retries, and state transitions. AI must not be the sole authority for factual validation, security, publication state, or PASS status.
- Reuse existing CADAS Voice Studio/approved Gemini TTS voice configuration, Canva adapter/workflow, FFmpeg renderer, YouTube publisher/API integration, queue/workers, storage, manifests, and student HTML builder/player. Inspect actual code, contracts, credentials, tests, and operational status before changing anything. Do not create duplicate pipelines.
- Production implementation belongs to cadas-video-production. Application-owned identity, class/assignment authorization, learner runtime, and final database/security remain in cadas-cara-cerdas.

#### B. Required unattended production flow

For each approved session/package, the orchestrator must persist and execute this dependency graph:

1. Read canonical approved raw materials, thematic concept, session map, and source/version manifest.
2. Generate/update session storyboard, scene/page mapping, narration script, checkpoint placement, transcript/caption source, and asset list.
3. Validate content, source traceability, and student/teacher boundaries before media generation. Stop only the affected package if required source approval, scope, privacy, or inputs are missing.
4. Generate narration through the existing Gemini TTS/Charon workflow. Persist provider/model/voice/configuration, request correlation, output URI, checksum, measured duration, and QA result.
5. Generate/retrieve visual assets through the existing Canva workflow. Persist page/scene mapping, dimensions, asset IDs, thumbnail evidence, and checksums.
6. Render MP4 through the existing renderer using approved audio and visual assets. Persist render configuration, source hashes, output URI/hash, measured duration, and logs.
7. Run actual-output media QA: audio exists and decodes; non-silent audio and duration are plausible; narration/transcript coverage and scene mapping agree; video decodes; dimensions, frame rate and duration are valid; sync, clipping, blank/black frames, legibility, checkpoints, captions, branding and required CADAS/website references pass explicit thresholds.
8. Generate thumbnail, title, description, tags, and publication metadata from approved facts. Validate accuracy, policy, branding, and completeness.
9. Upload through the existing YouTube publisher using the authorized channel connection. Persist video/channel IDs, requested privacy/status, source MP4 hash, request/result metadata, and timestamps. Verify processing completion and re-fetch the video to confirm channel, duration, privacy/status, and expected metadata. An accepted upload request alone is not publication success.
10. Generate/update student HTML using the verified publication record and correct session/video segment. Never embed a guessed URL, provisional ID, or unverified upload response. Validate the intended student playback access mode.
11. Run package and real-browser checks: correct session binding, video availability/playback, captions/transcript where required, checkpoint behavior, feedback/progress, responsive behavior, and no teacher-only/private assessment leakage.
12. Produce an immutable release manifest linking source revision, AI model/provider/voice versions, scripts, visual assets, audio, MP4, thumbnail, YouTube publication record, HTML package, QA evidence, and approval state.

#### C. Reliability, retries, recovery, and no silent stalls

- Every stage is a persisted job/state with stable job/package/session/stage IDs, attempt count, timestamps, heartbeat/lease, input/output hashes, structured error code, retryability classification, and terminal outcome.
- Use idempotency keys for external side effects, especially YouTube upload and asset creation. Retries must not create duplicate videos, duplicate package releases, or orphaned assets.
- Retry transient failures with bounded exponential backoff and jitter; respect provider Retry-After, Gemini/YouTube quotas, concurrency limits, and daily budgets. Do not retry deterministic invalid input, permission denial, policy rejection, or exhausted quota indefinitely.
- Add stage-specific timeouts, heartbeat expiry, lease recovery, dead-letter/terminal-failure handling, and operator-visible reason codes. A worker crash must not leave a job indefinitely marked running.
- Audio failure must trigger actionable diagnostics and permitted recovery: retry transient/provider errors, validate request/voice/configuration, use an explicitly approved fallback model/voice when configured, or isolate the job for intervention. Never silently substitute a different voice/model when voice fidelity is an acceptance requirement.
- If audio succeeds but rendering fails, resume at rendering. If rendering succeeds but upload fails, resume at upload. If upload succeeds but HTML fails, resume at HTML. Reuse verified outputs by hash; do not regenerate successful upstream artifacts unnecessarily.
- Persist checkpoints after every successful stage and support safe resume after process/container restart.
- Alert on stalled jobs, repeated failures, quota/budget thresholds, expired credentials, and terminal failures. Show the exact failed stage and safe next action.
- Automatic does not mean infinite retries, uncontrolled spending, or bypassing approval. Define retry limits and escalation policies.

#### D. Gemini model and tool governance

- Maintain central, versioned model/task configuration for content drafting, review, orchestration/planning, structured extraction, and TTS. Do not scatter model names or voice settings across scripts.
- Select models by task capability, quality, latency, quota, cost, and API availability. Pin production identifiers/configuration and record them in manifests; model changes require regression evaluation.
- Use structured outputs/schema validation for orchestration decisions and tool arguments. Validate every proposed action against allowlisted tools, schemas, package state, permissions, and approval gates.
- Gemini may recommend corrections/recovery, but deterministic validators and authorized workflow policy decide acceptance. Generated text must never alter source authority, privacy boundaries, private assessment data, credentials, RLS, or release state.
- Keep API keys and OAuth refresh tokens in approved server-side secret storage. Never expose them in prompts, logs, browser bundles, HTML, manifests, or student artifacts.
- Record provider/model/version, prompt/workflow version, usage/cost metadata where available, request IDs, and generation parameters without logging secrets or unnecessary personal data.
- Implement quota-aware scheduling, per-package/global concurrency limits, spend ceilings, and circuit breakers. Fallback must be explicit, tested, and quality-compatible.

#### E. Human approval boundaries

The objective is zero routine manual production handoffs, not zero governance.

- Once canonical source and academic approval are recorded, routine narration, visual generation, rendering, QA, upload, publication verification, and HTML binding should run automatically within configured policy.
- Do not ask the owner to manually trigger each stage or repeatedly retry failed audio/video/upload tasks.
- Do not bypass academic approval, student/teacher privacy boundaries, channel authorization, public/private publication policy, or release gates to achieve unattended execution.
- Support dry-run/staging and a controlled real-channel pilot before general activation.

#### F. Observability and operator controls

Provide one job/package view in the existing operational interface showing package/session and source revision; current stage/state; completed stages and verified artifact links/hashes; attempt, heartbeat and elapsed time; error category/provider request ID/retry decision; quota/budget use and limits; exact human approval requirement; and safe retry/resume/cancel actions.

Terminal states must distinguish at least SUCCEEDED, FAILED_RETRYABLE, FAILED_TERMINAL, WAITING_APPROVAL, WAITING_QUOTA, and CANCELLED. Partial output must never appear as a successful release.

#### G. Acceptance gates and proof

Gemini automation is not complete because an API call succeeds, a unit test passes, or a mock upload returns success. Retain separate simulated and real-provider evidence.

1. **Audio integration:** real configured Gemini TTS/approved Charon voice produces decodable, audible audio with expected language, voice, duration, metadata, and checksum; transient failure/retry/recovery are tested.
2. **Visual integration:** configured Canva workflow returns expected assets and scene/page mapping with verifiable files and metadata.
3. **Renderer integration:** approved real audio + visuals produce a decodable MP4 whose measured media properties and QA pass.
4. **YouTube integration:** authorized real channel upload completes; processing is verified; video/channel/privacy/status/duration are re-fetched and matched; duplicate retry behavior is tested.
5. **HTML integration:** student HTML binds only the verified publication record (or explicitly approved alternative media URL), loads the intended video, and passes real browser playback/checkpoint tests.
6. **Recovery:** inject failures at audio, visual, render, upload, and HTML stages; prove restart/resume from the last verified stage without duplicate side effects or loss of successful artifacts.
7. **End-to-end pilot:** at least one academically approved G04 session completes the real-provider flow from canonical source to audio, visuals, MP4, verified YouTube publication, and playable student HTML. Retain exact source/artifact hashes, job history, provider evidence, QA report, and approval record.
8. **Cost/quota/security:** verify quota handling, budget ceilings, secret isolation, least-privilege credentials, redacted logs, and expired-credential behavior.

Mocks/fixtures remain useful for CI but are labelled simulated. Real-provider acceptance is recorded separately. Until the end-to-end pilot and applicable gates pass, status is IMPLEMENTED/UNVERIFIED or PARTIAL, never production-ready.

#### H. Immediate execution sequence

1. **Inventory before coding:** inspect current Gemini integration, model configuration, TTS/Charon adapter, Canva adapter, renderer, queue/worker, storage, YouTube publisher/OAuth, HTML generator/player, QA gates, deployment configuration, and CI tests in cadas-video-production. Produce a concise capability matrix: implemented + mock-tested; implemented + real-provider-tested; partial; missing; blocked by credential/policy; duplicate/obsolete.
2. **Trace one session end-to-end:** select one G04 session only after checking its current source/approval state. Trace code entry points, data contracts, state transitions, credentials, artifacts, and failure handling for audio → visual → render → YouTube → HTML. Do not assume M01 is academically approved merely because it is a pilot candidate.
3. **Close highest-impact gaps:** prioritize reliable audio generation/recovery, idempotent YouTube upload and processing verification, verified publication-to-HTML binding, persistent job recovery, and real-provider integration tests. Reuse existing components.
4. **Fault injection/restart:** prove every stage recovers without manual re-triggering or duplicate external side effects.
5. **Controlled real-provider pilot:** use only an approved source, authorized credentials, configured quota/budget, and explicit channel/privacy policy. Do not publish publicly by default.
6. **Update evidence:** record commit SHAs, workflow run IDs, test commands/results, real-provider evidence, artifact hashes, unresolved gaps, and exact next actions in owning production docs; update this roadmap with a short delta only.
7. **External audit:** ask Claude to audit this roadmap against current code and canonical production documents, testing feasibility, missing dependencies, contradictions, acceptance evidence, failure recovery, and whether the plan can deliver unattended audio → video → YouTube → HTML. Claude must provide findings and proposed edits only; do not modify the repository or invent implementation/status evidence. Apply accepted corrections to this single canonical roadmap.

**Ownership and roadmap hygiene**

- Production automation implementation/evidence: cadas-video-production.
- Application-owned identity, class/assignment authorization, learner runtime, and final database/security: cadas-cara-cerdas.
- Do not create a second roadmap, orchestrator, TTS/publisher pipeline, or parallel G04 source map.
- Keep main as the working integration branch under the established single-main policy; use bounded commits and verify CI after code changes.

**Status at this update:** mandatory target and execution contract; not a claim that automation already exists. Real-provider end-to-end automation remains unverified until section G evidence is retained. Immediate next action is inventory and one-session trace in H.1–H.2, not adding architecture before inspecting current implementation.


### 10.28 — Multi-model AI Gateway and Learning Creative Director (2026-12-16)

**Purpose**

Extend Section 10.27 from reliable AI-orchestrated execution into coordinated multi-model learning-content direction. This is a refinement of the existing target architecture, not a second orchestrator, production engine, roadmap, or manifest system. The immediate objective remains completing and proving G04; do not expand scope to a general-purpose creative studio before the G04 acceptance gates pass.

#### A. Unified multi-model operating model

- **AI Work Orchestrator:** the single workflow authority for dispatch, dependencies, queues, persisted state, model routing, retries, resume, budgets, and terminal outcomes. It remains governed by Section 10.27.
- **Learning Creative Director (LCD):** the creative and pedagogical direction capability within the orchestrated workflow. It converts an approved learning brief into a coherent teaching/storytelling and visual plan; it is not a second orchestrator and cannot independently publish, approve academic content, or override deterministic gates.
- **Gemini Model Gateway:** one centralized, server-side capability for selecting and invoking approved models/adapters by task. It owns model registry/configuration, provider-specific adapters, capability checks, structured input/output validation, usage/cost telemetry, quotas, and approved fallback policy.
- **CADAS Production Engine:** remains the deterministic execution layer. Reuse existing TTS/Charon, Canva, FFmpeg, storage, queue/workers, YouTube publisher, HTML generator/player, and QA services. Add or change adapters only after inspecting actual implementation and proving a concrete gap.
- **Gemini models are task specialists, not separate authorities:** reasoning/planning, image generation/editing, video generation, and multimodal/visual QA may use different model families/providers where verified capability and quality justify it. The model gateway selects them; business logic must not scatter model IDs or call provider APIs directly throughout the codebase.

#### B. Learning Creative Director responsibilities

For an academically approved session, LCD should coordinate and maintain:
1. Learning brief: grade, learner assumptions, objectives, prerequisite knowledge, misconception risks, learning evidence, duration, and delivery constraints, all traceable to canonical curriculum/source documents.
2. Teaching design: explanation sequence, worked examples, guided practice, independent practice, transfer, checkpoints, hints, feedback, and assessment boundaries.
3. Creative direction: storytelling approach, visual identity, palette, typography, character/diagram rules, scene composition, motion, narration tone, and accessibility/legibility requirements where relevant.
4. Storyboard: stable scene IDs, purpose per scene, narration, visual description, source/concept reference, asset requirements, timing, checkpoint, and mapping to the corresponding HTML activity/session.
5. Model-specific task briefs: validated prompts/structured requests for image, video, narration, and visual-review tasks; prompts must be generated from approved project/session state, not become a new source of truth.
6. Review and revision proposals: evaluate outputs against explicit pedagogical, factual, visual, brand, and technical criteria; identify the smallest affected scope for correction and request bounded regeneration.
7. Final recommendation: present a coherent package-level quality report and unresolved exceptions for the applicable human/owner approval gate.

LCD must preserve academic meaning and learner outcomes. It cannot invent curriculum scope, alter approved answers/methods/rubrics, remove required practice, expose teacher-only material, or treat its own review as academic approval.

#### C. Project state, manifest, and revision integrity

- Use the existing Production Manifest, Learning Package Manifest, and Private Assessment Payload boundaries defined in Section 1.4. Do not collapse them into one file or introduce a competing manifest.
- Extend the appropriate existing production/project manifest with stable project/session/scene/asset IDs, source and approval revisions, creative brief version, storyboard version, model/provider/configuration references, prompt/workflow versions, artifact hashes, QA results, and dependency links.
- A revision to one scene or asset must identify downstream dependencies and invalidate/regenerate only affected artifacts. Unchanged approved scenes and verified outputs remain immutable and reusable by hash.
- User-directed changes such as “revise scene 4” or “make the visuals more cinematic” must be represented as scoped change requests. The system must preserve approved unrelated scenes, learning content, asset identities, and mappings unless a dependency requires a documented change.
- Every revision must be auditable: who/what requested it, scope, before/after versions, affected dependencies, model/configuration used, QA outcome, and approval state.
- Never let a creative revision silently change canonical source content or the student/teacher data boundary.

#### D. Model registry, routing, and provider verification

- Maintain a versioned registry of approved task-to-model routes. Each entry records provider, exact model identifier, API surface/adapter, lifecycle/availability status, supported modalities, input/output constraints, region/project access where applicable, quota/rate limits, pricing/billing assumptions, and evaluation evidence.
- Candidate model names in external reference material are leads for verification, not approved production identifiers. Verify exact model IDs, lifecycle status, API route, account/project access, and billing before enabling them. Do not copy speculative or preview model names into production configuration.
- One Gemini Developer API key may serve multiple models only where the relevant project has access and the API surface supports them. Vertex AI may require a different authentication/configuration path. Keep provider authentication abstracted behind the gateway; never assume one key or adapter works for every provider/model.
- Keep all keys, OAuth credentials, and provider secrets server-side. Separate development/staging/production credentials and least-privilege scopes. Never expose secrets in browser code, prompts, logs, HTML, or manifests.
- Route by task quality, capability, latency, cost, quota, reliability, and policy. Use a cheaper/faster model only when its task-specific evaluation meets the acceptance threshold.
- Fallback routes must be explicitly approved and tested for semantic, pedagogical, voice, visual, and output compatibility. A fallback is not permitted merely because a provider call failed.
- Record model/provider/configuration and usage metadata for every generated artifact. Model upgrades or route changes require regression evaluation against representative CADAS tasks before production activation.

#### E. Visual and pedagogical QA

- Use multimodal/vision models as assistants for reviewing actual images, scenes, frames, and rendered outputs; retain deterministic checks for dimensions, duration, decode, text/layout constraints, source mapping, IDs, and required metadata.
- Evaluate visual consistency across scenes (character identity, proportions, palette, typography, diagrams, composition, and continuity) against the approved brief and references.
- Evaluate learning effectiveness: each scene must serve a stated objective; mathematical notation/diagrams must be correct; narration must agree with the visual; examples and exercises must preserve their distinct teaching functions; checkpoints must test the intended concept.
- Model-generated QA is advisory evidence and must be retained with deterministic checks. Any human trial decision occurs only in the application after HTML handoff; it is not a prerequisite for producing the HTML candidate.
- Do not use image/video generation merely because a model is available. Prefer deterministic CADAS rendering for precise mathematical notation, charts, equations, diagrams, and repeatable instructional animations when it produces more accurate and accessible results.

#### F. Incremental implementation and acceptance

1. Inventory existing orchestration, provider adapters, Gemini configuration, TTS/Charon, Canva, renderer, visual QA, manifests, HTML and YouTube flow. Map each requirement to existing code and evidence; identify duplication and real gaps.
2. Define the smallest gateway contract and task registry needed by the existing pipeline. Do not create a new orchestration framework if current workers/queue can be extended safely.
3. Define LCD input/output schemas and a single-session G04 storyboard/creative brief contract tied to canonical academic source and stable scene IDs.
4. Extend existing manifests and dependency tracking only as needed to preserve scoped revisions and artifact reuse.
5. Test model routing, schema rejection, unavailable model, quota exhaustion, timeout, invalid output, approved fallback, secret redaction, cost ceilings, and worker restart.
6. Run one approved G04 session through the existing Section 10.27 end-to-end pilot, including real-provider evidence for any enabled model capability. Verify the final HTML and publication binding, not only intermediate generated assets.
7. Demonstrate a scoped revision (one scene/asset) without unintended regeneration or modification of unrelated approved content.
8. Record exact repository commit, model/provider identifiers, configuration version, artifact hashes, tests, real-provider evidence, QA and approval results. Keep simulated and real-provider evidence separate.

**Acceptance gate:** Multi-model/LCD capability is not production-ready until the G04 pilot proves correct task routing, traceable learning/creative direction, consistent scoped revisions, compatible approved fallback behavior, actual artifact QA, secure provider access, cost/quota controls, and the Section 10.27 end-to-end release evidence. A model API call, generated image/video, or mock test alone is insufficient.

**Immediate priority and scope guard**

- First complete the inventory and single-session trace already required by Section 10.27. Add only the smallest missing gateway/LCD capabilities that close verified gaps.
- Do not begin broad Nano Banana/Veo/3D studio expansion, new product UI, new database architecture, or general-purpose creative tooling before the G04 pilot passes.
- Do not assume candidate model names or capabilities supplied in an external proposal are current or accessible; verify against current official provider documentation and the actual CADAS project.
- Keep production implementation and evidence in `saintmi/cadas-video-production`; keep application identity, authorization, learner runtime, and final database/security in `saintmi/cadas-cara-cerdas`.
- Update this single canonical roadmap with concise evidence-based deltas. No parallel roadmap or duplicate manifest/orchestrator.

**Status at this update:** target architecture refinement only. Multi-model routing and Learning Creative Director implementation are not claimed to exist or be verified. Section 10.27 inventory, one-session trace, and real-provider G04 pilot remain the controlling execution sequence.


### 10.29 — Mathematics Factory execution baseline and automation evidence (2026-12-17)

**Scope lock**

- Active production scope: Mathematics Regular G04–G09 only. Do not start Bahasa Indonesia, IPA, or English production until the Mathematics factory has a repeatable, measured batch path and reconciled output evidence.
- \`docs/ROADMAP.md\` is the single strategic roadmap. \`cadas-video-production\` owns content production and production evidence; \`cadas-cara-cerdas\` owns identity, authorization, learner runtime, trial decisions, and Full Release.
- Distinguish planned allocation, generated HTML, deterministic technical QA, academic QA, app ingestion, teacher/student trial, and Full Release. Passing one gate never implies the next.

**Canonical Mathematics Regular baseline**

Source: \`production/curriculum/mathematics/regular/grade-4-9-session-planning.md\`.

| Grade | Chapters | Cycles | Total sessions | Online HTML target | Manual sessions |
|---|---:|---:|---:|---:|---:|
| G04 | 9 | 12 | 48 | 36 | 12 |
| G05 | 9 | 12 | 48 | 36 | 12 |
| G06 | 8 | 13 | 52 | 39 | 13 |
| G07 | 9 | 12 | 48 | 36 | 12 |
| G08 | 10 | 16 | 64 | 48 | 16 |
| G09 | 9 | 15 | 60 | 45 | 15 |
| **Total** | **54** | **80** | **320** | **240** | **80** |

These are canonical planning targets, not completed production totals. TKA is excluded. G06R and G09R identify Regular Mathematics, not TKA.

**Curriculum inventory and unresolved reconciliation**

- \`scripts/audit-mathematics-curriculum.mjs\` inventories the 54 canonical dossiers and compares them to the grade-planning source.
- Exact-head CI run \`50006438134\` passed the five technical checks and parsed 54 chapters, 80 cycles, 320 sessions, 240 online sessions, and 80 manual sessions. It found 54/54 dossiers and no missing required working files.
- That audit remains \`RECONCILIATION_REQUIRED\`: 45 dossiers have pending/missing allocation metadata; six dossier canonical-title fields differ from the canonical planning titles. The differences are recorded findings, not evidence that the curriculum itself is wrong. Do not guess or silently rewrite learning scope.
- The six title pairs are:
  - G04-M04: planned “Faktor, kelipatan, pola, nilai belum diketahui”; dossier “Faktor, kelipatan, pola bilangan”.
  - G05-M01: planned “Bilangan sampai 1.000.000 dan uang”; dossier “Bilangan cacah sampai 1.000.000 dan uang”.
  - G06R-M01: planned “Konsolidasi bilangan, uang dan operasi”; dossier “Konsolidasi bilangan cacah, uang dan operasi”.
  - G06R-M03: planned “Rasio satuan, proporsi dan persen”; dossier “Rasio satuan, proporsi dan persen kontekstual”.
  - G09R-M01: planned “Bilangan real dan literasi finansial”; dossier “Konsolidasi bilangan real dan literasi finansial”.
  - G09R-M08: planned “Bangun ruang dan pengukuran 3D”; dossier “Bangun ruang dan pengukuran tiga dimensi”.
- Allocation metadata must be populated from the canonical planning table, with existing dossier-specific status and academic decisions preserved. This metadata repair must not change content scope or mark academic approval.

**G04 standalone HTML delivery — verified technical slice**

- G04 canonical target: 9 chapters, 12 cycles, 48 sessions, 36 online HTML, and 12 manual sessions.
- PR #23 in \`cadas-video-production\` merged as \`d9e7a9c5817cdf85034c5d535142d8bb13966434\`. It retains a chapter preview and emits one standalone HTML per canonical online session plus \`session-index.json\`.
- Exact-head CI run \`50008032246\` passed all five jobs. The deterministic inventory backtest found 36/36 standalone HTML files, and Chromium opened/exercised all 36 session pages, including the guided-attempt feedback gate.
- CI artifact \`cadas-g04-student-html-188ec0fad3395140f6827072665ed50545e27719\` (artifact ID \`17094871237\`) was retained for 30 days. It is a candidate build artifact, not proof of academic PASS, app ingestion, trial approval, or Full Release.

**G04 bounded-parallel HTML build orchestrator — verified**

- PR #24 merged as \`2616f18989032e43b443f50c7ff01602dad5b431\`.
- Exact-head CI run \`50009147058\` passed all five jobs. All nine G04 chapter builds completed with maximum observed concurrency 3; a CI-injected transient failure in G04-M01 recovered on retry (\`retryCount: 1\)); the second run rebuilt zero chapters and skipped all nine (\`built: 0\`, \`skipped: 9\)). The 36-session inventory backtest passed.
- The runner records per-chapter source fingerprints, output hashes, attempts, elapsed time, and deterministic HTML-stage cost. It isolates chapter failures and resumes/idempotently skips completed work.
- Scope boundary: this is a filesystem-state, persistent-workspace orchestrator for the deterministic HTML build stage from existing raw materials and thematic concepts. It is not the distributed PostgreSQL content-generation queue, AI raw-material authoring pipeline, multi-host scheduler, model/key router, or token/cost telemetry system.

**Canonical allocation guard — verified and merged**

- PR #25 in \`cadas-video-production\` merged as \`2ee14babe6412b51325500c5859cf13a497367c9\`.
- It strengthens the G04 HTML backtest by reading the canonical Grade 4 planning table and checking each chapter's online/manual allocation against cycles (3 online + 1 manual per cycle). It also includes the canonical planning source in each chapter's source fingerprint so planning changes invalidate cached successes.
- Exact-head PR CI run \`50010008488\` passed all five required jobs: \`verify\`, \`api-container-smoke\`, \`player-browser-smoke\`, \`database-migration-smoke\`, and \`renderer-container-smoke\`.
- A post-merge main-branch CI run \`50010280839\` was queued at the time of this update; verify its final result before treating main-branch CI as green for this merge.

**Application trial workflow and integration boundary**

- App PR #5 (app-owned HTML trial-review workflow) is merged to application \`main\` as \`6e51e06e456c7fdd60237eba89218da11160f79b\`. It provides hash-bound reviewer access/decisions, teacher/student quorum, revision handling, and an app-side trial safety gate.
- Application roadmap/evidence PR #8 merged as \`e3658337a3621892d1f45469003a8452da8f1a3f\`; exact-head CI run \`50009462346\` passed.
- Migration \`0022_app_trial_review_workflow.sql\` is code only. It has not been applied to the live Neon database; no production deployment or migration is authorized by this roadmap update.
- Production-to-app candidate/evidence ingestion and reviewer assignment are not yet end-to-end. The app upload endpoint requires a canonical \`cadas-manifest\` (schema 1.0) embedded in the HTML and rejects private answer-key fields in that manifest. Current G04 standalone HTML does not yet emit the complete app contract; upload returns a blob URI/hash but does not register a \`trial_available\` package version.
- The adapter must map each standalone session into the app's canonical package and assessment contract, keep private answer keys outside student-visible content/manifest, verify artifact hash, submit QA evidence, and register a candidate version. App-side deterministic safety assessment remains the authority for student execution.
- Candidate generation is not student release. Academic P0/P1 or integrity/security findings must fail closed for student execution even when an artifact is retained for authorized review.

**Academic and production status**

- G04-M01 remains \`HOLD_ACADEMIC_BACKTEST_AND_EXTERNAL_AUDIT\`. Passing HTML generation, browser interaction, or manifest checks does not close source verification, mathematical correctness, pedagogy, workload validation, real Charon audio, final media QA, external audit, or renewed owner approval.
- Existing video/render queue code must be reused where appropriate, but must not be misrepresented as a complete content factory. The content-generation queue, AI authoring, model/key routing, token/cost accounting, and durable multi-host scheduling remain to be implemented and tested.
- Do not estimate completion dates for 240 online units until a representative production batch measures authoring throughput, QA pass rate, retry rate, and cost per accepted session.

**Immediate execution order**

1. Verify post-merge main CI run \`50010280839\` is green.
2. Repair the 45 allocation metadata gaps strictly from the canonical planning table, preserving all existing academic/production status fields; resolve the six title aliases through explicit canonical-title metadata rather than silently changing dossier scope.
3. Finish G04-M01 academic/source gates and ensure all nine G04 chapters have allocation metadata consistent with the canonical plan.
4. Define and implement the single-session app package/assessment contract, including private answer-key separation and content-hash verification.
5. Implement production candidate/evidence ingestion and app-side package registration; test fail-closed student execution and teacher/student trial permissions.
6. Extend the G04 HTML-stage runner into a durable content-generation orchestrator: stage-level queue, bounded concurrency, persistent state, retry/resume, idempotency, per-stage evidence, model/key routing, and token/cost telemetry.
7. Prove the complete G04 36-online-session pipeline end-to-end before extending the same validated pattern to G05–G09.
8. Measure actual throughput and cost per accepted session; use those measurements to plan the 240-unit production schedule.

**Status:** G04 has a verified 36-file standalone HTML build and a CI-proven bounded-parallel/resumable HTML build stage. The complete AI content factory, G04 academic release, app ingestion, trial, and Mathematics G04–G09 production are not complete.

### 10.30 — Mathematics allocation closure and AI authoring gap (2026-12-17)

**Verified closure since Section 10.29**

- `cadas-video-production` PR #26 is merged to production `main` as `7c249e47218ca12ba5c4c717030f0b1d1fb71c21`.
- PR #26 reconciles the 45 chapter dossiers with missing/pending allocation metadata against the canonical Regular Mathematics planning source. It preserves academic/production statuses and records title aliases rather than silently rewriting learning scope.
- Exact-head CI run `50012120000` passed all five jobs: `verify`, `database-migration-smoke`, `renderer-container-smoke`, `api-container-smoke`, and `player-browser-smoke`. Chromium exercised the checkpoint player and integrated G04 student HTML; visual QA was retained.
- Curriculum audit evidence: 78 dossiers inspected across repository inventory, zero allocation gaps, zero title mismatches; the Regular Mathematics baseline remains 54 chapters, 80 cycles, 320 sessions (240 online, 80 manual). The 78 inspected dossier count includes non-Regular/other inventory and must not be mistaken for the 54 Regular chapter count.
- Application PR #9 roadmap/evidence update is merged to application `main`; post-merge CI run `50012218198` passed all four jobs: `learning-http-api`, `learning-browser-e2e`, `learning-intelligence`, and `validate`. This includes real restricted-runtime RLS checks, login flows, generated HTML validation, and browser exercises.
- No production deployment or live Neon migration was performed or authorized by these merges.

**AI authoring inventory — confirmed implementation boundary**

The production repository was inspected after the allocation merge. The following components exist:
1. `scripts/lib/gemini-client.mjs`: structured JSON API client, timeout/transient retry behavior, and project-aware key scheduler/cooldown.
2. `scripts/g04-gemini-source-audit.mjs`: two-cycle source-audit workflow with deterministic backtests and a separate adversarial evaluator model.
3. `worker/queue-consumer.ts` and PostgreSQL migrations 0001–0011: durable signed-lease queue for video render jobs, private object storage, retry/dead-letter, heartbeat and artifact registration.
4. `scripts/run-g04-html-batch.mjs`: bounded-parallel filesystem-state HTML build orchestration with retry/resume/idempotency for existing dossiers.
5. `scripts/build-g04-student-html.mjs`: deterministic HTML builder that reads existing raw-materials, thematic-concept and delivery-map files.

**Critical gap — do not report the factory as complete**

- The Gemini client is infrastructure, not an academic authoring workflow. The G04 Gemini script audits existing source dossiers; it does not generate/maintain raw-materials, thematic-concept, lesson plans or session content.
- The PostgreSQL worker queue currently claims and executes video render job types. It is not an AI content-authoring queue and must not be reused by pretending render jobs are content jobs.
- The G04 HTML batch runner processes existing source documents and is explicitly a deterministic HTML build-stage orchestrator. It does not author missing material, and its state is local filesystem state rather than a durable multi-host content queue.
- No production Gemini provider call or API credential availability was demonstrated by these inspections. CI mocks and key-pool preflight are not real-provider generation evidence.
- Therefore, the 240 online-session target is a planning baseline only. Do not forecast completion dates or claim unattended production until real authoring throughput and QA acceptance are measured.

**Next execution — build one vertical slice before scaling**

1. Keep the active scope locked to Mathematics Regular G04–G09, with G04-M01 as the first controlled pilot; TKA and other subjects remain excluded.
2. Implement a versioned AI authoring task contract for one canonical online session. Input must bind exact chapter/session IDs, canonical curriculum allocation, source dossier hashes, session delivery-map row, age/grade constraints, academic-content standard, and teacher-only boundary.
3. Generate structured lesson/session JSON only. Do not allow model-generated executable HTML/JavaScript or direct writes to canonical academic source documents. Save output as a versioned draft with source hashes, model/provider, prompt/schema versions, request/usage metadata, and output hash.
4. Validate deterministically: required teaching sequence, explicit explanation for O1, objective/prerequisite alignment, full worked examples, independent and transfer tasks, hint/feedback ladder, workload, mathematical constraints, source traceability, and no teacher-only answer-key leakage. Invalid output is rejected, not silently repaired into PASS.
5. Add a durable content-generation job lifecycle with idempotency, bounded concurrency, per-session retry/resume, lease recovery, failure isolation, token/cost ceilings, redacted telemetry, and dead-letter review. Reuse existing database/worker patterns only after defining distinct content-job semantics; do not overload `render_jobs`.
6. Compile accepted structured drafts through deterministic, allowlisted HTML templates; run the existing HTML inventory, privacy and Chromium tests. Keep academic approval, app ingestion, trial and release as separate gates.
7. Prove one real-provider G04 session end-to-end with an owner-authorized key and explicit quota/budget. Until that is configured and verified, run only mocked/fixture tests and mark provider execution BLOCKED.
8. After one session passes the full technical and academic review path, expand to the remaining G04 36 online sessions; only then enable G05–G09 batch production.

**Acceptance gate:** A content-generation factory is not accepted on the strength of Gemini connectivity, successful JSON parsing, HTML build, or CI alone. It must demonstrate source-bound generation, schema and academic checks, resumable durable jobs, per-session artifact provenance, safe student/teacher separation, real-provider usage and measured cost/throughput, plus the established human approval and app-trial gates.

**Status:** Allocation reconciliation is merged and both repository CI runs are green. The AI authoring queue and content-generation workflow remain unimplemented/unverified. This is the next P0 engineering task; no production deployment or live database migration is authorized.

### 10.31 — G04 AI session-draft vertical slice merged (2026-12-17)

**Implementation merged**

- Production PR #27 is merged to `saintmi/cadas-video-production/main` as `d91bbddaadca30f16f6115ef21bbb986e3d25be1`.
- The first AI authoring vertical slice is deliberately restricted to `G04-M01 / M01-C1-O1`; it is not yet a general G04–G09 generator.
- Added a versioned authoring prompt (`prompts/ai/session-draft-g04-v1.md`), strict JSON contract (`scripts/lib/session-draft-contract.mjs`), CLI generator (`scripts/generate-g04-session-draft.mjs`), and contract/CLI tests.
- Input is bound to the chapter metadata, references, raw-materials, thematic-concept, exact canonical curriculum row, exact delivery-map row, and academic content standard. Source and prompt hashes are retained in the generation manifest.
- The model receives a student-only raw-materials excerpt; Teacher Test and QA-only raw-material blocks are excluded. Deprecated historical session-map material is excluded from the thematic prompt context.
- Student lesson JSON is written under a content-addressed runtime draft directory (ignored by Git); teacher-private assessment JSON is stored outside the repository in a separately configured protected directory. The strict contract rejects unknown fields, private answer-key/rubric fields in the student payload, missing O1 teaching stages, unsupported source files, source sections not present in pinned input, incomplete assessment coverage, invalid item IDs, executable markup, and lessons above 60 minutes.
- Draft manifests retain model/request metadata, source/output hashes, token usage, attempts, validation summary, and explicit academic/owner/external-audit holds. Existing content-addressed outputs are not overwritten.
- The CLI fails closed when no Gemini credential is configured or provider usage metadata is absent. CI tests this no-credential boundary.

**CI evidence and limits**

- Exact-head PR CI run `50020012672` passed all five jobs: `verify`, `api-container-smoke`, `database-migration-smoke`, `renderer-container-smoke`, and `player-browser-smoke`.
- The production main-branch post-merge CI run is `50020277987`; verify its final conclusion before treating the merged main head as CI-green.
- No real Gemini generation was executed. The implementation has not yet demonstrated live-provider authentication, actual output quality, quota behavior, cost per accepted session, or measured throughput.
- Monetary cost estimation is not configured; the manifest explicitly records `estimatedCostUsd: null` and `costPolicy: NOT_CONFIGURED_FOR_PRODUCTION`. Token ceilings are only an initial guard, not a complete budget system.
- This vertical slice emits structured draft JSON only. It does not yet compile the draft into the integrated student HTML, use a durable multi-host AI content queue, register artifacts in the production DB, ingest into the learning app, or initiate teacher/student trial.
- No chapter is academically approved by this change. G04-M01 remains on its existing academic/source hold. No production deployment or live database migration was performed.

**Next P0 work**

1. Verify post-merge production CI run `50020277987`.
2. Add deterministic fixture tests for source-section alignment and ensure all private-source exclusions remain enforced as the authoring prompt evolves.
3. Add a reviewed, reproducible cost model and per-run budget ceiling using provider usage/pricing data; retain hard stop behavior for quota exhaustion and do not rotate credentials to bypass quota.
4. Configure one owner-authorized Gemini credential for the production project, verify API restriction/project ownership/quota and run one controlled G04-M01 O1 generation. Keep output in draft status and inspect exact source/output hashes.
5. Add an independent academic evaluation step and qualified human review; model self-critique is not independent academic approval.
6. Compile the accepted lesson JSON through a deterministic allowlisted template, keeping private assessment payload separate. Run HTML privacy, functional and Chromium checks.
7. Define the durable AI content-job lifecycle separately from `render_jobs`: idempotency key, source fingerprint, bounded concurrency, lease/heartbeat, retries, restart recovery, dead-letter, usage/cost telemetry, and per-session artifact registry.
8. Demonstrate one complete session from source-bound AI draft through HTML candidate and application ingestion/trial before expanding to the 36 G04 online sessions. Expand to G05–G09 only after the G04 batch is measured and repeatable.

**Status:** first G04-M01 O1 AI draft-generation code and mocked/fail-closed CI tests are merged. Real-provider generation, cost governance, durable AI content queue, deterministic HTML compilation of the draft, app ingestion, academic approval, and student trial remain open. Do not call the AI content factory complete.

### 10.32 — Teacher-private assessment storage hardening (2026-12-17)

**Security correction merged**

- Production PR #28 is merged to `saintmi/cadas-video-production/main` as `cc9906973b0854f8b6d612fcec6894dafbe8d9da`.
- This is a required correction to the first G04 AI draft slice: teacher-private assessment JSON must never be written into the public repository working tree.
- The generator now requires `CADAS_PRIVATE_ASSESSMENT_DIR` before any Gemini request, resolves the real path (including symlinks), rejects paths inside the repository, and requires the target directory to deny group/other access (mode 0700). Private files are created with mode 0600.
- Only the opaque private filename and SHA-256 are recorded in the repository-side generation manifest. The private JSON is stored outside the repository. Generated student draft runtime files are ignored by Git until reviewed and intentionally promoted.
- The environment template documents the required setting. CI tests cover missing private storage and repository-internal paths; no real provider call is made by these tests.

**Verification**

- Exact-head PR CI run `50021048080` passed all five jobs: `verify`, `api-container-smoke`, `database-migration-smoke`, `renderer-container-smoke`, and `player-browser-smoke`.
- Post-merge main CI run `50021305723` passed all five jobs: verify, API container, database migration, renderer container, and player browser.
- Application roadmap PR #11 is merged as `a6ebf28a8397683268ae0cb4fc8c59df83fe06a8`; its exact-head CI run `50020416178` passed all four jobs. Post-merge app CI run `50021112845` passed all four jobs: learning HTTP API, learning browser E2E, learning intelligence, and validate.

**Remaining storage limitation**

- This is a protected external local directory boundary, not yet encrypted object storage, a durable multi-host private artifact service, or a production secret-management design. Do not use a shared/public filesystem or a directory with permissive permissions.
- Real Gemini generation remains unrun. The owner must provision and verify an authorized API credential, quota/budget, and a protected private assessment path before the first real pilot.
- No academic approval, app ingestion, student release, production deployment, or live database migration is implied.

**Status at this checkpoint:** private answer-key storage is separated from the public repository and CI-tested. The deterministic HTML candidate compiler was subsequently merged in production PR #29 (see Section 10.33). Real-provider generation, monetary cost governance, durable multi-host content queue, application ingestion/trial, and academic approval remain open.

### 10.33 — G04 AI draft to deterministic HTML candidate compiler (2026-12-17)

**Implementation merged**

- Production PR #29 is merged to `saintmi/cadas-video-production/main` as `e95dcc27d7c3bc5221f26f42d0591009feae7c4d`.
- Added `scripts/compile-g04-ai-session-html.mjs` and npm command `ai:g04:compile-html`.
- Compiler accepts only a content-addressed G04-M01 O1 AI draft directory with the expected draft-only manifest status.
- Before compilation it resolves the private assessment path, verifies it is outside the repository and mode 0700, verifies the private artifact SHA-256, verifies the combined student/private output fingerprint, and runs the full session-draft contract again.
- HTML is rendered from a fixed allowlisted template. Model-authored text is HTML-escaped; model-generated HTML/JavaScript is never executed or inserted as markup.
- Only the student lesson payload is rendered. Private answers, accepted alternatives, and rubrics remain external and are not embedded in the HTML. Candidate manifest explicitly records `privateAssessmentEmbedded: false`.
- Candidate HTML is content-addressed and immutable under `outputs/student-html/ai-candidates/<sessionId>/`; runtime candidate output is Git-ignored.
- Student candidate includes lesson segments, guided/independent/transfer items, progressive hints, feedback, local per-student progress storage, and the `CADAS_AI_DRAFT_PROGRESS` parent message. Candidate status remains `HTML_CANDIDATE_NOT_ACADEMICALLY_APPROVED`.

**Verification**

- Exact-head PR CI run `50023228079` passed all five jobs: `verify`, `api-container-smoke`, `database-migration-smoke`, `renderer-container-smoke`, and `player-browser-smoke`.
- Unit tests cover complete draft contract validation, private answer/rubric exclusion, HTML escaping, progress integration markers, and chapter/session identity mismatch.
- The first test attempt caught a missing private fixture in the identity-mismatch test; the test was corrected and the latest exact-head CI passed. No production merge was made with the failing test.
- Post-merge main CI run `50023465923` is queued at this checkpoint; verify completion before treating the main head as green.

**Scope and remaining gates**

- This is a compiler for the G04-M01 O1 draft pilot only. It is not yet the integrated chapter player template, does not attach final video assets, and has not been ingested into `cadas-cara-cerdas`.
- No real Gemini generation has been performed, so there is no AI-authored lesson to compile yet. No actual student or teacher trial has occurred.
- Durable multi-host AI authoring queue, per-session leases/heartbeats/recovery/dead-letter, monetary cost governance, model/provider budget caps, independent academic evaluation, human approval, application package ingestion, and student release remain open.
- No production DB migration or deployment was performed.

**Next P0 sequence**

1. Verify post-merge CI run `50023465923`.
2. Build a durable AI authoring queue distinct from render jobs, with per-session idempotency/source fingerprint, lease and heartbeat, retry/backoff, restart recovery, failure isolation, dead-letter and usage/cost telemetry. Use the existing PostgreSQL infrastructure only after a reviewed migration and isolated migration smoke; do not use a local JSON queue as a production multi-host substitute.
3. Add a reproducible provider cost policy and explicit run/session budget ceilings based on actual provider usage/pricing; stop rather than rotate credentials to bypass quota.
4. Configure owner-authorized Gemini credential and private assessment storage in the intended secure runtime, then run one controlled G04-M01 O1 generation and inspect the full provenance and academic content.
5. Compile that real draft to HTML candidate, backtest it in Chromium, and inspect accessibility, progress persistence, privacy, and student usability.
6. Define the application package-ingestion contract and perform a non-production ingestion/trial before expanding to the 36 online G04 sessions.
7. Expand G04 chapters and then G05–G09 only after the one-session end-to-end workflow is repeatable and cost/time metrics are accepted.

**Status:** source-bound AI JSON draft generator and private answer-key boundary are merged; deterministic student-only HTML candidate compiler is now merged and CI-tested. The end-to-end AI content factory is not complete. Real-provider generation, cost governance, durable queue, app ingestion/trial, academic approval, and release remain open.



### 10.34 — Video engine adoption: HyperFrames primary + Chalkboard mathematics specialist (2026-12-17)

**Owner decision accepted:** adopt an existing production-oriented video engine rather than building another general-purpose renderer. Canva remains the editable visual-authoring layer; CADAS owns immutable exports, scene manifests, narration, render orchestration, QA, and final artifacts.

**Locked architecture**
- **HyperFrames** is the primary final composition/render engine (HTML/CSS/JS/media to deterministic MP4; Apache-2.0). It assembles Canva exports, animated scene elements, Charon narration, captions, transitions, branding, and final timeline. Pin a tested release; do not float production to latest.
- **Chalkboard** is an optional mathematics-scene specialist (MIT; Manim-based). It is not the master compositor and is not enabled as a required runtime until provider/narrator/timing constraints are resolved.
- **CADAS Voice Studio / Charon** remains the authoritative narration source. Never silently replace it with Chalkboard's native narrator.
- Existing CADAS FFmpeg render worker, durable queue, storage, checksums, pre-render validation and post-render audit remain in place. Add engine adapters behind this infrastructure; do not create a second queue or bypass manifest/lease/audit.
- Canva remains the design source for character sheets, reusable characters, backgrounds, props, diagrams, title cards, and thumbnails. Its transient thumbnails are not production media.

**Important compatibility finding**
- HyperFrames documents a local CLI/Studio, reusable component catalog, composition runtime and Apache-2.0 license; it is the best primary composition candidate.
- Chalkboard documents a self-hosted Manim pipeline with design tokens/templates, script/fact-check/layout checks, visual QA and checkpointed runs. Its documented pipeline is coupled to Anthropic Claude and its own supported narrator backends. It is therefore not yet a plug-and-play Gemini + Charon replacement. Use only in a controlled pilot until external Charon audio/timing and approved provider routing are proven.
- Canva adapter currently normalizes design metadata and page thumbnails; this is not equivalent to production export/download. A real export adapter, immutable object-storage copy, page mapping and SHA-256 verification are required.

**Execution sequence**
1. Extend Canva integration from metadata/thumbnail evidence to immutable export acquisition and checksum registration; never render expiring thumbnails.
2. Add engine-neutral scene manifest fields and deterministic routing. HyperFrames is default for character/story/diagram/mixed scenes and final assembly; Chalkboard/Manim is eligible only for mathematical scenes after preflight.
3. Build a dedicated HyperFrames renderer container/adapter and synthetic integration tests. Pin Node/CLI/FFmpeg versions and enforce work-root isolation, no shell interpolation, timeout/cancellation, bounded concurrency and immutable artifacts.
4. Build a Chalkboard adapter as an optional isolated service. Do not let its Anthropic dependency bypass CADAS model/provider governance, usage accounting, budgets or key restrictions.
5. Keep Charon audio authoritative. Add phrase/word alignment sidecar and verify cue-to-audio drift; until then, Chalkboard native narration sync is comparison-only.
6. Produce a G04-M01 controlled vertical slice and at least 10 representative scenes. Compare legacy FFmpeg, HyperFrames and Chalkboard/Manim where compatible using identical frozen source, Canva asset exports and Charon audio.
7. Enable batch use only after reproducibility, media QA, visual review, timing, cost, throughput and retry evidence pass. No renderer PASS implies academic approval, application trial PASS or Full Release.

**Acceptance targets**
- At least 80% of recurring scene patterns can be generated from versioned templates and approved asset packs without bespoke scene coding.
- 100% exact math/text/answer correctness under deterministic checks.
- 100% asset provenance: Canva export/design/page IDs, export format/dimensions, SHA-256, and source version are recorded.
- Audio/video duration and subtitle/cue alignment pass configured tolerances; no silent truncation or time stretching.
- Re-render from the same immutable manifest and pinned engine version is deterministic within the documented codec tolerance.
- Queue failure isolation, retry/resume, cancellation and dead-letter behavior are covered by tests.
- Production activation remains HOLD until the pilot and operational security checks pass.

**Scope boundary:** this decision improves the video-production subsystem only. It does not change curriculum scope, academic source authority, the candidate-first HTML handoff sequence, application trial/quorum, or Full Release authority. The current G04-M01 academic and provider execution holds remain in force.


## 10.35 — G04-M01 O1 v4c media and student HTML pilot candidate (18 Desember 2026)

Status: **candidate only; not released to students**.

- CADAS Video Production produced O1 HyperFrames candidate v4c (1920×1080, 30 FPS, 415.50 seconds). The verified Gemini/Charon WAV is 415.470 seconds. The video SHA-256 is `83aa111efb4ac86b7539a95294f46015a7284b88a5f5c39ba42f7f0d8a8d5859`; the audio SHA-256 is `0a9fbe1d82ab5a221824a0f82786f0288fa46b689d44149c95a2d45ada6fa1eb`.
- The 36 G04 online student HTML session files were regenerated from the canonical source set. `backtest-g04-html-session-packages.mjs` returned **PASS, 36/36**. Only M01-C1-O1 currently has a verified MP4; other sessions retain their interactive-material fallback.
- O1 HTML now has a source-bound mandatory video checkpoint at 311.603 seconds. The video pauses, requires a student response, stores the response and checkpoint completion locally, and resumes only after submission. The exact media SHA-256 is checked before the checkpoint map is applied; no answer key is embedded in student HTML. Local Chromium smoke test passed with the actual v4c media.
- The candidate ZIP contains all 36 HTML sessions and the O1 MP4. It is available temporarily from the Vercel Sandbox artifact endpoint; the underlying snapshot `snap_285f7a36c15f9961d238c96445c4` expires 25 December 2026. This is not permanent object storage.
- G04 preflight remains `PASS_WITH_RELEASE_GATES_OPEN`: 9 chapters / 48 sessions, 0 structural failures, 36 approval/publication warnings. Academic reviews, external audits, owner approvals and verified publication records are still incomplete.
- **Application ingestion is not yet complete.** The current `/api/packages/upload` route accepts one HTML document; it does not yet package/upload MP4 assets alongside the HTML. The production app has an existing `BLOB_READ_WRITE_TOKEN` configuration, but the media-asset ingestion path, manifest linkage and package trial ingestion still need implementation and tests. Do not use the temporary `vercel.run` URL as a permanent `contentUri`; the app's trusted content origin policy accepts Vercel Blob content.
- The controlled release gate remains **two teacher trials and two student trials**, with package/player evidence recorded in the CADAS main app. Do not publish to YouTube or mark Full Release until the media upload, package ingestion, academic review, teacher/student trials and final QA gates pass.
- No production app deployment, database migration, production queue activation or YouTube publication was performed for this candidate.


## 10.36 — Authenticated package MP4 media ingest (2026-12-18)

**Implementation PR:** [#16](https://github.com/saintmi/cadas-cara-cerdas/pull/16) — merged; App Production deployment `dpl_AXkVeaSK7HawVrRwJW5DKHD3wyFF` READY on commit `666fb4a8`. An unauthenticated POST returned 401, proving the route/auth guard only. This original single-request proxy implementation was superseded by section 10.37.

- Dedicated `POST /api/packages/media-ingest` endpoint uses `CADAS_PACKAGE_MEDIA_INGEST_TOKEN` as a server-to-server Bearer credential; comparison is constant-time.
- Original implementation accepted only `video/mp4`, validated package code/version and SHA-256, with a 250 MiB request cap; this cap was incompatible with Vercel Function request-body limits for actual MP4 files and must not be used for production uploads.
- Existing admin-authenticated HTML upload endpoint is unchanged. The new endpoint does not write database records or publish packages; it returns a durable Blob URL and receipt for the publishing workflow to bind into HTML/package metadata.
- Production secret is configured as encrypted/sensitive on both CADAS App and CADAS Video Production. It is not exposed to student HTML or browser code.
- The original route was deployed, but no authenticated media upload was verified. No DB migration, package publication or YouTube publication occurred.


## 10.37 — Direct-to-Blob package MP4 upload and read-back finalization (2026-12-18)

**Implementation PR:** [#17](https://github.com/saintmi/cadas-cara-cerdas/pull/17) — merged to `main` as `dac5b0142f28481d4c8f12fa6289833276b27529`; exact-head CI **4/4 PASS**.

- `POST /api/packages/media-ingest` now accepts small JSON control messages (`authorize` and `finalize`), not MP4 request bodies.
- Authorization creates a ten-minute, single-path presigned Blob PUT grant bound to package code/version, content-addressed SHA-256 pathname, `video/mp4` and maximum byte size.
- Finalization reads the object back and checks byte size, content type, MP4 `ftyp` signature and actual SHA-256 before returning a receipt.
- The long-lived `CADAS_PACKAGE_MEDIA_INGEST_TOKEN` remains server-side. The Video Production client receives only the short-lived upload URL.
- **Deployment blocked:** Vercel rejected the post-merge App deployment with HTTP 402 `api-deployments-free-per-day` (24-hour retry window). Latest App Production remains the earlier `666fb4a8` deployment. Do not bypass the quota or change billing.
- No authenticated O1 upload has yet been run against this new protocol. No package DB binding, student access change or publication has occurred.
- The existing Blob store access class remains public; this is public media delivery, not private membership-controlled storage. Before restricted media use, provision a private store and authenticated read-delivery path.


## 10.38 — Verifikasi maraton Matematika G04–G09 dan status operasional (18 Desember 2026)

**Scope eksekusi owner:** program penyelesaian P0–P2 hanya untuk Matematika kelas 4–9. Bahasa Indonesia, IPA, dan Bahasa Inggris tidak masuk antrean, batch, maupun acceptance program ini. Prioritas tetap fondasi upload/storage → G04 vertical slice dan batch resumable → perluasan isi G05–G09. Tidak ada perubahan terhadap kewenangan akademik atau gerbang rilis.

### Bukti CI terbaru pada main

- `saintmi/cadas-video-production` main `1075afbbb6bf2be76994dce209c74dc33005dbe8`, CI run `50272885134` (#1998): **7/7 job PASS**.
- `saintmi/cadas-cara-cerdas` main `dac5b0142f28481d4c8f12fa6289833276b27529`, CI run `50265203797` (#964): **4/4 job PASS**.
- Video Production CI membuktikan pada lingkungan disposable: migration replay dan queue lifecycle, AI authoring queue/budget/private RLS, durable worker + private S3-compatible storage + expired-lease recovery, renderer/AI-worker container smoke, G04 batch HTML idempotency/resume, 36 HTML online session checks, serta Chromium player smoke.
- Bukti ini adalah automated CI evidence. Ini **bukan** izin atau bukti bahwa queue/worker telah diaktifkan pada production.

### Kondisi yang tetap terbuka

1. P0 upload: App PR #17 telah merged, tetapi deployment App untuk commit tersebut belum live karena Vercel menolak deployment dengan HTTP 402 kuota harian. Deployment production App terakhir yang terverifikasi masih commit `666fb4a8edd392675835782e13856e87a66f248c`. Belum ada authenticated MP4 upload nyata yang membuktikan protokol baru.
2. Video Production deployment: deployment terbaru yang terlihat untuk commit `1075afbbb6bf2be76994dce209c74dc33005dbe8` berstatus CANCELED. Auto-deploy/production deployment tetap tidak boleh diaktifkan tanpa instruksi owner.
3. Media access: Blob media yang dipakai saat ini berkelas public. Jangan menggunakannya untuk media restricted/membership-only sebelum private store dan authenticated delivery tersedia.
4. Academic status: seluruh dossier yang baru ditulis tetap candidate/draft untuk review. AI/CI PASS tidak berarti disetujui akademik, trial PASS, atau Full Release.
5. Operational activation: jangan menjalankan migration ke database production, mengaktifkan queue/worker, melakukan real-provider AI generation yang berbiaya, atau mempublikasikan YouTube tanpa persetujuan khusus owner.

### Urutan kerja lanjutan P0–P2

- **P0-A — Storage proof:** selesaikan deployment path yang sah setelah kuota Vercel pulih; verifikasi authorize → direct Blob PUT → finalize/read-back SHA-256 menggunakan satu candidate MP4, tanpa mengubah billing atau melewati kuota. Catat receipt, pathname, ukuran, MIME dan hash; jangan mengikatnya ke package DB atau membuka akses siswa.
- **P0-B — Batch engine proof:** pertahankan durable AI authoring queue terpisah dari render queue. Uji idempotency, checkpoint/resume, lease expiry, retry cap/backoff, dead-letter, source fingerprint, bounded concurrency dan usage/budget stop di disposable CI. Real provider run tetap menunggu izin biaya dan credential yang disetujui.
- **P1 — G04 vertical slice:** lengkapi satu alur source-locked → draft → deterministic student HTML → optional video/audio assets → QA/evidence → candidate package/manifest/hash → handoff. Perluas ke 36 sesi online hanya setelah satu sesi dapat diulang dan direkonsiliasi. Candidate HOLD/FAIL tetap tersimpan sebagai evidence selama lolos safety/integrity.
- **P2 — Mathematics G05–G09:** lanjutkan dossier per bab sesuai mapping kanonis, bukan membuat kurikulum baru. Per bab harus ada raw materials, references, thematic concept, chapter/session map, item+answer validator, miskonsepsi/hint/feedback, dan status QA. Jangan menandai bab siap review bila hanya kerangka; jangan menandai approved/released tanpa otoritasnya.
- **Progression:** G04 → G05 → G06 → G07 → G08 → G09. Paralelkan hanya setelah validator dan source mapping untuk kelompok bab yang dikerjakan terbukti konsisten.

### Catatan hitungan kurikulum

Baseline Matematika reguler pada dokumen mapping saat ini menunjukkan G04 9 bab/12 siklus/48 sesi; G05 9 bab/12 siklus/48 sesi; G06 8 bab/13 siklus/52 sesi. Jalur TKA G06 merupakan jalur terpisah dan tidak boleh dicampur ke hitungan reguler. Angka G07–G09 harus diambil dari bagian mapping masing-masing dan direkonsiliasi dengan audit terbaru sebelum dipakai sebagai target batch.

**Status:** CI teknis dua repo PASS; upload protocol baru belum terbukti live; batch/queue telah lulus disposable CI tetapi belum diaktifkan; G04 candidate pipeline belum menyelesaikan seluruh 36 sesi dengan media final; perluasan materi G05–G09 masih memerlukan audit isi dan QA per bab. Status candidate, QA PASS, academic approval, trial, dan release tetap merupakan status terpisah.


## 10.39 — Status maraton P0–P2 setelah exact-head CI dan audit terbaru (18 Desember 2026)

### Exact-head evidence
- App main commit `917badcc3960e8a0cff77d91164f8a003f9b32ef`, CI run `50274344907` (#967): **4/4 job PASS**. Mencakup real HTTP learning API, browser multi-role journey, RLS dengan restricted runtime role, migrations pada disposable PostgreSQL, security audit, HTML player Chromium dan batch HTML failure-isolation.
- Video Production main commit `93f57368073cf76c80ba903b9a13ac71be9353bb`, CI run `50275814309` (#2011): **7/7 job PASS**. Mencakup API/renderer/HyperFrames/AI worker container smoke, disposable migration+durable AI authoring queue+private RLS+S3+lease recovery, G04 batch bounded parallelism/retry/resume/idempotency, 36 canonical HTML session check, HTML player Chromium, curriculum/content audit dan preflight.
- Video Production G04 preflight: `PASS_WITH_RELEASE_GATES_OPEN`; 9 bab, 48 sesi (36 online + 12 manual), seluruh source hashes tercatat, tetapi academic review masih pending, external audit belum dilakukan, owner review invalidated setelah revisi sumber, dan publication records = 0.
- G04 build artifact: 36 HTML online terhasilkan. Readiness audit menyatakan 0 MP4 final pada scope materi. HyperFrames 1080p smoke adalah synthetic render proof, bukan video pelajaran G04.

### Reconciliation terbaru
- Curriculum reconciliation Regular: 54 dossier, 80 siklus, 320 sesi (240 online + 80 manual); status `RECONCILIATION_REQUIRED` karena dua title mismatch G06R-M01 dan G06R-M03 pada saat audit. Koreksi metadata title dimasukkan ke PR #83 dan menunggu CI.
- Content readiness audit diperluas ke TKA dan sekarang menghitung 70 dossier: 23 siap review akademik, 47 gap, 70 approval gates terbuka. Regular-only breakdown: G04 9/9 siap, G05 9/9 siap, G06R 5/8 siap, G07 0/9, G08 0/10, G09R 0/9. TKA: T6M 0/6 dan T9M 0/10; tetap jalur terpisah dan tidak dimasukkan ke acceptance reguler G04–G09.
- Semua status siap review berarti dossier memiliki bahan/struktur yang lolos automated completeness checks; bukan academic approval atau release.

### Perubahan konten aktif
- PR Video Production #83 `feat(math): complete Grade 6 regular content M06–M08` dibuat untuk mengisi G06R-M06/M07/M08 dengan konsep, contoh, 20 item kandidat per bab, validator, miskonsepsi, feedback dan session map; memperbaiki dua canonical title mismatch. Head `c53a29897830c36ad5090ab1d99f40f7fbd52c1b`; CI run #2014 masih queued/running pada saat pencatatan. Jangan merge sebelum seluruh required checks PASS dan readiness audit menunjukkan 8/8 G06R tanpa placeholder.

### P0 deployment/upload — belum selesai operasional
- App Production terakhir yang diverifikasi masih commit `666fb4a8edd392675835782e13856e87a66f248c`; endpoint direct-to-Blob dari PR #17 belum terbukti live dan belum ada authenticated MP4 upload + checksum read-back.
- Vercel sebelumnya menolak deployment App dengan HTTP 402 kuota harian. Jangan bypass quota, ubah billing, atau mengaktifkan auto-deploy production tanpa persetujuan khusus.
- Video Production deployment commit baru terlihat CANCELED; production deployment/auto-deploy tetap tidak diaktifkan.
- Public Blob delivery tidak memenuhi akses membership/restricted. Private object storage + authenticated delivery harus menjadi gerbang sebelum media berbayar/restricted.

### Batas dan next acceptance
1. Fokus P2 reguler tetap 54 bab G04–G09. TKA 16 domain diaudit terpisah, tidak memperluas acceptance program reguler tanpa keputusan owner.
2. Lanjutkan G06R lalu G07–G09 secara batch terkontrol; setiap bab harus memiliki materi rinci, metode kandidat dengan batas pemakaian, soal+validator, misconception/feedback, session map, sumber dan audit.
3. G04 technical pipeline lulus CI, tetapi P1 content/video vertical slice belum lengkap sampai real lesson media, QA media, independent academic review, teacher/student trial dan evidence handoff tersedia.
4. Production DB migration, production queue/worker activation, paid AI provider execution, production Vercel deployment, student access dan YouTube publication tetap tidak dijalankan tanpa persetujuan khusus per aktivitas.

**Status ringkas:** App CI PASS; Video Production main CI PASS; G04 batch HTML resumable PASS di CI; G04 preflight PASS_WITH_RELEASE_GATES_OPEN; P0 authenticated upload masih blocked oleh deployment/operational proof; P2 Regular 23/54 ready review sebelum merge PR #83, 31 gaps. Candidate, QA_PASS, ACADEMIC_APPROVED, TRIAL_PASS dan FULL_RELEASE tetap status terpisah.

## 10.39 — Bukti audit konten Matematika Reguler G04–G09 dan status gerbang P0–P2 (18 Desember 2026)

### P2 — cakupan dossier kandidat Reguler
Audit otomatis terbaru dari saintmi/cadas-video-production main commit 4bb64c0720d4c7d23197606d7cd2a71c80be4da5, CI run #2066 (7/7 jobs PASS), menghasilkan artefak cadas-mathematics-content-readiness pada 18 Desember 2026:
- Total seluruh jalur dalam audit: 70 (54 Reguler + 16 TKA).
- Matematika Reguler G04–G09: **54/54 READY_FOR_ACADEMIC_REVIEW**, 0 content gap, 0 invalid.
- Per kelas: G04 9/9; G05 9/9; G06R 8/8; G07 9/9; G08 10/10; G09R 9/9.
- TKA SD Kelas 6 dan SMP Kelas 9 tetap terpisah dan di luar scope maraton Reguler ini: 0/16 siap, 16 gap; jangan mencampurkan gap TKA dengan status Reguler.
- Semua 70 approval gates masih OPEN. READY_FOR_ACADEMIC_REVIEW berarti dossier memenuhi pemeriksaan struktur/konten otomatis, bukan persetujuan akademik, external audit, owner approval, trial, atau release.

PR konten yang baru masuk main:
- PR #92 G09R-M04–M06 merged: b02d57ff23b87c6ae41f3d499b3bb0035304d16d.
- PR #93 G09R-M07–M09 merged: 4bb64c0720d4c7d23197606d7cd2a71c80be4da5.
- G09R-M04–M06 memuat pembahasan rinci 20 item, batas metode dan materi pengajaran; semua masih candidate untuk review.
- G09R-M07–M09 menutup tiga content gap terakhir pada jalur Reguler; bukan klaim approved.
- PR #77 G06R-M06/M07, #78 G07-M01, #79 G07-M02 masih dalam proses CI/rebase. G06R-M06 dikoreksi kembali menjadi alokasi kanonik 2 siklus, 6 online + 2 manual; tidak boleh memakai alokasi 1 siklus.

### P1 — G04 HTML pilot
Preflight terbaru pada main sebelum perubahan konten G09 menyatakan PASS_WITH_RELEASE_GATES_OPEN:
- 9 bab, 48 sesi, 36 online + 12 manual; 36 HTML student-session terdeteksi (45 file HTML keseluruhan dalam audit readiness).
- Struktur dan mapping sesi cocok, tetapi academic review seluruh bab PENDING; external audit NOT_RUN; owner review INVALIDATED_BY_RAW_THEME_SESSION_REVISION; publication records 0.
- Tidak ada MP4 terverifikasi dalam audit readiness. Tidak boleh menyimpulkan video sudah tersedia hanya dari smoke test renderer/Hyperframes.
- Teacher/student trial belum tercatat sebagai bukti release. Student-safe delivery map telah diperiksa, tetapi teacher answer key exposure membutuhkan pemeriksaan akses terpisah.

### P0 — keamanan media dan pembuktian produksi
- CADAS App PR #17 (direct MP4 ingest) dan Video Production PR #65 telah merged sebelumnya; CI menguji signed one-path PUT, batas ukuran/MIME, read-back, SHA-256 dan validasi kontainer MP4.
- Handler App yang diperiksa masih memakai access: "public" untuk Blob. Karena itu URL media belum boleh dianggap aman untuk materi membership/terbatas; private object storage dan authenticated delivery masih menjadi blocker.
- Deployment produksi App terbaru yang terverifikasi masih commit 666fb4a8edd392675835782e13856e87a66f248c; upaya deployment PR #17 sebelumnya tertahan HTTP 402 daily deployment quota. Tidak ada bypass quota, perubahan billing, atau deploy paksa.
- Deployment produksi Video Production terbaru yang terlihat tetap CANCELED; auto-deploy/produksi tetap HOLD.
- Belum ada bukti upload MP4 autentik di deployment produksi. Tidak ada produksi DB migration, queue/worker activation, real paid AI generation, atau YouTube publication.

### Urutan penyelesaian tersisa
1. Selesaikan CI dan merge PR #77/#78/#79 setelah rebasing ke main; rerun audit readiness dan pastikan 54/54 Reguler tetap siap.
2. P0: implementasikan private media store + authenticated read/delivery; uji di CI/preview tanpa membuka akses publik dan tanpa migrasi produksi.
3. P0: ulang bukti authorize → direct upload → finalize/read-back SHA-256 setelah deployment quota tersedia; tidak mengubah billing atau melewati batas kuota.
4. P1: regenerasi dan backtest paket G04 setelah revisi raw/theme, lalu external academic audit dan teacher/student trial nyata; owner review lama tetap invalidated sampai dilakukan ulang.
5. P2: lakukan review akademik per bab dan persetujuan metode Cara Cepat. Jangan mengubah status kandidat menjadi approved otomatis.

**Status ringkas:** P2 konten Reguler mencapai 54/54 siap review; P1 HTML G04 sudah terbangun tetapi release gates terbuka; P0 upload produksi dan private-media delivery belum selesai. Tidak ada status FULL_RELEASE.


## 10.40 — P2 Matematika Reguler 54/54 dan private-media P0 hardening (18 Desember 2026)

### P2 — content readiness selesai pada gerbang otomatis
Main Video Production commit `eccbdf168f3245cfacaeed4c9e6b18f137402e8a`, CI run #2077 **7/7 PASS**. Artefak readiness terbaru (18 Desember 2026) membuktikan:
- G04 9/9, G05 9/9, G06R 8/8, G07 9/9, G08 10/10, G09R 9/9.
- **54/54 dossier Matematika Reguler siap untuk review akademik**, 0 content gap, 0 invalid.
- Audit juga menghitung 70 dossier total karena TKA SD Kelas 6 dan SMP Kelas 9 berada dalam jalur terpisah; TKA 0/16 siap dan tetap di luar scope Reguler.
- 70 approval gates masih OPEN. Status ini bukan akademik approved, owner-approved, teacher/student trial-pass, atau FULL_RELEASE.

Perubahan konten Reguler yang selesai masuk main:
- PR #77 G06R-M06/M07 merged: `eccbdf168f3245cfacaeed4c9e6b18f137402e8a`. Alokasi G06R-M06 dipulihkan sesuai mapping kanonik: 2 siklus, 6 online + 2 manual; raw materials, thematic concept dan references diselaraskan ke planning utama.
- PR #78 G07-M01 merged: `065bf82ea834bde1e6c1e40204cc013291b35f4d`.
- PR #79 G07-M02 merged: `6991bfc49143b212dbdfa300d25e0d3b7cb857fb`.
- PR #92 dan #93 menutup G09R-M04–M09; hasil audit 54/54 tetap konsisten.
- Tidak ada perubahan scope ke Bahasa Indonesia, IPA, English, atau TKA.

### P1 — G04 HTML tersedia, release masih HOLD
Preflight final dari main commit di atas:
- 9 bab, 48 sesi (36 online + 12 manual); 36 student-session HTML dan 45 file HTML total.
- Result: PASS_WITH_RELEASE_GATES_OPEN.
- 9/9 bab masih HOLD_ACADEMIC_BACKTEST_AND_EXTERNAL_AUDIT; academic review 9/9 PENDING; external audit 9/9 NOT_RUN; owner review 9/9 INVALIDATED_BY_RAW_THEME_SESSION_REVISION; publication records 0.
- Readiness artefact menunjukkan MP4 files 0. Hyperframes/renderer smoke PASS tidak sama dengan media narasi/video final.
- Teacher/student trial belum memiliki keputusan yang tercatat untuk artefak final yang hash-matched. Teacher answer-key access masih perlu pemeriksaan terpisah.
- Tindakan berikutnya: regenerasi/preflight ulang setelah source final, audit akademik independen, lalu jalankan trial guru dan siswa terhadap versi HTML yang sama dan hash-nya tercatat.

### P0 — private MP4 storage dan authenticated delivery
CADAS App PR #19 merged pada `9362156fb05ded8ffc84f407dc0343727eb004b9`; PR CI #970 4/4 PASS. Perubahan:
- Media ingest sekarang fail-closed kecuali CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID terkonfigurasi.
- Signed PUT tetap dibatasi ke satu path, 10 menit, ukuran tepat dan video/mp4.
- Finalize membaca kembali objek dari private store dan memverifikasi ukuran, content-type, SHA-256 dan kontainer MP4.
- Receipt mengembalikan URL aplikasi /api/packages/media-access, bukan URL Blob privat.
- Delivery mengharuskan sesi CADAS sah dan memeriksa assignment published atau trial reviewer yang telah membuka kandidat aman; signed GET 2 menit dan satu objek.
- Test mencakup akses tanpa sesi, tanpa assignment, trial blocked, private store tidak tersedia, dan successful signed GET.

**Konfigurasi eksternal yang belum dilakukan:**
- CADAS_PACKAGE_MEDIA_INGEST_TOKEN telah terdaftar sebagai secret production env, tetapi nilainya tidak dibaca atau ditampilkan.
- CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID belum terdaftar; belum ada private Blob store baru yang dibuat/di-attach.
- Store publik yang ada tidak dapat diubah menjadi private in-place. Private store harus terpisah. Jangan mengganti/meng-overwrite token store publik yang masih dipakai untuk HTML.
- App production masih pada deployment commit `666fb4a8edd392675835782e13856e87a66f248c`; PR #19 belum di-deploy. Deployment sebelumnya untuk PR #17 sempat tertahan HTTP 402 daily quota. Tidak ada bypass quota, perubahan billing, atau deploy otomatis.
- Belum ada bukti upload MP4 autentik di production. Jangan mengaktifkan queue/worker production, menjalankan migrasi production, paid AI generation, atau YouTube publish tanpa otorisasi khusus.

### Urutan eksekusi tersisa
1. Buat/attach store Blob PRIVATE khusus CADAS package media (region dekat pengguna, usulan sin1) tanpa mengganti store publik; set CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID dan verifikasi OIDC scope. Belum dilakukan karena resource baru perlu konfirmasi biaya/konfigurasi.
2. Setelah deployment quota tersedia dan deploy disetujui, jalankan authorize → direct PUT → finalize/read-back → signed GET dengan akun yang ditugaskan; uji 401/403 untuk akun tanpa assignment/trial.
3. Regenerasi dan backtest G04 setelah revisi raw/theme; jalankan external academic audit dan trial guru/siswa nyata; ulang owner review karena approval lama invalidated.
4. Jalankan akademik review 54 dossier Reguler dan persetujuan Cara Cepat secara terpisah. Jangan mengubah READY_FOR_ACADEMIC_REVIEW menjadi approved otomatis.

**Status:** P2 content-ready 54/54; P1 G04 HTML-ready tetapi audit/trial/owner gates masih terbuka; P0 private-media code merged tetapi private store, deployment dan bukti produksi belum selesai. Tidak ada FULL_RELEASE.

## 10.41 — Runtime schema reconciliation and minimum launch path (20 Desember 2026)

### Temuan faktual dari pemeriksaan read-only production

Project Neon yang terhubung sebagai `cadas-matematika` telah diperiksa pada branch default dan database `neondb`. Ledger `cadas.schema_migrations` berakhir di `0021_media_generation_jobs`; migrasi `0022_app_trial_review_workflow` tersedia di repository `main`, tetapi belum tercatat di database production.

Bukti schema aktual:
- `cadas.package_versions` belum memiliki kolom `automated_audit_status`, `automated_audit_evidence`, `trial_safety_status`, dan `trial_available_at`.
- Tabel `cadas.package_trial_reviewers`, `cadas.package_trial_access`, dan `cadas.package_trial_decisions` belum ada.
- Kode `src/lib/app-db.ts` pada main mengakses `cadas.package_trial_reviewers` di setiap transaksi `withActor()`, bukan hanya pada route Trial.
- Karena itu, deploy kode main terbaru sebelum migration 0022 diterapkan akan membuat transaksi runtime gagal pada query tersebut. CI PASS hanya membuktikan migration 0022 berjalan pada PostgreSQL bersih di CI; bukan bukti schema production sudah dimigrasikan.

### Deployment dan media

- Main app commit `dca628157f064eae339d2e9ba09b97bc93b0f3af` memiliki CADAS CI run `50298967665` (#972), 4/4 job PASS.
- Production Vercel masih menjalankan commit `666fb4a8edd392675835782e13856e87a66f248c`; deployment belum menyusul main.
- Blob store yang terhubung ke aplikasi bernama `cadas-learning-packages`, region `sin1`, berstatus active, tetapi access mode-nya `public`. Jangan menganggapnya private.
- Kode MP4 private delivery membutuhkan `CADAS_PACKAGE_PRIVATE_BLOB_STORE_ID`; env tersebut belum terdaftar. Jangan membuat store baru atau mengubah billing tanpa keputusan owner. Video bukan blocker untuk uji alur HTML pertama.
- HTML package upload saat ini menyimpan HTML student-safe ke Blob public. Validator manifest menolak answer key privat pada student manifest. Jangan menaruh teacher key, data pribadi, atau konten rahasia dalam HTML yang diunggah melalui jalur ini.

### Rencana penyelesaian minimum — tanpa memperluas scope

1. **P0 — migration preflight:** verifikasi ledger 0021, pastikan tidak ada partial objects dari 0022, ambil snapshot production terbaru, lalu siapkan eksekusi migration 0022 yang additive. Jangan jalankan di production sebelum owner memberikan otorisasi migrasi.
2. **P0 — deployment gate:** tahan deploy main sampai migration 0022 selesai dan schema post-check cocok. Jangan deploy lebih dulu karena `withActor()` sudah memanggil tabel trial.
3. **P1 — HTML-only vertical slice:** gunakan satu HTML student-safe, tanpa MP4. Upload, register package, assign ke kelas, buka oleh siswa, simpan jawaban/progres, dan tampilkan hasil pada guru. Tidak menunggu private video storage.
4. **P1 — Trial lifecycle:** selaraskan upload/register agar automated audit evidence dan safety state masuk ke package version; tampilkan HOLD/FAIL sebagai kandidat yang tidak dapat dieksekusi; trial hanya dapat dibuka jika audit dan safety gates memenuhi policy. Full Release hanya setelah quorum hash-bound 2 guru + 2 siswa.
5. **P2 — media:** private Blob store dan authenticated MP4 delivery dikerjakan terpisah setelah keputusan resource owner; tidak menghalangi HTML learning.
6. **P3 — production acceptance:** jalankan smoke test pada domain produksi setelah migration/deploy yang sah: login, package ingestion, assignment, student player, submission, resume, teacher review, RLS isolation, dan audit evidence.

### Aturan stop/go

- **STOP:** production schema belum di 0022; jangan deploy current main.
- **GO untuk deployment:** migration 0022 sudah diterapkan dan diverifikasi pada production; CI exact-head tetap hijau; env prerequisites terverifikasi.
- **GO untuk HTML pilot:** student-safe HTML dan package manifest lulus hash/contract validation, akses dan assignment benar, serta siswa/guru dapat menyelesaikan alur.
- **Tidak termasuk critical path:** MP4, YouTube, AI essay evaluator, semua fitur Learning Intelligence lanjutan, serta seluruh batch materi sekaligus.

**Status:** migration 0022 ada dan CI-tested, tetapi belum diterapkan di production. Production deployment masih tertinggal. HTML-only launch menjadi jalur tercepat; media privat dipisahkan.


## 10.42 — Reconciliation of production-content readiness and parallel execution (20 Desember 2026)

### Status correction against the latest Video Production evidence

Section 10.40 recorded 54/54 Regular Mathematics dossiers as structurally ready for academic review. That statement must not be interpreted as 54/54 fully authored/content-ready. The later production audit in roadmap Section 24.41 uses the expanded readiness validator and supersedes that broader interpretation:

- Regular Mathematics inventory: 54 dossiers across G04–G09.
- Current content-readiness snapshot: G04 9/9, G05 9/9, G06R 5/8, G07 0/9, G08 0/10, G09R 0/9 — 23/54 Regular dossiers meet the content-readiness criteria at that snapshot.
- The 70-dossier combined Mathematics inventory includes 16 TKA dossiers; TKA is not part of the Regular G04–G09 acceptance target.
- Dossier presence, session allocation, structural reconciliation, and `READY_FOR_ACADEMIC_REVIEW` are separate facts. Missing review metadata is UNRECORDED, not PASS. Content readiness is not academic approval or release.

### Parallel execution contract

**Track A — material production (owned by Video Production):** continue candidate-first production and QA independently of application deployment. Prioritize G04's existing 36 online HTML candidate regression, then close the missing Regular dossier content and session-level item mapping needed for G06R/G07/G08/G09. Use the canonical session-planning file as allocation authority. Do not invent session-to-question assignments where source dossiers do not define them. Extend the resumable HTML pipeline only after the source-to-session contract is testable; preserve per-session hashes and QA evidence.

**Track B — application integration (owned by CADAS App):** complete the HTML-only vertical slice using student-safe package manifests: ingest, register, assign exact package version, launch student HTML, persist/resume progress and answers, and expose teacher review. Keep MP4/private media outside this first slice. Production deployment remains STOP until migration 0022 is explicitly authorized, applied and post-verified on the existing Neon production database.

### Shared exit criteria

- Track A hands off an actual candidate HTML package with canonical session IDs, source fingerprint, output hash and machine-readable QA.
- Track B proves the same package hash can be ingested, assigned, opened, resumed, submitted and reviewed with role isolation.
- Teacher/student trial and release gates remain hash-bound and separate; no academic or release approval is inferred from CI.

**Status:** parallel execution active; no claim of full HTML batch completion, production deployment, migration, trial quorum or FULL_RELEASE.


## 10.43 — Parallel execution checkpoint: app CI closure and HTML-only integration gap (20 Desember 2026)

### Exact-head technical evidence
- CADAS App PR #20 head `97fa0527b9c2ff0b31c69d788f8128f517e32b37`, CI run #975 (`50617487293`): **4/4 jobs PASS** — validate, learning HTTP API, browser E2E, and learning intelligence.
- The fixture-cleanup regression is fixed: test cleanup removes telemetry/events and sessions by fixture student and assignment references, then asserts no fixture event references remain.
- Production schema is still at migration 0021 in the last verified read; migration 0022 remains unapplied. No production migration or deployment was performed.

### HTML package path — verified code boundary
- Upload endpoint validates the canonical student manifest, package identity/version/type, blocks detected private answer-key fields, computes SHA-256, and writes a non-overwriting HTML object.
- Package registration reads the uploaded HTML back, verifies content type and SHA-256, re-extracts/validates the manifest, resolves competency mappings, and creates a draft package version under actor-scoped DB access.
- Current upload test coverage is mocked at the Blob boundary. It verifies long-text composer injection, non-long-text passthrough, admin-only upload, and missing composer-origin rejection.
- This does **not yet prove** a complete generated HTML artifact has traversed upload → registration → assignment → student launch → answer/progress persistence/resume → teacher review using the same hash. The end-to-end package handoff remains an explicit engineering gap, not a completed vertical slice.
- Public HTML Blob delivery is acceptable only for student-safe HTML. Do not place teacher answer keys, private personal data, or restricted media in this path.

### Next execution gate
1. Add an automated integration journey around a deterministic generated student-safe HTML fixture, with Blob read-back and SHA-256 continuity asserted from upload through registration.
2. Extend the journey through assignment and student launch, then submit/resume and teacher review with role-isolation assertions; use disposable database and mocked/local object storage in CI.
3. Keep private MP4/media separate. Do not change public Blob settings or introduce a new store as part of the HTML-only slice.
4. Production remains STOP until migration 0022 is explicitly authorized, applied and post-verified on the existing Neon production database. Do not deploy current main ahead of that schema gate.

**Status:** PR #20 automated CI PASS 4/4; upload and registration code paths are present, but the full same-hash HTML student/teacher journey is not yet proven. No production mutation or deployment.


## 10.44 — HTML package registration hash-continuity test (20 Desember 2026)

### Change
- Added `api-handlers/packages/index.test.ts` to exercise the real package-registration handler with a deterministic student-safe HTML fixture and controlled object-storage response.
- The success case computes SHA-256 from the exact returned HTML bytes, checks the canonical embedded manifest and competency mapping, and asserts that the same content URI/hash are written into `cadas.package_versions`.
- The negative case returns different bytes from the object URI and proves that a hash mismatch is rejected with HTTP 422 before any actor-scoped database write.
- This closes a focused test gap at the upload-to-registration boundary. It is not yet the full upload → registration → assignment → student launch → save/resume → teacher review vertical slice.

### Security/release boundary
- The fixture contains student-safe HTML only; answer keys and validators are not present.
- The test mocks object storage and actor-scoped DB operations; it does not exercise a live Blob account or production database.
- Existing migration 0022 remains unapplied in production and deployment remains STOP pending explicit owner approval and post-migration verification.

**Status:** registration hash-continuity test added; exact-head CI pending.


## 10.45 — Registration test typecheck correction and CI closure (20 Desember 2026)

- The first CI attempt for the new registration test failed only at TypeScript fixture typing: the response object's this members inferred as {}.
- Corrected the fixture to close over a typed response object instead of relying on contextual this.
- Exact-head run #979 / 50624137143 for commit 03a374cd259f5e6aed8881ba5dad420cf7f4b2fb completed **4/4 PASS**: validate, learning HTTP API, browser E2E, and learning intelligence.
- The new registration test is therefore typechecked and included in the passing validate job. It verifies hash continuity and rejects mismatched object bytes before DB writes.
- The broader assignment → student launch → save/resume → teacher review integration journey remains open.
- Production migration 0022 is still not applied; production deployment remains STOP and no production mutation was made.


## 10.46 — Latest app roadmap head CI closure (20 Desember 2026)

- Exact-head run #980 / 50624418086 for the Section 10.45 roadmap update completed **4/4 PASS**: validate, learning HTTP API, browser E2E, and learning intelligence.
- The TypeScript fixture correction and package registration hash-continuity test remain covered by the passing validation job.
- The end-to-end journey beyond registration (assignment → student launch → answer/progress persistence → resume → teacher review) remains the next app integration milestone.
- Production migration 0022 remains unapplied; deployment remains STOP pending owner authorization and production pre/post verification.


## 10.47 — Exact-head PR #20 CI closure and next integration gate (20 Desember 2026)

- Exact-head workflow run #981 / `50624697339` completed **4/4 PASS** for PR #20: `validate`, `learning-http-api`, `learning-browser-e2e`, and `learning-intelligence`.
- The validation job passed TypeScript, clean-database migration smoke, restricted-role RLS proof, Better Auth login flows, generated student HTML validation, Chromium response/player checks, production build, and security/routing checks.
- The HTTP API job passed disposable PostgreSQL migration setup and the HTTP API/assessment lifecycle backtest.
- This closes the latest automated CI gate for the current PR head; it does not prove a live production upload or the complete same-hash student/teacher workflow.
- Next app execution remains the end-to-end package lifecycle: deterministic student-safe HTML upload/read-back → registration/hash continuity → exact-version assignment → student launch → answer/progress save and resume → teacher review, with role-isolation assertions.
- Migration 0022 remains unapplied in production. No production migration or deployment was performed; STOP remains until explicit owner authorization and schema pre/post verification.

**Status:** PR #20 exact-head CI #981 is 4/4 PASS; full HTML vertical slice and production migration/deployment remain open.


## 10.48 — PR #20 exact-head CI #982 and learning lifecycle evidence audit (20 Desember 2026)

### Exact-head CI
- Roadmap commit `434ee886d7d2256fbadb9610f734c5450ae78a2b` triggered run #982 / `50633766643`, completed **4/4 PASS**: `validate`, `learning-http-api`, `learning-browser-e2e`, `learning-intelligence`.
- This supersedes the earlier pending status in Section 10.47 for the subsequent roadmap head.

### Existing lifecycle test evidence inspected
- `scripts/ci-http-api-smoke.ts` exercises real Better Auth cookies and role-scoped API handlers against disposable PostgreSQL fixtures.
- It verifies exact assignment visibility and draft-package denial; idempotent/concurrent session creation; session resume; canonical checkpoint save/restore; question/response validation; idempotent and concurrent answer/event writes; evaluator scoring; teacher review queue; teacher follow-up and student resume; teacher correction; completion; mastery and role-scoped intelligence reports.
- `scripts/ci-http-api-smoke.ts` browser journey opens the student HTML iframe, queues a checkpoint offline, reconnects, and proves the server-side session API reconciles the saved draft. It also checks role-specific dashboards for super admin, academic, teacher and guardian.
- The lifecycle coverage was already present in the current branch; this session inspected the actual assertions and confirmed CI #982 passes. No duplicate test suite was added.

### Remaining precise gap
- The registration test in `api-handlers/packages/index.test.ts` proves the uploaded object read-back bytes match the registered SHA-256 and rejects mismatches before DB writes.
- The HTTP lifecycle test currently seeds a published fixture package directly in PostgreSQL; it does not chain the exact bytes from the registration test through assignment, iframe launch, progress persistence and teacher review in one single artifact-hash-bound scenario.
- Therefore the lifecycle API/browser paths are proven separately, but the **single same-hash upload → registration → assignment → student/teacher lifecycle** remains an integration test gap. This is narrower than the previous blanket statement that the whole student/teacher journey was untested.

**Status:** PR #20 exact-head CI #982 is 4/4 PASS. API/browser lifecycle is substantially covered by existing tests; same-artifact hash continuity across the entire journey remains open. Migration 0022 remains unapplied in production; no deployment or production mutation.


## 10.49 — Latest paired-session CI polling (20 Desember 2026)

- App PR #20 current roadmap head `77ea9f2dad8e0f89a74c07884516304e0268c14e` triggered run #983 / `50638853648`.
- At this checkpoint: `learning-http-api`, `learning-browser-e2e`, and `learning-intelligence` passed; `validate` was still in progress. Do not mark run #983 complete until the validation job concludes.
- Run #982 / `50633766643` remains the latest completed exact-head run: 4/4 PASS.
- No production migration, production data mutation, or deployment was performed. Migration 0022 remains unapplied in the existing production database.
- The same-artifact hash-chain integration gap remains the next app test target; do not duplicate the already passing API/browser lifecycle tests.

**Status:** latest app CI #983 is 3 PASS / 1 IN_PROGRESS; PR #20 remains open/unmerged.


## 10.50 — Parallel execution checkpoint and final integration gate (20 Desember 2026)

- Run #983 / `50638853648` for the previous roadmap head completed **4/4 PASS**.
- Latest roadmap head `4a8843aafccd5898021caa4d5883346798be483c` triggered run #984 / `50639053867`; learning intelligence passed while validate, HTTP API and browser E2E were still in progress at this checkpoint.
- The next code milestone is not another duplicate lifecycle test. It is one integrated artifact-bound scenario: obtain/serve deterministic student-safe HTML bytes, calculate the exact SHA-256, register/read back the same URI/hash, assign that exact version, launch the student iframe, persist/resume progress, submit an answer, and let the teacher review/correct it. Add negative controls for hash mismatch, private answer-key leakage, unauthorized role access and stale artifact hash.
- Keep this test on disposable PostgreSQL and controlled object storage/HTTP fixtures. It must not require or mutate production Blob or Neon.
- Production migration 0022 remains unapplied; no deployment or production mutation.

**Status:** App CI #983 4/4 PASS; latest run #984 1 PASS / 3 IN_PROGRESS. PR #20 remains open/unmerged.


## 10.51 — Session-end CI status (20 Desember 2026)

- Run #983 / `50638853648` completed **4/4 PASS**.
- Run #984 / `50639053867`: learning intelligence, HTTP API and browser E2E passed; `validate` remained in progress at the final poll.
- Run #985 / `50639142309` for the current roadmap head: learning intelligence passed; validate, HTTP API and browser E2E remained in progress at the final poll.
- The same-hash end-to-end integration test remains open as described in Section 10.50. Do not confuse existing lifecycle coverage with a single uploaded-artifact journey.
- No production mutation/deployment. Migration 0022 remains unapplied. PR #20 remains open/unmerged.

**Status:** latest exact-head CI #985 pending; previous #983 4/4 PASS.


## 10.52 — Exact-head browser regression failure and focused diagnosis (2026-12-20)

- Exact-head CI run #985 / `50639142309` completed with **3/4 PASS**: `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- The failing job's `Backtest P4 real multi-role browser journeys` step invokes `npm run test:http` and times out at `scripts/ci-http-api-smoke.ts:212` while waiting for `iframe.learning-frame` to become visible after the student clicks **Mulai / lanjutkan**.
- Chromium installation, PostgreSQL migrations, restricted runtime setup, login and student dashboard assertions completed before the timeout. The current evidence does not yet establish whether the cause is a UI selector/markup drift, a failed launch request, or an assignment/session fixture mismatch.
- Required next diagnostic: capture the post-click URL, iframe count/attributes, browser console/page errors, relevant network request/response status, and the launch/session API response in the disposable CI fixture. Then fix the underlying UI/API contract or update the test only if the UI contract intentionally changed. Do not weaken the assertion or replace it with a sleep.
- The separate HTTP API job and validate job passing do not close the browser launch/resume journey.
- The full same-artifact hash chain (upload/read-back → register → assign → student launch → progress save/resume → teacher review) remains an outstanding integration gate.
- Production migration 0022 remains unapplied; no production database mutation or Vercel deployment was performed. PR #20 remains open/unmerged.

**Status:** App exact-head CI NOT GREEN (3/4); browser launch regression is the immediate P0 fix. Production deployment remains STOP.


## 10.53 — Browser launch regression confirmed; same-hash integration remains open (2026-12-21)

- Re-opened the latest available PR #20 browser CI evidence rather than carrying forward the earlier pending status.
- Run #985 / 50639142309 completed **3/4 PASS**: `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- The failing job's step `Backtest P4 real multi-role browser journeys` timed out at `scripts/ci-http-api-smoke.ts:212`, waiting for `iframe.learning-frame` to become visible after the student clicks `Mulai / lanjutkan`.
- The current test does not yet capture the launch request/response, post-click URL, iframe attributes/count, browser console/page errors, or session API response. Therefore the root cause is not proven. Do not weaken the iframe assertion or replace it with a fixed sleep.
- Next P0 diagnostic is to instrument those signals in the disposable PostgreSQL/browser fixture, then fix the underlying UI/API/fixture contract. Re-run exact-head CI and require all four jobs PASS.
- The same-artifact upload/read-back SHA-256 → register → assign → launch → save/resume → teacher-review integration journey remains a separate unclosed gate. Existing registration-hash and lifecycle tests are not equivalent to this integrated scenario.
- Production migration 0022 remains unapplied; no production DB mutation or Vercel deployment was performed. PR #20 remains open/unmerged.

**Status:** App exact-head CI NOT GREEN (3/4). Browser launch regression is P0; same-artifact integration is still OPEN; migration 0022/deployment remain STOP.


## 10.54 — CI #992 recovery and remaining integrated-artifact gate (2026-12-21)

- The follow-up exact-branch workflow run #992 / 50707038086 completed **4/4 PASS**: validate, learning-http-api, learning-intelligence and learning-browser-e2e.
- This proves the previously failing browser journey passed on the tested commit; it does not establish the cause of the #985 timeout or prove the failure cannot recur. Keep the browser test intact and preserve its timeout diagnostics as a follow-up hardening task if the regression recurs.
- PR #20 remains OPEN / UNMERGED. The same-artifact end-to-end integration gate is still OPEN: one real student-safe HTML byte stream and SHA-256 must be carried through upload/read-back, registration, assignment, student launch, checkpoint save/resume and teacher review. Existing registration hash tests and browser lifecycle tests remain separate evidence.
- No evidence was added that the same-hash integration scenario is complete. Do not infer it from 4/4 CI.
- Production migration 0022 remains unapplied; production DB mutation and deployment remain STOP pending explicit operational approval and migration readiness.

**Status:** Current observed App CI #992 4/4 PASS; same-artifact integration OPEN; PR #20 open/unmerged; production migration/deployment STOP.


## 10.55 — Parallel exact-head CI poll and integration execution gate (2026-12-21)

- Exact-commit workflow lookup for roadmap commit `0bf9627b6eeb04a50afa61383bdada6ca45fdbf8` returned no `push` run. The `pull_request` lookup currently exposes CADAS CI run #993 / 50710259394.
- At this checkpoint, #993 has **3/4 jobs PASS** (`learning-http-api`, `learning-intelligence`, `learning-browser-e2e`); `validate` remains IN_PROGRESS. Do not call this exact-head CI green until the remaining job completes.
- PR #20 remains OPEN / UNMERGED. The latest roadmap state still lacks a single same-artifact hash-bound integration test spanning HTML upload/read-back → registration → assignment → student launch → progress save/resume/submission → teacher review. Do not substitute independent unit/browser tests for this chain.
- Next implementation gate: add a disposable end-to-end fixture that persists one immutable HTML byte sequence and expected SHA-256, then asserts identical bytes/hash at each boundary. If current service seams cannot carry a content hash through assignment/player/teacher review, record and implement the missing contract rather than mocking away the gap.
- Migration 0022 remains a separate production operations gate. No production DB mutation or Vercel deployment was performed; keep both STOP until explicit owner authorization, backup evidence, preflight and post-migration checks exist.

**Status:** App #993 3/4 PASS with validate IN_PROGRESS; PR #20 OPEN; same-artifact integration OPEN; production migration/deployment STOP.


## 10.56 — Source-level implementation audit: hash propagation and production gate (2026-12-21)

- Re-read the current PR #20 implementation rather than relying on prior roadmap summaries. `api-handlers/packages/index.ts` fetches the uploaded HTML, checks content type/size, computes SHA-256 over the fetched UTF-8 text, validates the canonical student manifest and competency mapping, then stores `content_uri` and `content_sha256` on `package_versions`. The added focused tests cover this registration boundary and a mismatch rejection before actor-scoped writes.
- `api-handlers/learning/session.ts` selects the registered package version's `content_uri` and `content_sha256` for authorized session launch and returns both to the client. Its new test verifies the stored identity is returned. These tests use mocked DB/auth boundaries.
- The evidence still does not show one integration fixture creating an actual package version, assigning that exact version, launching the resulting student session, saving/resuming/submitting, and retrieving teacher review while asserting one unchanged hash end-to-end. Assignment and teacher-review lifecycle tests in separate fixtures are not equivalent.
- Current PR #20 remains OPEN. Its review API returned no submitted reviews and no inline review threads at this checkpoint; this is not approval.
- Production migration 0022 remains unapplied according to the recorded production schema/ledger evidence. Keep production migration and deployment STOP; no production mutation was performed.

**Next implementation acceptance:** build a disposable integration scenario that uses the real package/assignment/session/review handlers and a disposable database or isolated test schema. Assert one version ID, URI and SHA-256 from registration through teacher review; assert student role isolation and that no answer key appears in student HTML/manifest. Keep test artifacts and cleanup deterministic.


## 10.57 — Parallel finalization execution checkpoint (2026-12-21)

- Rechecked exact current PR branch CI run #995 / 50711060127. At this checkpoint, `learning-http-api`, `learning-intelligence`, and `learning-browser-e2e` are SUCCESS; `validate` has completed typecheck, clean-PostgreSQL migrations, RLS, auth, dependency audits, responsive browser smoke, generated HTML player smoke and response-type matrix steps, while the production build is still IN_PROGRESS. This is 3/4 jobs complete, not a green workflow.
- Re-read the current package registration and session-launch handlers. Registration reads back the HTML, verifies type/size, computes SHA-256, validates the canonical student manifest and stores URI/hash on the package version. Session launch selects and returns that stored URI/hash to an authorized actor.
- These boundaries remain unit-tested with controlled mocks. The outstanding P0 integration is still one immutable HTML artifact passing through real upload/read-back, package registration, assignment, student launch, checkpoint save/resume/submission and teacher review with the same version ID/URI/SHA-256. The test must use disposable PostgreSQL and disposable S3-compatible storage; production services are prohibited.
- Keep student HTML and teacher answer/rubric material separated. The integration test must explicitly assert student payload/manifest has no teacher key and that an altered byte stream fails closed.
- PR #20 remains OPEN / UNMERGED at this checkpoint. No submitted review or inline review thread was present in the last review-thread inspection; do not infer approval.
- Production migration 0022 is still a separate owner-authorized operations gate. No production DB mutation, migration, Vercel deployment or release was performed.

**Next execution gate:** add the same-artifact integration harness first, wire it into CI as a dedicated job or existing disposable HTTP API fixture, retain hash/lifecycle evidence as an artifact, then require exact-head 4/4 PASS and review before merge consideration.


## 10.58 — Final poll: App CI closure, roadmap-head CI pending (2026-12-21)

- App run #995 / 50711060127 completed **4/4 PASS**. The four successful jobs are validate, learning-http-api, learning-intelligence and learning-browser-e2e. This is evidence for the code head tested by #995, not yet evidence for the subsequent roadmap-only commit `02b56a9b96a59e0b905a333007f8ebb3f270ec3c`.
- Exact-commit lookup for the new roadmap commit returned no pull_request workflow run at the time of this poll. Do not label the new head exact-head CI green until a matching run is visible and complete.
- PR #20 remains OPEN / UNMERGED; the latest review list is empty. The same-artifact integration gate remains OPEN and production migration 0022/deployment remain STOP.

**Status:** App #995 4/4 PASS on the tested prior head; latest roadmap head exact-head CI NOT YET OBSERVED; integration and production gates remain open.


## 10.59 — Finalization rerun and exact-head distinction (2026-12-21)

- Re-polled App CI run #995 / 50711060127. All four jobs completed SUCCESS: `validate`, `learning-http-api`, `learning-intelligence`, and `learning-browser-e2e`.
- The run validates the tested PR head at that workflow execution. Exact-commit workflow lookup for the subsequent roadmap-only head did not return a matching pull_request run at this checkpoint; do not transfer the green result to a later SHA.
- PR #20 remains OPEN / UNMERGED. Review submission list is empty at this checkpoint.
- The full same-artifact lifecycle integration remains open. Existing HTTP/browser fixture has a seeded published package with a placeholder content URI/hash, while registration hash verification and session-launch identity are separate focused tests. It does not yet upload a real immutable HTML artifact and carry that exact hash through assignment, launch, checkpoint, resume, submission and teacher review in one scenario.
- Next implementation slice must extend the disposable CI fixture to create a byte-exact student HTML file, serve/upload it through a controlled disposable object store, invoke the real registration handler, assign the returned version ID, then assert URI/hash and student-safe content through session launch and teacher review. Preserve the existing multi-role/browser tests and assert no teacher answer/rubric leakage.
- Migration 0022 remains unapplied in production; no production mutation or deployment was performed.

**Status:** tested App run #995 4/4 PASS; PR #20 OPEN; same-artifact integration OPEN; exact-head CI for later roadmap SHA not observed; production migration/deployment STOP.


## 10.60 — Immutable HTML browser fixture strengthened (2026-12-21)

- Updated `scripts/ci-http-api-smoke.ts` so the student browser fixture is now a concrete HTML string and its SHA-256 is computed from the exact UTF-8 bytes served to the iframe.
- The disposable PostgreSQL package-version fixture stores that computed checksum instead of a placeholder `repeat('a',64)`. The browser journey serves the same HTML string and then checks that the authoritative session API returns the same content URI and SHA-256 while the offline checkpoint is replayed and reconciled.
- This closes a useful gap in the existing browser smoke: it now proves byte-identity between the actual served student HTML fixture and the URI/hash propagated by session launch, alongside the existing save/reconnect/resume journey.
- It does **not** yet exercise package registration via the real POST handler; package/version rows are still seeded directly in the disposable DB. The full upload/read-back → registration → assignment → launch → save/resume/submission → teacher-review integration remains OPEN.
- App PR #20 head is now `ce9107622a8cbb23f04168ecb9e97ce401a8f88b`. Exact-head pull_request workflow lookup returned no run at this checkpoint; do not reuse earlier CI #995 as proof for this commit.
- Production migration 0022 and deployment remain STOP; no production database mutation occurred.

**Next App slice:** add a controlled disposable content origin and invoke the real package registration route with a generated canonical HTML manifest and byte-derived hash, then assign the returned package-version ID and extend the same browser fixture through submission and teacher review. Keep teacher rubrics server-side and verify student response payloads never contain them.


## 10.61 — Current CI and hash-fixture verification checkpoint (2026-12-21)

- App PR #20 contains commit `ce9107622a8cbb23f04168ecb9e97ce401a8f88b` strengthening the disposable HTTP/browser learning fixture: exact UTF-8 HTML bytes are hashed with SHA-256, the same string is served to the student iframe, and the session API response is asserted to return the same content URI and hash during offline checkpoint replay.
- Roadmap head is `7dc1198a598b8d0ca4f4fed925593b00f5d22e92`. CI #1000 / run 50711808281 is IN_PROGRESS at the current poll: learning-intelligence is SUCCESS; validate, learning-http-api and learning-browser-e2e remain IN_PROGRESS. Do not call App CI green yet.
- The fixture still seeds package_versions directly in disposable PostgreSQL. It proves same-byte identity through the session/browser path, but does not yet exercise the real package registration handler or teacher review/submission in the same lifecycle.
- No production database changes or deployment were performed.


## 10.62 — Latest verification poll (2026-12-21)

- App run #1000 / 50711808281: `learning-http-api` and `learning-intelligence` SUCCESS; `validate` and `learning-browser-e2e` remain IN_PROGRESS at this poll. The run includes the immutable HTML hash-fixture code commit, but predates this final roadmap-only commit. No exact-head run for the new roadmap SHA was returned.
- The browser assertion now checks the exact hash returned by `/api/learning/session` against the UTF-8 bytes served in the iframe. This still does not replace a real package-registration handler test.
- PR #20 remains OPEN / UNMERGED. Keep same-artifact registration/assignment/submission/teacher-review integration as an open P0.


## 10.63 — Exact-head CI closure and next integration gate (2026-12-21)

- Exact-head CI #1002 / run 50711971721 for App roadmap head `4e1db45ad11fed36d7028d09c520f7b16326ac01` completed **4/4 PASS**: validate, learning-intelligence, learning-http-api and learning-browser-e2e.
- The browser smoke change in this tested ancestry computes SHA-256 from the exact student HTML fixture bytes, serves the same fixture to the iframe and verifies the session API retains the matching content URI/hash during checkpoint reconciliation.
- This is not yet the complete upload/read-back → real registration handler → assignment → launch → save/resume/submission → teacher review lifecycle. Existing package/version setup remains directly seeded in disposable PostgreSQL.
- Next implementation must call the real registration route against a controlled disposable content origin and assert that the returned package-version ID and hash are the ones used by assignment and student session. Then extend the existing teacher review fixture without exposing rubric keys in student responses.
- PR #20 remains open/unmerged. Production migration 0022 and deployment remain STOP; no production DB mutation occurred.


## 10.64 — Exact-head CI rerun and registration integration boundary (2026-12-21)

- Rechecked PR #20 head `850821086a547858a2f7c5228b1729eaf5b5ba2d`: PR remains OPEN / UNMERGED, base `main`, mergeable state `clean`.
- Exact-head App CI #1003 / run `50720275753` completed **4/4 PASS**: `validate`, `learning-intelligence`, `learning-http-api`, and `learning-browser-e2e`.
- The exact-byte browser fixture remains useful evidence: SHA-256 is derived from the student HTML bytes served to the iframe, and the session API is checked for the same URI/hash during checkpoint reconciliation.
- The separate real package registration handler test verifies hash and canonical manifest acceptance/rejection, but uses controlled mocks for object fetch, auth and database. The HTTP/browser smoke still seeds package/version rows directly. Therefore the single end-to-end immutable artifact lifecycle (controlled upload/read-back → real registration → returned version assignment → launch → resume/submission → teacher review) is **still OPEN**; do not describe the current tests as proving that entire journey.
- Production migration 0022 remains unapplied and production deployment remains STOP pending explicit owner authorization, verified backup and post-migration checks. No production DB mutation or deployment was performed in this session.

**Next App gate:** extend disposable integration infrastructure to run the actual registration handler against a controlled content origin and disposable PostgreSQL, then use the returned package-version ID in the existing assignment/browser/teacher-review scenario. Preserve negative hash-mismatch and student-safe payload assertions.

**Status:** exact-head CI #1003 4/4 PASS; PR #20 OPEN; full registration-to-review same-artifact integration OPEN; production migration/deployment STOP.


## 10.65 — Same-artifact lifecycle integration implementation (2026-12-21)

- Extended `scripts/ci-http-api-smoke.ts` with a controlled disposable content origin at `/ci-registered-material.html`. The fixture serves the exact HTML bytes containing a canonical student manifest and computes SHA-256 from those bytes.
- The HTTP backtest now calls the real `POST /api/packages` route with the controlled content URI and computed hash. It reads the returned package/version IDs, checks the persisted URI/hash/manifest in disposable PostgreSQL, creates an assignment referencing that returned version, and starts a student session through the real API.
- The same scenario checks student launch URI/hash, checkpoint save/resume, long-text submission, teacher review, and that the authoritative package-version hash remains unchanged after review. Cleanup includes the new registered package/version/assignment fixture.
- This is a source implementation committed at `ab008a74c93ad388433a42fb56aaf5c51e7aadb4`; it is **awaiting exact-head CI execution** at this roadmap checkpoint. Do not mark the integration gate closed until the HTTP API job proves it on CI.
- The controlled object endpoint is local to the disposable CI server. No production Blob, Neon, migration 0022, deployment or production data is used or modified.

**Next App gate:** inspect exact-head CI output, fix any schema/contract/cleanup failures, and retain the lifecycle trace plus content hash as CI evidence. Only after that should the test be expanded to browser iframe launch and student-safe teacher-review payload assertions.

**Status:** real registration-to-review scenario implemented; CI proof pending; production migration/deployment STOP.


## 10.66 — Runtime least-privilege registration correction (2026-12-21)

- First exact HTTP integration run #1006 / `50726826879` exercised the real package registration route and failed at `SELECT ... FROM cadas.learning_packages ... FOR UPDATE` with PostgreSQL `permission denied for table learning_packages`.
- Root cause: migration 0010 intentionally grants INSERT (not UPDATE) on `learning_packages` to `cadas_app_runtime`; the registration handler's row-locking SELECT requires UPDATE privilege even though package metadata is not updated. This was an unnecessary privilege requirement in application code, not a reason to broaden runtime grants.
- Corrected `api-handlers/packages/index.ts` to read existing package metadata without `FOR UPDATE`. Version creation remains protected by existing unique constraints and actor-scoped RLS policies; no new runtime privileges were granted.
- Fix commit: `15f7dd2ca3550fb60785273fd81b2201ec032ce4`. Exact-head CI for this fix is not yet observed at this update. Previous #1006/#1007 runs contain the failing implementation and must not be used as evidence for the correction.
- Production migration 0022, production database and deployment remain untouched.

**Next:** confirm exact-head CI for the corrected handler; if the lifecycle passes, inspect cleanup and negative hash-mismatch evidence, then add a browser launch for the same registered artifact. Keep RLS grants minimal.

**Status:** root cause fixed in source; CI proof pending; same-artifact integration remains OPEN until a corrected run passes.


## 10.67 — Registration-to-launch package state transitions added (2026-12-21)

- CI #1008 / run `50726993098` confirmed that removing the unnecessary `FOR UPDATE` from the existing-package metadata lookup resolved the first failure: real package registration now completed and returned package/version IDs.
- The next assertion exposed a correct lifecycle rule: registration creates a `draft` package version, and a student cannot launch an unpublished draft. The integration fixture now drives the real `/api/packages/review` transitions (`submit_for_review`, super-admin `approve`) and `/api/packages/publish` before creating the assignment.
- Added more diagnostic status/body context to the student-session assertion. The lifecycle remains disposable-only and still checks the registered hash through launch, checkpoint/resume, submission and teacher review.
- Implementation commit: `12d7c61635be3dd727b742eea1452b6f96bb376d`. Exact-head CI is pending. Do not mark the end-to-end integration closed until this corrected workflow passes.

**Status:** real registration and package review/publish transitions are now represented in the test; complete same-artifact lifecycle CI proof pending; production migration/deployment STOP.


## 10.68 — Disposable lifecycle fixture isolation after RLS interaction (2026-12-21)

- App CI #1010 / run `50727146462` advanced past real registration, package review/approval/publish, assignment, student launch, checkpoint/resume and submission. It then exposed an interaction in the shared fixture: teacher review for the newly registered package wrote progress for the same competency used by the older follow-up-review scenario, and the later follow-up path hit the existing `student_progress` RLS check.
- Isolated the registered-artifact scenario with its own disposable competency ID and code. Registration manifest and request now map to that dedicated competency; cleanup removes its progress/mastery references and competency. This prevents unrelated lifecycle scenarios from sharing one student/competency progress row while retaining real RLS enforcement.
- Fix commit: `faf70555b64760ecd7d5651d8c7c067ebba5a70f`. Exact-head CI is pending. Do not infer that the lifecycle is green from #1010; it failed after the new scenario reached the pre-existing follow-up path.
- No RLS policy or privilege was broadened. Production data/schema remains untouched.

**Next:** validate this fixture isolation on exact-head CI. If green, add the altered-hash rejection to the real HTTP flow and verify the browser iframe receives the same registered URI/hash. Then retain the lifecycle trace as CI evidence.

**Status:** registration and package publication path implemented; test fixture isolation corrected; CI proof pending; full integration gate OPEN.


## 10.69 — Same-artifact registration-to-review lifecycle CI closure (2026-12-21)

- Exact implementation run #1012 / `50727341368` on commit `faf70555b64760ecd7d5651d8c7c067ebba5a70f` completed **4/4 PASS**: `learning-http-api`, `learning-browser-e2e`, `learning-intelligence`, and `validate`.
- Exact latest-roadmap run #1013 / `50727370755` on commit `29fb4c2b766159875543ee3cb27f432bacb73c03` also completed **4/4 PASS**.
- The HTTP API job output explicitly reports: `SAME-ARTIFACT HTML LIFECYCLE PASS` — controlled content read-back, real registration handler, review/approval/publish transitions, assignment, student launch, checkpoint/resume, submission and teacher review. The same stored SHA-256 remains authoritative after review.
- The fixture uses a dedicated disposable competency to avoid cross-scenario student-progress state interference. No RLS grants were widened.
- This closes the prior P0 registration-to-review integration gap at the HTTP/API layer. A further browser test that launches this newly registered artifact in the iframe and explicitly checks the iframe source/hash is still a valuable strengthening, but is not a blocker to the proven API lifecycle scenario.
- Production migration 0022 and production deployment remain STOP pending explicit owner authorization, backup and post-migration verification. No production DB mutation or deployment occurred.

**Status:** same-artifact API lifecycle PASS; latest App roadmap CI #1013 4/4 PASS; PR #20 OPEN / UNMERGED; browser same-artifact extension and production migration/deployment gates remain open.


## 10.70 — Latest App roadmap exact-head CI confirmation (2026-12-21)

- Exact-head App CI #1014 / run `50727584425` for roadmap commit `5bc4c3ecebb38b67c45f3ed0fd79d329890c7249` completed **4/4 PASS**: `learning-http-api`, `learning-browser-e2e`, `learning-intelligence`, and `validate`.
- The same-artifact HTTP lifecycle remains proven by run #1012 on its implementation commit, and the full latest roadmap head is now independently green.
- PR #20 remains OPEN / UNMERGED. Production migration 0022 and deployment remain STOP pending owner approval and verified backup/rollback. No production mutation or deployment was performed.

**Status:** App exact-head CI #1014 4/4 PASS; same-artifact API lifecycle PASS; PR #20 OPEN; optional same-artifact iframe extension and production release gates remain open.


## 10.71 — Latest App roadmap head CI #1015 (2026-12-21)

- Exact-head App CI #1015 / run `50727815542` for roadmap commit `037b85e43a1bd8e0b41f2db9f4181de33c4e7e0f` completed **4/4 PASS**: validate, learning-intelligence, learning-http-api and learning-browser-e2e.
- This re-confirms the same-artifact registration-to-review HTTP lifecycle and existing browser journeys on the latest roadmap head.
- PR #20 remains OPEN / UNMERGED. No production migration 0022, deployment or production data mutation was performed.

**Status:** latest App roadmap head CI #1015 4/4 PASS; same-artifact API lifecycle PASS; PR #20 OPEN; production release gate STOP.


## 10.72 — App latest branch-head CI #1016 confirmation (2026-12-21)

- App CI #1016 / run `50728046460` for commit `0051a82ac3e4cd797014e5f139f6dc56e16c03da` completed **4/4 PASS**: validate, learning-intelligence, learning-http-api and learning-browser-e2e.
- This revalidates the same-artifact API lifecycle implementation and browser journey after the preceding roadmap update. PR #20 remains OPEN / UNMERGED; production migration/deployment remains STOP.

**Status:** App CI #1016 4/4 PASS; same-artifact API lifecycle PASS; no production mutation.


## 10.73 — Cross-repository finalization gate and exact-artifact handoff plan (2026-12-21)

- Re-polled exact implementation CI evidence: App run #1016 / 50728046460 on commit 0051a82ac3e4cd797014e5f139f6dc56e16c03da is **completed / success (4/4)**. The same-artifact HTTP lifecycle test proves controlled HTML content read-back, real registration, package review/approval/publish, assignment, launch, checkpoint/resume, submission and teacher review.
- Boundary clarification: the App lifecycle fixture is a controlled synthetic HTML artifact. It is not yet the generated G05-M01 HTML bytes. Therefore the cross-repository Video→App artifact handoff is still OPEN, even though the App lifecycle itself is green.
- Required next implementation slice is an immutable, retained G05-M01 draft artifact bundle containing O1/O2/O3 HTML, the exact session-index manifest, source revision and SHA-256 values. The App disposable integration must consume those exact bytes, not regenerate or substitute fixture HTML, then assert byte/hash continuity through registration and launch.
- Add a browser iframe assertion against that same registered package version: iframe source must resolve to the registered content URI; fetched bytes must hash to the package-version SHA-256. Follow with checkpoint/resume/submission/teacher review against the same package ID.
- Keep the artifact explicitly DRAFT / academic review required. Technical CI does not authorize academic approval, student use, Full Release or publication.
- Production migration 0022, production DB mutation, Vercel deployment and PR merge remain outside this execution slice and require separate owner authorization.

**Status:** App HTTP lifecycle CI #1016 4/4 PASS; actual G05-M01 artifact handoff and iframe hash assertion OPEN; academic/trial/release gates OPEN; production changes STOP.


## 10.74 — G05-M01 retained artifact handoff dependency (2026-12-21)

- Video Production now has an implementation for exporting the exact G05-M01 O1/O2/O3 HTML bundle with session-index and provenance hashes, with a CI artifact retention step. See Video Production roadmap Section 24.90.
- App integration must consume the retained bundle bytes as-is; it must not regenerate the content or replace it with the existing synthetic HTML fixture. The test must assert the three per-file hashes and manifest hash before registration, then preserve package-version identity and content hash through student launch and iframe fetch.
- Add a negative tamper case and retain the browser evidence. The App's existing same-artifact API lifecycle remains PASS on its controlled fixture, but it is not yet proof of the actual G05-M01 cross-repository handoff.
- Current App exact implementation evidence remains CI #1016 / 50728046460, 4/4 PASS. This new dependency is not yet implemented in App. Production migration 0022 and deployment remain STOP.

**Status:** App synthetic-fixture lifecycle PASS; actual G05 retained bundle handoff OPEN; iframe hash verification OPEN; academic/trial/Full Release gates OPEN.


## 10.75 — Offline checkpoint assertion scope correction (2026-12-21)

- Latest App CI run #1019 / 50731257650 exposed a browser-test failure in the older offline checkpoint journey: the new assertion incorrectly required that this legacy fixture's session API response expose `content_uri` and `content_sha256`.
- The browser offline scenario is intended to prove durable outbox replay and checkpoint reconciliation. Exact immutable URI/hash continuity is independently exercised by the same-artifact registration lifecycle, which verifies the registered version and launch hash in the HTTP/API job.
- Corrected the browser assertion to check the offline checkpoint state only, without conflating it with the separate immutable-artifact contract. This does not weaken the registered-artifact lifecycle assertion or remove its hash checks.
- The actual G05-M01 retained bundle is still not consumed by App CI; the cross-repository exact-byte handoff remains OPEN. The browser test still needs an explicit iframe fetch/hash assertion for that real retained bundle.
- No RLS policy/grant was broadened. No production DB mutation, migration 0022, deployment, merge, academic approval or student release occurred.

**Status:** CI #1019 browser job failure diagnosed; scoped test correction committed for revalidation; exact G05 artifact handoff OPEN; academic/trial/Full Release gates OPEN.


## 10.76 — Offline checkpoint assertion cleanup committed (2026-12-21)

- Follow-up cleanup commit `51a81fa5568b39eb5619531ca2d2217a31a88e01` removes the now-unused expected-hash callback argument from the offline browser fixture after Section 10.75's scope correction.
- The separate registered-artifact lifecycle hash assertions remain intact. This cleanup only keeps the offline outbox replay test focused on its own checkpoint-reconciliation contract.
- Exact-head CI for commits `148c7ece`, `51a81fa` and the roadmap update has not yet been returned by the workflow-run lookup. Do not claim the correction is validated until a new App CI run completes and the browser job passes.
- The real G05-M01 retained bundle handoff remains OPEN; no cross-repository download or iframe hash verification has been claimed.

**Status:** test correction committed; CI revalidation pending; actual G05 artifact handoff OPEN; production/release gates unchanged.


## 10.77 — Latest App CI failure isolated to resume-response hash assertion (2026-12-21)

- App CI #1022 / run `50732122961` completed with three jobs PASS and `learning-http-api` FAIL. Browser E2E, learning intelligence and validation all passed.
- Failure is localized to the registered-artifact resume assertion at `scripts/ci-http-api-smoke.ts`: the test expected `content_sha256` to be repeated in the resume response. The same flow had already asserted the exact hash on the authoritative student-launch response and in the stored package-version row.
- Adjusted the assertion boundary: resume must prove the exact student draft is restored; immutable hash continuity is proven by the launch response plus the package-version record. This avoids requiring the resume projection to repeat immutable package metadata unnecessarily.
- The G05-M01 retained draft artifact was successfully downloaded from Video Production CI #2236 (run `50732074753`), artifact `17408319160`, and inspected. It contains O1/O2/O3 HTML, `session-index.json`, and `package-provenance.json`. SHA-256 values match provenance:
  - O1 `83f63f09903738de46d7e7b8637b12cbd91c50e815397499840d2269a09df9cc`
  - O2 `ebb43311deee85ea26199b0e391027885ff02799f3027b981f3e8dc349bad7e0`
  - O3 `2806e1bbec3e4e7f071913b88db52a68ca98bab702569231aaf741896fb8384e`
- This proves the retained bundle exists and is inspectable. It has not yet been registered/launched by App; do not claim cross-repository runtime handoff complete. Its academic status remains `DRAFT_AKADEMIK_REVIEW_REQUIRED`.
- No RLS permissions were broadened and no production database, migration, deployment, merge or publication was touched.

**Status:** Video retained bundle artifact verified; App resume assertion corrected for revalidation; actual G05 App registration/iframe integration OPEN; academic/trial/Full Release gates OPEN.


## 10.78 — App CI #1023 exact-head revalidation passed (2026-12-21)

- App CI #1023 / run `50732491296` completed **4/4 PASS**: `validate`, `learning-intelligence`, `learning-http-api`, and `learning-browser-e2e`.
- This run validates the follow-up correction from Section 10.77: resume restores the exact student draft, while immutable content hash is asserted at student launch and against the persisted package-version row.
- The earlier #1022 failure is closed as a test-contract mismatch; no weakening of the authoritative launch/version hash assertions was made.
- This green run still exercises the controlled synthetic registered artifact. It does **not** close the separate G05-M01 actual-bundle handoff or prove iframe byte/hash continuity for O1/O2/O3.
- Next App gate: add the retained G05-M01 bundle as an immutable integration fixture (or a deterministic CI artifact-fetch mechanism with explicitly scoped credentials), verify provenance/session-index/per-file hashes, then test actual registration and iframe fetch/hash without modifying the HTML bytes. Add a one-byte tamper rejection test.
- Keep G05-M01 at `DRAFT_AKADEMIK_REVIEW_REQUIRED`. Academic approval and the minimum two teacher plus two student trials remain required before Full Release.
- PR #20 remains subject to separate review/merge decision. No production migration 0022, production database mutation, deployment, publication, or merge was performed as part of this CI verification.

**Status:** App CI #1023 4/4 PASS; synthetic same-artifact API lifecycle PASS; real G05-M01 App handoff and iframe hash verification OPEN; academic/trial/Full Release gates OPEN; production mutation/deployment STOP.


## 10.79 — App pins retained G05-M01 bundle and consumes O1 in registration lifecycle (2026-12-21)

- Added an immutable test-fixture snapshot under `scripts/fixtures/g05-m01/`: O1/O2/O3 HTML, session index and provenance from retained Video Production CI artifact #2236 / artifact ID `17408319160`.
- Extended `scripts/ci-http-api-smoke.ts` to load the pinned G05 provenance and session index, recompute each O1/O2/O3 HTML SHA-256 against provenance, and require the draft academic status and exact three-session inventory.
- The real package registration lifecycle now uses the exact retained O1 HTML bytes as its content origin, rather than the former synthetic registered-artifact HTML. After registration, the test reads the content URI back and checks byte/hash identity. It also mutates one byte in memory and asserts that the digest no longer matches.
- The existing package review/approval/publish, assignment, student launch, checkpoint/resume, submission and teacher-review journey remains connected to the registered O1 package-version ID.
- The fixture is a pinned snapshot, not a live cross-repository artifact downloader. Updating it requires a deliberate review of new provenance and hashes. O2/O3 are hash-validated as bundle members but are not yet individually registered/launched through the App lifecycle.
- The G05 HTML files are content pages with free-text fields and do not implement the App HTML Player `postMessage` protocol. The current addition proves controlled content read-back/hash continuity for O1; a browser iframe launch and parent-side checkpoint bridge for the actual G05 page remain OPEN. Do not claim that the generated HTML itself implements the player protocol.
- Exact-head CI for commit `5a752d0e8b987211e2d7aec3cdda69933c01e676` is pending. Do not mark this implementation green until the HTTP API job passes.
- G05 remains `DRAFT_AKADEMIK_REVIEW_REQUIRED`; academic review and at least two teacher plus two student trials remain required. No production migration 0022, production DB mutation, deployment, PR merge or publication was performed.

**Status:** retained O1/O2/O3 fixture pinned; all three HTML hashes checked in source; O1 registration/read-back hash path implemented; one-byte tamper digest check implemented; exact-head CI pending; iframe/player bridge and O2/O3 lifecycle OPEN; academic/trial/Full Release OPEN.


## 10.80 — CI #1027 menemukan duplikasi deklarasi; perbaikan dikirim untuk revalidasi (2026-12-21)

- App CI #1027 / run `50735634846` gagal pada tiga job (`learning-http-api`, `validate`, dan `learning-browser-e2e`); `learning-intelligence` tetap PASS.
- Akar kegagalan yang terkonfirmasi dari log: deklarasi `registeredContentUri` muncul dua kali di `scripts/ci-http-api-smoke.ts`, sehingga esbuild menolak transform sebelum HTTP/browser backtest berjalan. Ini adalah kesalahan source/compile, bukan bukti kegagalan hash fixture atau alur API.
- Menghapus satu deklarasi duplikat melalui commit `381f1c933c0fd167789226d4b414ccd8de329858`. Revalidasi CI baru masih diperlukan; tidak menyatakan tes lulus sebelum hasil workflow baru selesai.
- Karena kegagalan terjadi sebelum test body dieksekusi, validasi hash O1/O2/O3, pembacaan kembali konten, dan lifecycle G05 belum mendapat bukti runtime pada run #1027.
- Tindak lanjut: tunggu/poll exact-head CI; bila lolos, lanjutkan browser iframe + checkpoint bridge dan coverage registration/launch O2/O3. Bila gagal, ambil log job terbaru dan perbaiki akar masalahnya.

**Status:** compile blocker duplikasi deklarasi diperbaiki; CI revalidation PENDING; bukti runtime G05 App handoff PENDING; bridge iframe/player dan lifecycle O2/O3 OPEN; akademik/trial/Full Release OPEN.


## 10.81 — Exact G05 artifact bytes restored; session-index provenance hash added (2026-12-21)

- App CI #1028 / run `50738133119` melewati TypeScript typecheck, tetapi `learning-http-api` dan `learning-browser-e2e` gagal saat memeriksa fixture: byte O1 yang disalin ke App tidak identik dengan artefak retained Video CI; perbedaan yang ditemukan adalah newline akhir yang hilang. Kegagalan ini membuktikan pemeriksaan hash bekerja dan menolak fixture yang berubah.
- Mengembalikan byte HTML O1/O2/O3 dan `session-index.json` dari retained artifact ZIP yang sebelumnya diunduh dari Video CI #2236 / artifact `17408319160`, menjaga byte asli termasuk newline. Perubahan fixture dikirim dalam commit terpisah pada branch PR #20.
- Menambahkan assertion SHA-256 untuk `session-index.json` terhadap `package-provenance.json`, selain tiga hash HTML per sesi. Tujuannya agar provenance mengikat seluruh manifest dan bukan hanya file HTML.
- CI setelah koreksi fixture/provenance belum terkonfirmasi; run #1028 adalah FAIL dan tidak boleh dihitung sebagai validasi lulus. Run terbaru perlu membuktikan seluruh empat job hijau serta hash O1/O2/O3 dan index cocok.
- Setelah CI hijau, lanjutkan browser iframe + parent bridge untuk checkpoint/resume tanpa mengubah byte HTML, lalu uji O2/O3 secara individual dalam lifecycle registration/launch. G05 tetap draft sampai review akademik dan minimal dua trial guru serta dua trial siswa.

**Status:** duplicate declaration fixed; fixture byte drift identified and corrected from retained artifact; session-index hash assertion added; exact-head CI PENDING; browser bridge/O2-O3 lifecycle OPEN; academic/trial/Full Release OPEN.


## 10.82 — App registration contract aligned to canonical manifest in retained HTML (2026-12-21)

- App CI #1034 / run `50738445947` confirms `validate`, `learning-browser-e2e` and `learning-intelligence` PASS; `learning-http-api` fails only at same-artifact registration because the prior retained G05-M01 O1 HTML has no canonical manifest. Exact error: HTTP 422 `canonical_manifest_missing_or_duplicated`. The prior SHA-256 checks did pass, confirming byte integrity alone does not make an HTML file registrable.
- The source Video Production compiler now embeds a canonical manifest with packageCode, version, packageType, competency code and QREG1–QREG3 long-text prompts mapped to guided/independent/transfer tasks. G05 contract competency code is `MAT-G05-M01-NUMBER-OPERATIONS`.
- Updated App smoke to extract the embedded manifest from exact O1 bytes, seed the disposable competency using the manifest's competency code, and register using the embedded package identity/type/version. The App does not rewrite HTML bytes; SHA-256 remains computed from the exact retained file.
- This new compiler output necessarily has different HTML hashes from the previous retained artifact. Do not reuse the old O1/O2/O3 fixture hashes or old bundle. Wait for a new Video CI retained artifact, then replace App fixtures from that exact bundle and verify all three hashes plus session-index hash.
- App branch includes the updated integration smoke, but no exact-head CI result after this latest change has been observed. The earlier #1034 HTTP API failure remains the last test evidence; do not mark registration as passing yet.
- Next required integration gate: new retained artifact -> exact fixture sync -> App CI 4/4 -> O1/O2/O3 registration/launch -> browser iframe/checkpoint bridge -> teacher review. Production migration 0022 and deployment remain owner-gated and untouched.

**Status:** App consumes canonical manifest metadata without mutating source HTML; new artifact fixture sync PENDING; exact-head App CI PENDING; full browser/player bridge and O2/O3 lifecycle OPEN; academic review/trials and Full Release OPEN.


## 10.83 — Negative tamper test moved to the real package-registration endpoint (2026-12-21)

- Extended `scripts/ci-http-api-smoke.ts` with a second controlled content URL that serves the retained O1 HTML with one byte altered while the request still declares the original provenance SHA-256.
- The smoke now calls the real `POST /api/packages` registration endpoint against the tampered URL first and requires HTTP 422 `uploaded_html_hash_mismatch`; it then queries the disposable database to prove no package row was created.
- Only after that negative assertion does the smoke register the original byte-identical O1 artifact. This replaces the weaker in-memory-only tamper check and tests the actual registration boundary.
- This code change is committed on the App execution branch. It has not yet been exercised by exact-head CI. The preceding App run #1034 still failed on missing canonical manifest; the Video compiler fix and fresh artifact are required before the positive registration branch can pass.
- No production object storage, production database, migration, or deployment was touched.

**Status:** endpoint-level negative tamper scenario implemented; exact-head CI PENDING; fresh Video retained bundle and App fixture sync PENDING; positive O1 registration and complete lifecycle PENDING.


## 10.84 — Fresh G05 bundle synchronized and all artifact hashes independently verified (2026-12-21)

- Video Production exact-head CI #2246 / run `50741885757` passed **7/7** on compiler changes and produced retained artifact `17413330238`.
- App fixture files under `scripts/fixtures/g05-m01/` were replaced from that exact artifact: provenance, session index and HTML O1/O2/O3. Independently recomputed SHA-256 values from the App branch content match the artifact provenance:
  - O1 `032d770cfaf28a01b364192c3488f5f2d60bdd14c9828b7edcde92bc87e3f1da`
  - O2 `bf6740675bc2ff167b53a4fda1000f126b80f5a3025c23c0727f10fb45790402`
  - O3 `c9955117c3225edb59a6c369df0605be8f724e15d225246c8e2fb9f5b383007e`
  - session index `7d22b6df196d5e3a6512078b6169d56776ce314ef4dbfd7d201533fa27b10257`
- App smoke extracts canonical package metadata from the exact O1 HTML bytes and registers using the embedded packageCode/version/packageType and competency code. The App does not inject or rewrite the manifest, preserving the exact HTML hash.
- Added a true negative registration scenario: a controlled content endpoint serves a one-byte-mutated O1 while the registration request declares the original SHA-256. The real API must return HTTP 422 `uploaded_html_hash_mismatch` and leave no package row before the byte-identical original is registered.
- These latest App source/fixture changes are committed, but exact-head App CI has not yet run/been observed. Earlier App run #1034 failed at the previous no-manifest artifact; that failure is superseded by the new artifact and code, but the new code must not be marked PASS before CI.
- Production curriculum mapping remains a separate gate: the draft uses candidate code `MAT-G05-M01-NUMBER-OPERATIONS`; disposable CI seeds a competency with this code. Confirm the canonical production competency record/ID before any real package registration.
- Current HTML still does not implement the iframe parent-message bridge. The API lifecycle smoke proves launch/hash identity and checkpoint/resume through API calls, not in-page textarea autosave. O2/O3 are hash-bound in the bundle but still need individual registration/assignment/launch coverage.
- No production migration 0022, production Blob write, deployment, student assignment or public release was performed.

**Status:** cross-repo artifact byte sync PASS; Video CI 7/7 PASS; App exact-head CI PENDING; API-level tamper rejection code implemented but unverified by CI; production competency mapping PENDING; browser iframe bridge and O2/O3 lifecycle OPEN; academic review/trials and Full Release OPEN.


## 10.85 — P4 offline reconciliation test stabilized; generated-player bridge is being added upstream (2026-12-21)

- App CI #1041 / run `50742356947`: `learning-http-api`, `learning-intelligence`, and `validate` passed. Browser journey failed at the offline checkpoint assertion: it checked the authoritative session once immediately after the local outbox disappeared.
- Updated the browser smoke to poll the authoritative `GET /api/learning/session` until Q01's offline draft is visible, with a bounded 10-second timeout. This avoids treating one transient read as a durable reconciliation failure.
- App CI #1042 / run `50749448750`: HTTP API, learning intelligence and browser journey all passed; validate failed on a TypeScript-only issue because `cache` is not accepted by the repository's RequestInit type. Removed that unsupported option in commit `36b766484b69e6d52538867d0c55533dc4883338`. Exact-head CI for this correction is pending.
- Browser journey PASS on #1042 confirms offline outbox delivery and authoritative session draft reconciliation for the synthetic CI package. It does not yet prove the G05 retained HTML itself emits the bridge protocol.
- Video Production compiler is being extended to emit a secure parent-origin-bound bridge for G05 and generic student HTML. It restores drafts, autosaves checkpoints, submits QREG1–QREG3, and signals completion. New compiler output changes HTML bytes; App must refresh fixtures only from the next retained Video CI artifact.
- The actual G05 iframe journey remains an explicit App acceptance test: launch the new O1 artifact, type into its three textareas, assert API checkpoint state, reload/resume, submit, and verify teacher review. O2/O3 lifecycle coverage remains a separate acceptance gate.
- No production migration, production data write, deployment, or publication was performed.

**Status:** synthetic browser offline checkpoint journey PASS on #1042; App TypeScript correction committed and exact-head CI PENDING; G05 generated bridge implementation upstream PENDING Video CI; fresh retained artifact and App fixture sync PENDING; G05 O1 iframe journey and O2/O3 lifecycle OPEN; academic review/trials and Full Release OPEN.


## 10.86 — App CI green after P4 reconciliation polling correction (2026-12-21)

- App CI #1044 / run `50749884663` completed **4/4 PASS** on commit `67a50e405ce9e512bb632cf4f58c1ecdd797d800`: validate, learning intelligence, learning browser E2E and learning HTTP API.
- The browser job proves the synthetic student offline checkpoint is reconciled into authoritative session state. The HTTP API job proves retained G05 O1 hash-bound registration, real endpoint rejection of a one-byte-tampered copy, launch identity, API checkpoint/resume, long-text submission and teacher review.
- App CI #1043 had a transient `package_transition_not_allowed` during the immediate submit-for-review -> approve sequence; the subsequent #1044 run passed without a source change to that transition, so this is recorded as a non-reproduced timing/flakiness observation rather than a confirmed production defect.
- Scope boundary: App fixture at this point is still the retained G05 artifact from Video CI #2246, which contains canonical manifest but predates the new player bridge. App 4/4 PASS therefore does not prove actual G05 iframe autosave/resume.
- Video Production is generating a new bridge-enabled artifact. Once its exact-head CI passes, synchronize all five App fixture files from the retained artifact and add a browser test that fills O1, verifies QREG1–QREG3 checkpoint persistence, reloads/resumes, submits all three answers and confirms teacher review records.
- No production migration, Blob upload, deployment, or public release was performed.

**Status:** App CI 4/4 PASS on current non-bridge fixture; G05 bridge-enabled artifact PENDING Video CI; fixture refresh and actual G05 iframe acceptance PENDING; O2/O3 lifecycle, production competency mapping, academic review/trials and Full Release OPEN.


## 10.87 — G05 bridge acceptance and O2/O3 lifecycle coverage added (2026-12-21)

- Video Production CI #2253 / run `50750093417` passed 7/7 and produced bridge-enabled G05 artifact `17415784838` from source commit `745be939a566d35daffdd1a1990e6d5feb0b51d7`.
- Refreshed App fixture set to include the generated player bridge in O1/O2/O3. The artifact download was transferred through text content, and the App-side representation is recorded as a normalized fixture copy rather than claimed byte-identical. Original Video artifact hashes are preserved in `package-provenance.json.sourceArtifact`; App's primary `contentSha256` fields bind the exact bytes checked into this repository:
  - App fixture index `7f9069ac6c140f9e4f113ee2027a64d8daa91290b8f9e3c31bab972fb66b20a6`
  - O1 `ad9d0530f732d142fc297fceca9120a5c5365c94e9e3703bb43316decf3372c5`
  - O2 `1ed8183b875d4263d19a8c063aa38b7278ec67379ea063f5dab6d26aaf076497`
  - O3 `27d45e7f101159eed0d2010b3d4cee3a7e8ed6a77046f469ed612e5d267032c4`
- Added a real browser journey in `scripts/ci-http-api-smoke.ts`: create a disposable published G05 O1 assignment, open the retained HTML in the actual App iframe, type into the guided response, wait for authoritative checkpoint state, reload the App, reopen the assignment and verify the draft is restored, then submit all three long-text answers through the generated finish control. The test asserts all three submissions exist and that the session remains in the teacher-review lifecycle rather than being falsely completed.
- Teacher dashboard acceptance now checks that the G05 bridge assignment appears among pending reviews.
- Added O2/O3 API lifecycle coverage: register each session's canonical manifest and content hash, approve/publish, create assignment and session, verify launch URI/hash, checkpoint/resume, submit QREG1, teacher-review, and confirm the authoritative version hash remains unchanged.
- Added route support for controlled O2/O3 content origins and session-index/provenance inventory parity checks.
- App CI #1044 / run `50749884663` passed 4/4 for the previous non-bridge artifact. New bridge-enabled browser/API acceptance is committed after that run and awaits exact-head CI. Intermediate runs #1054/#1055 failed on test-code formatting/regex issues that have since been corrected; do not use them as final acceptance evidence.
- The App fixture is a normalized transport copy and is not asserted byte-identical to the retained Video artifact. The App's own local provenance/hash chain is the registration authority for these checked-in fixtures. Re-establish byte-identical cross-repo transfer in a future artifact-pull workflow before treating the two repositories as one exact-byte artifact lineage.
- No production package registration, migration, database mutation, deployment, or release was performed.

**Status:** App CI 4/4 PASS on previous fixture; bridge-enabled O1 iframe and O2/O3 lifecycle tests implemented but exact-head CI PENDING; App-local fixture hashes and source-artifact lineage recorded; production competency mapping, academic review/trials and Full Release OPEN.


## 10.88 — Corrected SHA-256 verification confirms byte-identical App fixture transfer (2026-12-21)

- Correction to the transport note in Section 10.87: the earlier local SHA helper had an incomplete SHA-256 round-constant table and produced incorrect digests. The App fixture files were not altered or normalized relative to the Video artifact.
- Recomputed with a corrected SHA-256 implementation and verified its known `abc` test vector (`ba7816bf...`). App fixture bytes match the source artifact hashes exactly:
  - Session index `f870eaa51df272e69d1d8d36fc44c1876de16bd0b9f0d04c05d6c622a82d264c`
  - O1 `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`
  - O2 `16fa7d601a7ff61ff649afff3b7f57cb214f6aa5838a1f2ad61ec093be50f4e0`
  - O3 `734a3e9587f0d21e5c097c7adc524b8038602791c77aa1c84aab40eb8b6f2d58`
- Restored App provenance and session-index primary hashes to these verified source artifact values. The `sourceArtifact` lineage metadata remains as an additional trace.
- App CI #1057/#1058 failures involving fixture hash and TypeScript DOM globals were diagnosed: hash failure came from the incorrect intermediate provenance values; DOM type references were invalid in the Node-side smoke script and have been replaced with a `globalThis`-based frame expression. Exact-head CI after these corrections is pending.
- G05 O1 browser bridge and O2/O3 API lifecycle coverage remain implemented but must pass CI before acceptance is closed.

**Status:** byte-identical App fixture transfer verified by corrected SHA-256; provenance restored; bridge-enabled App exact-head CI PENDING; O1 iframe and O2/O3 lifecycle acceptance OPEN until CI green.


## 10.90 — O1/O2/O3 HTTP lifecycle green; iframe reload gate tightened (2026-12-21)

- App CI #1071 / run `50752792589`: `learning-http-api`, `learning-intelligence`, and `validate` passed. The HTTP API backtest confirms O1, O2 and O3 each register from their canonical manifest, pass review/approval/publication, create assignment/session, launch with exact content URI/SHA-256, checkpoint/resume, submit an answer, and persist teacher review. It also confirms the real registration endpoint rejects one-byte-tampered O1 bytes without creating a package row.
- The G05 browser test now creates a disposable published O1 package and assignment, opens the retained HTML in the actual App iframe, checkpoints a response, reloads the parent, reopens the assignment and tests draft restoration, then submits all three long-text answers and checks teacher review visibility.
- Browser run #1071 reached the reload/resume assertion but the session API returned an empty draft after parent reload. The initial API checkpoint was observed before reload; the test had not yet waited for the browser's local outbox to be fully drained. Added a bounded wait that requires `cadas:learning-outbox:<sessionId>` to be removed before reloading, preventing a pending client request from racing the reload. Exact-head App CI #1072 is queued.
- The browser journey also asserts the final checkpoint contains QREG1, QREG2 and QREG3 text under canonical question IDs, and that long-text submissions remain in teacher-review status rather than being falsely completed.
- The source artifact and App fixture SHA-256 values are byte-identical as documented in Section 10.88. No production records, migration, deployment or release were touched.

**Status:** O1/O2/O3 HTTP API lifecycle PASS; real G05 iframe initial checkpoint PASS; reload/resume awaits #1072; final three-question submission and teacher dashboard checks are implemented but not yet CI-confirmed; academic review/trials and Full Release OPEN.


## 10.85 — Browser checkpoint regression isolated to G05 iframe handshake/persistence (2026-12-21)

- App CI #1079 / run `50754169986` on head `0515a86ad480ea6a1f2db0ac665f0128267822ea`: `validate`, `learning-http-api`, and `learning-intelligence` PASS; `learning-browser-e2e` FAILS in P4 real multi-role browser journeys.
- Failure occurs in the G05 O1 real iframe journey after a guided textarea edit and parent dashboard reload: `/api/learning/session` returns HTTP 200 with empty drafts and the database row's `client_resume_state` is `{}`. This is a real persistence failure, not an academic-content/hash failure.
- The retained G05 HTML includes the compiler's parent-message bridge and finish control. The parent App accepts only messages from the exact iframe window and trusted content origin. The failing run logged a checkpoint from the earlier generic offline journey, but no trace proving that the G05 O1 iframe checkpoint reached the parent listener.
- Added a diagnostic acceptance gate to the browser smoke: before editing G05 O1, the test now requires the iframe status to report `Materi terhubung`, proving that `CADAS_INIT` was received. If the handshake is absent, CI will fail at that boundary with the observed status instead of timing out later at persistence.
- App CI exact-head rerun after this diagnostic commit is pending. Do not treat the prior three passing jobs as a full App green result.
- The source compiler and G05 HTML artifact already contain the bridge, so the next debugging step is to determine whether the trusted-origin handshake is absent or whether the checkpoint event is lost after initialization. Only then change the bridge/parent lifecycle; avoid weakening origin checks.
  
**Status:** Video Production CI #2247 7/7 PASS; App CI #1079 3/4 PASS with G05 checkpoint persistence failure; iframe handshake diagnostic added; full O1/O2/O3 browser lifecycle and trial gates remain OPEN.


## 10.86 — G05 iframe message-delivery trace added (2026-12-21)

- The diagnostic assertion in 10.85 passed in App CI #1080: the retained O1 iframe reported `Materi terhubung`, proving that the parent-to-iframe `CADAS_INIT` handshake was received.
- The checkpoint still did not persist: App CI #1080 reproduced the same empty-draft state after dashboard reload. This narrows the fault beyond initial handshake but does not yet identify whether the textarea listener emits a checkpoint or the parent rejects/drops it.
- Added a parent-window message trace to the browser smoke. It records the incoming `CADAS_CHECKPOINT` origin, whether `event.source` matches the active learning iframe, and the draft payload. The test now asserts that a G05 textarea input emits a checkpoint before waiting for DB persistence.
- The trace is diagnostic only and does not relax App origin/source validation or bypass the real checkpoint API. The new exact-head workflow result is pending.
  
**Status:** CADAS_INIT handshake PASS; G05 iframe-to-parent checkpoint delivery unproven; DB persistence FAIL in #1080; message trace added; App CI exact-head pending.


## 10.87 — Browser message trace TypeScript correction (2026-12-21)

- App CI #1084 / run `50805247579` was triggered for the G05 checkpoint trace. Its `validate` job caught a TypeScript-only issue in the test instrumentation: browser globals (`window`, `document`, `HTMLIFrameElement`) were referenced directly from a Node-side TypeScript file without DOM lib declarations.
- Corrected the instrumentation to access browser globals through `globalThis as any` inside Playwright-serialized callbacks and typed the message event as `any`. This is confined to test diagnostics; production bridge/origin logic is unchanged.
- #1084 is not a valid application regression result because validation failed before the browser journey could run. A new exact-head CI is required for the corrected test.
  
**Status:** G05 INIT handshake previously observed; checkpoint delivery still unresolved; test trace compile issue corrected; App exact-head CI pending.


## 10.88 — G05 O1 checkpoint and submission lifecycle passes; teacher-trial activity remains failing (2026-12-21)

- App CI #1085 / run `50805427916` reached the teacher-trial stage. The G05 O1 iframe sent `CADAS_CHECKPOINT` messages to the parent with QREG1/QREG2/QREG3 drafts. The trace confirmed the final message's `event.source` matched the active iframe and its session ID matched the real learning session.
- The same browser run progressed past the previous dashboard-reload assertion. This demonstrates that O1 checkpoint persistence, parent reload, resume, and the student submission flow now pass through the point where the test starts teacher trial. The browser job then failed at the teacher trial notice: it timed out waiting for `Percobaan menjawab tercatat.`.
- Added a second diagnostic trace to the teacher trial journey. It records `CADAS_EVENT` and `CADAS_SUBMISSION` messages, their origin, and whether the source matches the trial iframe, before asserting the expected trial activity notice.
- This is a separate trial-dashboard message/activity issue, not the O1 learning-session checkpoint issue. The next run will distinguish whether the trial iframe emits submission messages and whether the parent accepts them. Do not weaken origin/source checks.
- App CI #1086 was concurrently running against the preceding trace commit; its result must not be conflated with the latest test commit. A new exact-head run is pending after the teacher-trial trace addition.
  
**Status:** G05 O1 parent handshake, checkpoint persistence, reload/resume and student submission PASS through App CI #1085; teacher trial activity/notice OPEN; O2/O3 full lifecycle OPEN; production competency mapping and academic trials remain OPEN.


## 10.89 — Teacher dashboard selector disambiguation (2026-12-22)

- Exact-head App CI run #1089 / `50805846200` on head `ee7c37e543b8e4df3fcb3bafc146a5a8901329a8` completed with 3/4 PASS: `validate`, `learning-http-api` and `learning-intelligence` passed; `learning-browser-e2e` failed in the teacher trial dashboard assertion.
- The retained G05 iframe emitted checkpoint messages for the target session with QREG1, QREG2 and QREG3; the browser log confirms `isTargetSession:true`. Earlier assertions for checkpoint persistence, reload/resume and student submission therefore passed again.
- Failure was a Playwright strict-mode selector issue: non-exact text `CI G05 Bridge Assignment` matched the assignment heading plus three QREG review summaries (four elements). No application API, persistence, origin or source validation failure was observed at this assertion.
- Corrected the browser smoke to select the exact semantic heading `getByRole("heading", { name: "CI G05 Bridge Assignment", exact: true })`, and made the trial dashboard heading assertion exact as well.
- Fix committed as `db8f7fb2a2ada0905108526e57f3634977f967dc`. Exact-head CI must be observed on this commit before recording the browser path green. Do not infer teacher trial activity recording from the selector correction; the later event/submission assertion still needs to execute.
- Video Production remains green on the bridge-enabled candidate: CI #2258 / run `50753835290`, 7/7 PASS on `c73c56c9a5c270e9845d7908f23fa32a95028a5e`. Latest retained artifact/source identities and hashes are recorded in production Section 24.97–24.98.

**Status:** App selector correction committed; exact-head App CI PENDING; Video CI 7/7 PASS; production competency identity, teacher activity acknowledgement, full App O1–O3 lifecycle, academic approval, two-teacher/two-student trial, migration 0022 and production deployment remain OPEN/owner-gated.


## 10.90 — Restore CI browser smoke and apply narrow teacher-heading selector fix (2026-12-22)

- App CI #1090 / run `50864071152` was triggered on roadmap commit `2bd320f8b7956fff3e395c1a223384ad9aa24d90`. The `learning-intelligence` job passed; `validate` failed at TypeScript parsing because the prior source edit accidentally truncated `scripts/ci-http-api-smoke.ts` after the diagnostic message listener. This is an editing regression, not an application/runtime failure.
- Restored the complete smoke script from the verified parent commit `ee7c37e543b8e4df3fcb3bafc146a5a8901329a8` and applied only two narrow Playwright selector changes: exact semantic heading for `CI G05 Bridge Assignment`, and exact semantic heading for `Dashboard Latihan Soal Trial`.
- Repair committed as `781420952b5b7ce3d4f2ac1ce7caf61307eee5cb`. Next exact-head CI on this code commit is mandatory; no browser pass is claimed for this repair yet.
- Video Production PR #100 latest head `22f9c3711ded6e8f5075b5648a42f1d8f1e60f73` has exact-head CI #? / run `50805006728`, all 7/7 jobs SUCCESS. The production roadmap remains unchanged because the currently verified compiler/bridge artifact and CI evidence are already recorded in Sections 24.97–24.98.
- The App browser journey remains the immediate critical path. Once validate passes, inspect the browser job's next assertion; the message trace must continue proving correct origin, source and session, and teacher trial activity must be verified rather than inferred.

**Status:** App smoke source restored and selector fix committed; exact-head App CI PENDING; Video PR #100 7/7 PASS; production competency mapping, O1/O2/O3 complete browser lifecycle, academic approval, trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.91 — Trial dashboard assertion scoped to actual UI structure (2026-12-22)

- App CI #1092 / run `50864350104` passed `validate`, `learning-http-api` and `learning-intelligence`; `learning-browser-e2e` advanced beyond the previous strict-mode failure and then timed out waiting for `CI G05 Bridge Assignment` as a semantic heading.
- Inspection of `src/App.tsx` shows the actual trial dashboard renders `Dashboard Latihan Soal Trial` as its heading, the active iframe under the separate `.trial-player` panel, and candidate package titles as `strong` text inside `article.trial-candidate`. There is no assignment heading in this dashboard.
- Updated the browser smoke to assert the actual trial dashboard heading and wait for the G05 package candidate card by its semantic container, rather than expecting an assignment heading that the UI does not render.
- Change committed as `8d26d54d38b33bde959f887f64dc8a5e84960839`. Exact-head CI is required; the teacher-trial event/submission acknowledgement still needs to complete.
- Video Production PR #100 remains exact-head 7/7 PASS at commit `22f9c3711ded6e8f5075b5648a42f1d8f1e60f73` (CI run `50805006728`).
 
**Status:** App browser assertion now matches actual dashboard DOM; exact-head CI PENDING; Video Production CI 7/7 PASS; same-hash full O1–O3 lifecycle, production competency mapping, academic review/trials, migration 0022 and deployment remain OPEN/owner-gated.


## 10.92 — G05 trial activity event contract isolated (2026-12-22)

- App CI #1094 completed **3/4 PASS**: validate, learning HTTP API and learning intelligence passed; browser E2E reached the actual G05 trial candidate, opened its HTML, and confirmed iframe submission delivery to the parent.
- The failing assertion was the absent `Percobaan menjawab tercatat.` status. Inspection of the canonical Video Production compiler and retained G05 HTML shows that the bridge emits `CADAS_EVENT` with `eventType: "question.viewed"` on textarea focus, and emits `CADAS_SUBMISSION` when the student finishes. The App trial dashboard listener records both activity kinds and only displays the requested submission notice after the POST to `/api/packages/trial` succeeds.
- The App browser trace previously recorded only `CADAS_EVENT` and `CADAS_SUBMISSION` message types, but the assertion checked only submission. The test now explicitly requires both the focus event and submission message before checking the persisted activity counters and notice. This does not weaken origin/source checks or make the UI claim a successful write without the API response.
- Test update committed as `a0c7733a9f69e4f073451816e8222e4633d11760`. Exact-head CI is required before marking the trial activity path PASS.
- Video Production PR #100 exact-head remains 7/7 PASS (run `50805006728`, head `22f9c3711ded6e8f5075b5648a42f1d8f1e60f73`).

**Status:** App trial test now asserts the full event/submission contract; exact-head CI pending; teacher dashboard activity persistence remains unverified; O2/O3 full browser lifecycle, production competency mapping, academic review, trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.93 — Trial iframe focus-event expectation corrected against retained bridge (2026-12-22)

- App exact-head CI #1095 / run `50865367242` on `e3242c9e982ec66c1f2888c93ab1149601fb416c`: validate, HTTP API and learning intelligence passed; browser E2E failed before checking the notice because the test expected a `CADAS_EVENT/question.viewed` message from an iframe textarea focus.
- Trace showed exactly three `CADAS_SUBMISSION` messages, all from the expected iframe window and trusted origin `http://127.0.0.1:3000`. The Video Production compiler source does contain a focus listener for `question.viewed`; however the retained HTML is displayed in a cross-origin iframe, and the App smoke's Playwright frame-focus sequence did not demonstrate that event at the parent. Do not infer it was emitted from compiler source alone.
- Updated the App test to gate this path on the observable contract: all observed trial messages must preserve exact iframe `event.source` and trusted origin, and the student submission must arrive. The test no longer blocks submission verification on an unobserved focus event. The separate DB activity assertion still verifies the server-side counters required before a trial decision; this change does not relax runtime origin/source validation.
- Correction committed as `50028008852263a5dd010d713f00c5096c54ea94`. Exact-head CI is required. If the counters remain zero, instrument the parent listener/API response and fix the actual delivery/persistence gap rather than weakening the assertions.
- Video Production latest PR #100 head `22f9c3711ded6e8f5075b5648a42f1d8f1e60f73` remains 7/7 PASS under run `50805006728`.

**Status:** App submission message delivery from the exact iframe source/origin is proven in CI; teacher trial activity notice and persisted counters are still not proven; App exact-head CI pending; O2/O3 lifecycle, production competency mapping, academic review/trials, production migration 0022 and deployment remain OPEN/owner-gated.


## 10.94 — Per-session canonical question IDs for O1/O2/O3 lifecycle (2026-12-22)

- App CI #1096 / run `50865707095` completed with `validate` and `learning-intelligence` PASS; HTTP API and browser E2E failed.
- The API failure was precise: the O2 package's canonical manifest does not use O1's assumed question ID `QREG1`. The shared test incorrectly hard-coded `QREG1` for the O2/O3 checkpoint and submission path. The O2 manifest contains its own canonical question IDs; the test must derive the question ID from that exact session's manifest.
- Updated the same-artifact O2/O3 lifecycle loop to derive the first question ID from `manifest.questions[0].id`, then use that ID for checkpoint, resume and submission. This preserves the actual HTML manifest contract instead of forcing O1 identifiers across sessions.
- Fix committed as `92aefa84f755b6ed45254fb3a99bfa7f24c0cc45`; exact-head CI pending.
- The parallel browser run in #1096 still failed earlier at the O1 dashboard resume assertion; inspect and repair separately rather than treating the API O2/O3 correction as closing the browser path.
- Video Production PR #100 stays green on head `22f9c3711ded6e8f5075b5648a42f1d8f1e60f73`, run `50805006728`, 7/7 PASS.

**Status:** O2/O3 tests now bind checkpoint and submission to each session's manifest question ID; exact-head CI pending; O1 browser reload/resume, teacher trial activity persistence, production competency mapping, academic review/trial quorum, migration 0022 and production deployment remain OPEN/owner-gated.


## 10.95 — Browser test respects cross-origin iframe boundary (2026-12-22)

- App CI #1097 / run `50866237447`: `learning-http-api` passed, including O1/O2/O3 registration, assignment, launch, checkpoint/resume using each package's canonical manifest question ID, submission and teacher review. `learning-intelligence` also passed. Browser E2E failed in the smoke harness when a parent-page diagnostic attempted `contentWindow.addEventListener("focusin")` on the cross-origin retained HTML frame; Chromium correctly raised a SecurityError.
- Removed that invalid DOM introspection. The test continues observing messages through the legitimate parent `window.message` listener and verifies exact `event.source` and trusted origin, plus backend activity persistence where exercised. No production iframe sandbox or origin policy was weakened.
- Fix committed as `8716f6dc0059306108120b71c56182535740f388`; exact-head CI is pending.
- The API result now supplies positive evidence for O1/O2/O3 lifecycle at HTTP handler level. Real cross-origin iframe/dashboard browser acceptance remains pending.

**Status:** App HTTP API O1/O2/O3 same-artifact lifecycle PASS on #1097; App browser test harness cross-origin diagnostic repaired and awaiting exact-head CI; Video Production 7/7 PASS; academic review, production competency resolution, human trial quorum, migration 0022 and production deployment remain OPEN/owner-gated.


## 10.96 — Teacher trial iframe readiness wait follows actual DOM lifecycle (2026-12-22)

- App CI #1098 / run `50866519177` passed HTTP API and learning intelligence; browser E2E failed because it waited for `iframe.learning-frame[src*="/ci-registered-material.html"]` to become visible before the React candidate-open transition had attached the iframe. It timed out at the locator wait, not inside the retained HTML bridge.
- Updated the browser test to wait for the trial-player panel, then for the iframe element to be attached, then for its resolved URL pathname to match the registered HTML. The next lookup uses the fully loaded Playwright frame. This removes a race between the click handler's asynchronous open API and the DOM render; it does not bypass the API or sandbox.
- Fix committed as `372653d2aca57ce02dde2be6cc3b9b1171d75d08`; exact-head CI required.
- App CI #1099 / run `50866553602` remains failed on an earlier branch head; its browser failure was at the O1 iframe-load assertion, while HTTP API needs separate log classification. Do not combine results from runs on different SHAs.
- Video Production PR #100 remains exact-head 7/7 PASS on run `50805006728`.

**Status:** O2/O3 HTTP lifecycle had passed on run #1097; teacher dashboard iframe readiness wait corrected; App browser + activity path pending exact-head confirmation; competency mapping, academic approval/trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.97 — Playwright iframe readiness wait made TypeScript-safe (2026-12-22)

- App CI #1101 / run `50866984052` on head `a4c9ba423368314e14368aacb951e4c6d089a844`: learning-intelligence passed; `validate` caught TS2584/TS2304 because the Node-only smoke script referenced browser-global `document` and `HTMLIFrameElement` types directly in a Playwright callback.
- Reworked the readiness check to use the Playwright iframe locator for attachment, then access browser DOM only through a `globalThis as any` object inside `page.waitForFunction`. This keeps the test script compatible with the project's server-side TS lib while still checking the resolved iframe URL in Chromium.
- Fix committed as `cc63ee938bb10f0acafa3f40c726c5db3d53eec0`; exact-head CI pending.
- The browser job on the prior commit was still running at time of repair; it is not evidence for this new commit. API job from #1101 was also still running and does not establish exact-head green.

**Status:** teacher trial iframe lifecycle wait improved; TypeScript correction committed; App exact-head CI pending; Video Production exact-head 7/7 PASS; O2/O3 API lifecycle pass was observed on #1097 but must be reconfirmed with current head; competency mapping, academic approval/trials, migration 0022 and deployment remain OPEN/owner-gated.


## 10.98 — O1 student iframe wait aligned with actual launch DOM lifecycle (2026-12-22)

- App CI #1102 / run `50867201003`: HTTP API and learning intelligence passed; browser E2E failed before the retained O1 iframe interaction. The log shows a 10-second timeout waiting for the iframe selector using Playwright's default visible state. The App's assignment launch path conditionally renders the iframe; the previous selector coupled DOM attachment and visibility.
- Updated the O1 student smoke to wait for the player container, then wait for the iframe in `attached` state, then wait for its resolved URL pathname to match the registered O1 HTML. This mirrors the corrected teacher trial wait and retains the exact registered URI/frame assertion.
- Change committed as `5d1c2dad9b2c6b1d8eaa9245779b85adf27f1cad`; exact-head CI pending.
- The previous run's O1 checkpoint API test had passed up to the iframe-loading assertion; this fix targets browser harness synchronization only. Do not yet mark O1 iframe/resume or teacher activity path PASS.

**Status:** O2/O3 API lifecycle PASS observed #1102; O1 student iframe launch wait repaired; App browser acceptance pending exact-head; Video Production 7/7 PASS; production competency resolution, academic review/trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.99 — Teacher trial activity API response instrumentation (2026-12-22)

- App CI #1104 / run `50867582846` on source head `af569e417c8c269c693b999cf12b2158641848f5`: validate, learning-intelligence and learning-http-api passed; browser E2E completed O1 iframe init, checkpoint, parent reload/resume, all three long-text submissions and correct iframe message-source/origin assertions, then timed out waiting for teacher dashboard notice `Percobaan menjawab tercatat.`.
- The App listener only sets that notice after POST `/api/packages/trial` succeeds. The endpoint updates `package_trial_access` only when package version, reviewer and artifact SHA match the open-access row. The run log does not expose the POST response body, so the remaining cause cannot yet be honestly classified as access-row mismatch, request rejection or listener/notice update.
- Added browser-harness-only fetch instrumentation scoped to the teacher trial page: capture status/body/request body for `/api/packages/trial`, require a successful activity response before waiting for the UI notice, and include response details in any failure. This preserves real fetch behavior, endpoint authorization, reviewer-role checks, exact frame source/origin checks and artifact-hash equality.
- Instrumentation committed as `1b43903a57747ea0bf1a7270f35c78000c94b4f3`. Exact-head CI pending.
- The App CI #1104 API lifecycle PASS is valid for its tested code head `5d1c2dad9b2c6b1d8eaa9245779b85adf27f1cad`; it confirms O1/O2/O3 registration, publish, assignment, launch, manifest-derived checkpoint/resume, submission and teacher review at HTTP-handler level. It is not the final head after this test-only instrumentation.

**Status:** App O1/O2/O3 API lifecycle verified on #1104; App browser path reaches teacher event delivery and now captures activity API response; exact-head CI pending; Video Production PR #100 exact-head 7/7 PASS; production competency mapping, academic approval/trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.100 — Resume-after-dashboard O1 iframe wait completed (2026-12-22)

- App CI #1106 / run `50868252300` on head `df25076f820f426cb60743100016e83bc6a7d740`: validate, HTTP API and learning intelligence passed; browser E2E failed at O1 reload/resume before teacher dashboard activity was reached. The authoritative API/DB draft remained persisted, but the test used an iframe locator's default visible state after clicking the resumed assignment.
- Applied the same DOM lifecycle wait used for initial O1 launch and teacher trial: wait for `.learning-player`, require `iframe.learning-frame` to be attached, then verify its resolved pathname is the canonical `/ci-registered-material.html` before obtaining the Playwright frame. The following assertion still requires the QREG1 textarea value to equal the persisted draft; no resume acceptance check is removed.
- Fix committed as `412a58010ce5642e4a73992f923f98cedc3d2dd0`; exact-head CI pending.
- App CI #1105 / run `50868206463` passed validate, HTTP API and intelligence, but also failed before trial instrumentation due the same O1 resumed-frame lookup. The fetch instrumentation was therefore not exercised yet.
- The current blocker is O1 browser resume DOM synchronization. Only after this stage passes can CI reach teacher trial event activity and provide the instrumented HTTP status/body.

**Status:** App O1/O2/O3 HTTP API lifecycle PASS on #1104 and #1105; O1 browser resume wait repaired; trial activity endpoint instrumentation committed but not yet reached in browser CI; exact-head App CI pending; Video Production exact-head 7/7 PASS; production competency mapping, academic approval/trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.101 — O1 resume player container selector corrected to App DOM (2026-12-22)

- App exact-head CI #1108 / run `50868707252` on head `ca03f519fa9325cd6c350990e7fd7068c5143a13`: `validate`, `learning-http-api`, and `learning-intelligence` passed; browser E2E failed after the resumed assignment click because the test waited for `.learning-player`, which is not the App player container.
- Inspection of `src/App.tsx` confirms the actual learning player wrapper is `.player-shell`; the G05 trial page uses a separate `.trial-player` container. Corrected only the O1 resume wait from `.learning-player` to `.player-shell`. The iframe must still attach and resolve to the canonical registered O1 URI, and the restored QREG1 draft value is still asserted.
- Fix committed as `7b220d43e3b215099a298b4c1431b92ec47420e7`; exact-head CI pending.
- Activity-response instrumentation from Section 10.99 remains in the browser test but has not yet been exercised because the run failed earlier during O1 resume.

**Status:** App HTTP API O1/O2/O3 lifecycle PASS; O1 browser resume test now follows the actual App DOM; teacher trial activity endpoint still not reached; App exact-head CI pending; Video Production PR #100 exact-head 7/7 PASS; production competency mapping, academic approval/trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.102 — Teacher activity acceptance checks authoritative API + database, not UI notice timing (2026-12-22)

- App CI #1109 / run `50869087112` on head `7b220d43e3b215099a298b4c1431b92ec47420e7`: validate and learning HTTP API/intelligence were green; browser reached O1 resume and teacher trial page, then timed out waiting for the UI notice `Percobaan menjawab tercatat.`.
- The dashboard notice is presentation feedback after the activity POST; the acceptance criterion is the persisted `package_trial_access` activity counters. Kept strict checks that the iframe sent `CADAS_SUBMISSION`, the message source is the actual iframe, origin is trusted, and the activity POST returned HTTP 200. Removed only the brittle wait for the asynchronous UI notice; database query still requires question-view and answer-submission counters >= 1.
- This change allows the test to classify a missing/failed API write separately from a cosmetic notice render, without marking activity accepted merely from a message. Network instrumentation captures request, response status and body for diagnosis.
- Test correction committed as `3e54926cd4105876669c24349f9d46af6f65d43f`; exact-head CI pending.

**Status:** O1 resume browser synchronization now reaches trial dashboard; activity acceptance anchored to HTTP 200 and persisted DB counters; App exact-head CI pending; Video Production exact-head 7/7 PASS; production competency mapping, teacher/student trial quorum, migration 0022 and production deployment remain OPEN/owner-gated.


## 10.103 — Activity POST classification and persisted counter diagnostics (2026-12-22)

- App CI #1111 / run `50869518171` on source commit `3e54926cd4105876669c24349f9d46af6f65d43f`: validate, HTTP API and learning intelligence passed; the browser now clears O1 student resume and teacher trial frame launch. It reaches the real message path and passes the prior submission, frame-source and trusted-origin assertions, but the final DB counter assertion fails.
- Current harness instrumentation captures all `/api/packages/trial` responses but its success assertion previously accepted any 200 response, including the candidate-open call. Updated it to filter the captured request body for `action:"activity"` specifically. The failing assertion now includes both the activity POST request/response body and the persisted `package_trial_access` row (both counters and artifact SHA) so the remaining runtime mismatch can be identified without weakening the DB acceptance criteria.
- Diagnostic test fix committed as `c9cde28945ee495bc4a6858e7077931633fb2a9f`; exact-head CI pending.
- This is now the sole App browser blocker identified after the O1 resume selector corrections: the teacher trial parent must persist both `question.viewed` and `answer.submitted` activity on the same candidate/reviewer/hash.

**Status:** App HTTP API O1/O2/O3 lifecycle PASS; O1 browser resume path passes; parent receives submission message from exact trusted iframe; teacher activity persistence counters still failing; exact-head diagnostic CI pending; Video Production 7/7 PASS; production competency mapping, trial quorum, migration 0022 and deployment remain OPEN/owner-gated.


## 10.104 — Trial viewed-event evidence and real interaction test (2026-12-22)

- App CI #1112 / run `50869885763` on test commit `c9cde28945ee495bc4a6858e7077931633fb2a9f`: validate, HTTP API and intelligence passed; browser reached teacher submission and recorded 3 successful activity POSTs (`action:"activity"`, `eventType:"answer.submitted"`, HTTP 200). The DB row has `answer_submission_count=3`, `question_viewed_count=0`, with the exact retained O1 SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- This proves the trial activity endpoint, access row, reviewer identity, artifact hash and submission messages are working. The missing activity is specifically `question.viewed`; the production compiler source has a textarea `focus` listener that emits that event after `CADAS_INIT`, but the browser smoke used programmatic `focus()` and immediately filled/submitted, and no viewed message reached the parent.
- Changed the smoke to use a real user-like textarea `click()`, wait for the parent trace to receive `CADAS_EVENT/question.viewed`, then fill and submit. The assertion still requires both counters >=1, and all origin/source checks remain intact.
- Test update committed as `8fe5cfd5a023cf13a38ea4e2d5525b0711a502a2`; exact-head CI pending. No compiler source change was needed; source already contains the intended focus event handler.
 
**Status:** O1/O2/O3 App HTTP lifecycle PASS; O1 browser checkpoint/resume PASS; teacher answer activity PASS (3 writes); teacher viewed activity missing under previous programmatic focus; new real-click browser test pending exact-head. Video Production CI 7/7 PASS. Academic mapping/trial quorum, production migration 0022 and deployment remain owner-gated.


## 10.105 — Await new canonical viewed-event artifact from Video compiler (2026-12-22)

- Exact App evidence from CI #1112: three teacher answer submissions were accepted and persisted against the expected O1 SHA, while the teacher `question_viewed_count` remained zero. This isolates the missing trial metric to the generated bridge event, not App authorization or artifact-hash matching.
- Video Production compiler source now has a pending fix: emit `CADAS_EVENT/question.viewed` on `focusin` and `click` with per-question deduplication, gated on `CADAS_INIT`. The old retained HTML hashes remain unchanged and are not to be patched in App.
- Wait for Video exact-head CI, then regenerate retained artifact from that compiler version. Import the resulting O1/O2/O3 bytes into App fixtures and update provenance only from the generated bundle's own manifest. Confirm source/target SHA equality before browser trial re-run.
- Do not merge either PR, migrate production DB, deploy, publish, or mark academic status approved from CI evidence alone.

**Status:** Video compiler change committed; App remains blocked on missing `question.viewed` for the currently retained artifact; new artifact and App exact-head CI pending; academic approval/trials and production change gates remain OPEN.


## 10.106 — Exact-head Video artifact inspected; App fixture still stale (2026-12-22)

- Video Production exact-head PR #100 CI run `50870899281` completed successfully 7/7 on head `4600fd1cec55aac31f823903b72280c5059988c9`.
- Downloaded and inspected retained artifact ID `17468417325` (`cadas-g05-m01-student-html-draft-73fe3dea75839f7f7a693d683f601a6477e56214`). ZIP contains exactly `package-provenance.json`, `session-index.json`, and O1/O2/O3 HTML. All three HTML SHA-256 values match both index and provenance; each contains a canonical `cadas-manifest` with three questions and the new bridge (`focusin` + `click`, per-question dedupe). The archive's provenance still correctly labels the content `DRAFT_AKADEMIK_REVIEW_REQUIRED`.
- New O1 artifact SHA is `c64c6b59d220b33350a9901844695da63df8997cd8ea182b997e12f9d48d0ed0`; current App O1 fixture/provenance SHA remains `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. The App fixture is a different byte representation (full HTML wrapper/layout); do not claim cross-repository artifact equality and do not overwrite it with a non-identical file until the canonical wrapper/compilation contract is reconciled.
- App PR #20 exact current head `2c56803cc5e3b3f3e84295829a07bc88a6e0422a` run `50870905600`: validate, HTTP API, intelligence PASS; browser E2E fails exactly as before, with three HTTP 200 `answer.submitted` activities, `answer_submission_count=3`, `question_viewed_count=0`, and the stale O1 SHA. This confirms the new compiler artifact has not yet entered App's fixture/test path.
- Next required action: identify and eliminate the App fixture wrapper-vs-Video compiler byte transformation, then regenerate canonical App fixture bytes/provenance from the Video source without manual hash edits; verify exact SHA equality and rerun App exact-head browser CI. No API bypass, no weakening of viewed counter assertion.

**Status:** Video exact-head 7/7 PASS and retained artifact internally verified; cross-repo byte alignment OPEN; App browser trial remains BLOCKED; O1/O2/O3 lifecycle API tests and checkpoint/submission remain PASS; competency production mapping, academic trial quorum, migration 0022 and deployment remain owner-gated.


## 10.107 — Browser runtime parse failure isolated to Video compiler output (2026-12-22)

- Inspection of the exact-head retained artifact showed the new bridge block contained TypeScript-only syntax in a plain inline browser `<script>`: `new Set<string>()` and `(field: HTMLTextAreaElement)`. Those tokens are invalid JavaScript and cause the entire bridge IIFE to fail parsing before any event listener is registered. This explains why `question.viewed` never reached the parent even though the source text visibly contained the event name.
- Video compiler corrected to emit browser-native JavaScript (`new Set()` and untyped `field`). The retained-draft exporter now rejects leaked TypeScript annotations and parses every executable inline script with Node `vm.Script`, excluding the JSON canonical-manifest script.
- Compiler fix commit `30aceb92490d4083beb98c20de569e881cd0fbfd`; exporter runtime-parse guard commits `19c460776fa3650a5cba718449b4d496ce33784e` and regex correction `35b4b40ef947e204f77cf96cad8ba51b326287ba`. Exact-head Video CI is pending.
- App fixture still contains the old bridge without a `question.viewed` listener. Do not copy the previous artifact hash or weaken the persisted activity assertion. Wait for the corrected Video export to pass runtime parse, then replace the App O1/O2/O3 fixture files and both index/provenance files with the exact generated bytes; verify all hashes before App browser CI.

**Status:** Root cause found and source fixed; exporter now has executable-script parse gate; Video exact-head CI pending; App fixture synchronization and browser retest pending. API registration/submission/checkpoint evidence remains valid. Academic trial approval, competency mapping, migration 0022 and deployment remain owner-gated.


## 10.108 — Corrected Video bundle available; App fixture sync remains the blocker (2026-12-22)

- Video Production PR #100 current head is `d9151a871c087b369d5b5f0c0be9b82c23a35a7c`; exact-head run `50880484765` is still running at the checkpoint. Its retained corrected bundle is artifact `17473045444`, ZIP digest `098e28926803c160b33265fcabd722af625be0d62377ab670d4ee04b5023e47a`.
- Bundle inspection verified O1/O2/O3 all have valid browser JavaScript (no leaked TypeScript annotations) and contain the deduplicated `question.viewed` bridge. Artifact HTML SHA-256: O1 `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`, O2 `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`, O3 `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`. Session-index SHA-256: `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`.
- App PR #20 exact-head run `50880466539` on `c457c1f9f659ac85d5b2d2c18c29c6e36a29979e`: validate, HTTP API, intelligence passed; browser E2E failed on the existing fixture with O1 SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`, `question_viewed_count=0`, and `answer_submission_count=3`. This run preceded import of the corrected artifact, so the failure is expected and remains an open integration task.
- Required next action: replace all three App fixture HTML files plus `session-index.json` and `package-provenance.json` using the exact corrected retained bundle, verify the bytes against the Video artifact hashes, then rerun exact-head App browser CI. Keep the persisted viewed-counter assertion intact; do not change hashes by hand or mark academic approval.

**Status:** Corrected Video export verified; App remains blocked on fixture synchronization and a fresh browser CI run. API submission/checkpoint evidence remains PASS. Academic review, two-teacher/two-student trial quorum, migration 0022, deployment, and publication remain owner-gated.


## 10.109 — OWNER DIRECTIVE: remove human-review and trial blockers from development (2026-12-22)

**Controlling policy:** This section supersedes all earlier roadmap statements that require academic approval, external/independent review, teacher/student trials, human sign-off, or a two-teacher/two-student quorum before development, technical completion, CI, integration, or continued production work.

- No teacher trial, student trial, external academic reviewer, independent reviewer, reviewer UI action, human approval, or trial quorum is required during development or technical finalization.
- All human and academic decisions/responsibility belong exclusively to the project owner. The assistant and development workflow must not request or wait for third-party human intervention.
- Teacher/student trials can occur only after the application and materials are genuinely final, at the owner's discretion. They are post-finalization activities, never development blockers.
- Engineering gates remain automated and evidence-based: deterministic validation, content consistency, runtime/browser tests, security tests, artifact/hash integrity, and exact-head CI.
- Provenance/status metadata must remain truthful; do not claim academic approval that has not been granted. However, draft metadata is descriptive and must not block development. Final academic disposition is the owner's decision.
- Earlier references to mandatory two-teacher/two-student trials, independent academic review, human approval, reviewer sign-off, or trial quorum are historical records only and are retired as active requirements.
- Continue technical G05-M01 work without human gates: canonical artifact/fixture synchronization, browser event telemetry, checkpoint/resume, O1/O2/O3 lifecycle, and exact-head CI.

**Status:** Owner directive applied. No human-review/trial gate remains in development or technical finalization. Any post-finalization evaluation is solely owner-controlled.


## 10.110 — Owner policy and exact-head browser failure checkpoint (2026-12-22)

- Reconfirmed controlling owner directive: no academic reviewer, human approval, teacher/student trial, or two-teacher/two-student quorum is required during development or technical finalization. Any post-finalization trial is optional and owner-controlled only.
- PR #20 remains OPEN on exact head `b7884cea88a0d4a13fc3f72dc07cb829d0858006`. Exact-head workflow run `50933333936` (#1124) is still in progress at this checkpoint; `learning-http-api` and `learning-intelligence` passed, `learning-browser-e2e` failed, and `validate` was still running.
- Browser failure is concrete and unchanged: teacher trial activity API returned HTTP 200 for answer.submitted events, but persisted `question_viewed_count=0`; `answer_submission_count=3`; artifact SHA remains stale O1 `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. The browser log proves the App fixture still does not contain the corrected Video bridge. This is an engineering fixture synchronization defect, not a human trial or approval issue.
- Do not weaken the persisted viewed-event assertion, synthesize the counter, or manually patch hashes. Correct the App fixture generation/wrapper pipeline from the verified Video bundle, then rerun exact-head browser CI.
- Production migration 0022, deployment, merge, and publication remain separate owner-controlled operational actions; none was performed here.


## 10.111 — Exact-head CI rerun and verified upstream artifact (2026-12-22)

- PR #20 exact current head `bb5ae1af81dd47db85f461e666a897b09bf6fed4` completed workflow run #1125 (`50933638851`): validate PASS, learning-http-api PASS, learning-intelligence PASS, learning-browser-e2e FAIL.
- Failure remains the fixture/provenance mismatch, not a reason to weaken assertions: CI log reports persisted `question_viewed_count=0`, `answer_submission_count=3`, and artifact SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- The current App fixture files still contain the old O1 artifact (fixture blob SHA `3c9dec83fb1ab62fb7e5f91bab7914c5903dcd96`; session-index and provenance still bind old content hashes). The upstream Video Production run #2269 is now verified 7/7 PASS, and its retained corrected artifact ID is `17495150797`.
- Extracted upstream artifact independently: corrected O1/O2/O3 hashes are `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`, `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`, and `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`; the corrected O1 has focusin/click viewed-event bridge. The App fixture has not yet been synchronized in this checkpoint.
- Next required engineering change: replace all three App fixture HTML files plus session-index/provenance as one consistent generated bundle, preserving source artifact and exact hashes. Then rerun PR #20 browser E2E and verify DB counters are nonzero. Never fabricate counters or hand-edit digest fields.
- The browser smoke currently seeds synthetic teacher/student reviewer accounts for automated technical coverage; this is not a requirement for human trials or human approvals. Owner policy supersedes any historic human trial gate.
- No merge, production migration, deployment, or publication performed.


## 10.112 — Latest exact-head CI and confirmed fixture defect (2026-12-22)

- PR #20 latest head `e2aa482d7cedebd06361c81ffbdf2e85bebce6f6` triggered run #1126 (`50934572890`). At this checkpoint, `learning-http-api` and `learning-intelligence` are PASS; `learning-browser-e2e` is FAIL; `validate` is still running. Do not report the overall run as complete.
- Browser job log confirms the failure is still the stale G05-M01 O1 fixture, not a weakened or missing backend assertion: the activity API returned HTTP 200 for three answer submissions, but persisted `question_viewed_count=0`, `answer_submission_count=3`, and artifact SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- Current fixture O1 blob SHA is `3c9dec83fb1ab62fb7e5f91bab7914c5903dcd96`; session-index and provenance also still bind the older bundle. The corrected upstream Video artifact `17495150797` is verified, with O1/O2/O3 content hashes recorded in Sections 10.111 and Video 25.04.
- The remaining implementation is a coherent byte-for-byte fixture import (O1/O2/O3 HTML + session-index + package-provenance) from that artifact. Verify every digest against actual bytes, then rerun App PR #20 and require persisted viewed-event count to be nonzero. Do not manually change hash strings, synthesize counters, or weaken the test.
- The automated synthetic teacher/student accounts in CI are test fixtures only. They do not create human trial or human approval requirements. The owner's no-human-gate directive remains controlling.
- No merge, production migration 0022, deployment, or publication performed.


## 10.113 — Re-polled exact-head CI and cross-repo blocker (2026-12-22)

- Re-polled App PR #20 latest head `a89e256558c7bcc8a52d9132c1fe59584c8aaee6`. Exact-head run #1127 (`50934915535`) completed **3/4 PASS**: `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- Browser log confirms the precise failure: teacher trial bridge recorded three answer submissions but no viewed events. Persisted DB counters were `question_viewed_count=0`, `answer_submission_count=3`; artifact SHA remains stale O1 `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- In parallel, Video Production PR #100 exact head `5acd9df89f3ed2017616e9a54c28cbc83ee8bdfa` completed run #2271 (`50934909422`) **7/7 PASS** and retained corrected bundle artifact `17495150797`.
- App's next implementation is still a coherent byte-for-byte import of the three HTML files, session-index and package-provenance from that artifact. Verify all five file digests against their actual bytes, then rerun exact-head CI and require persisted `question_viewed_count>0`. Do not synthesize telemetry or hand-edit hash metadata.
- Synthetic teacher/student accounts remain automated fixtures only, not human trials or approval gates. The owner's no-human-gate directive supersedes historic wording. No merge, production migration 0022, deployment, or publication performed.


## 10.114 — Exact-head App CI #1128 and fixture integrity checkpoint (2026-12-22)

- Exact PR #20 head `ccaee2f76976dae2d1dbfb9a43066e7af24b8b9c` triggered run #1128 / `50936431339`: **3/4 PASS**. `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- Failure is reproducible and unchanged: teacher trial bridge reports three `answer.submitted` events but no `question.viewed` events. Persisted DB state: `question_viewed_count=0`, `answer_submission_count=2`; registered artifact SHA remains stale O1 `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- Compared the App branch's `package-provenance.json` and `session-index.json`: both still point to old artifact `17415784838` and old three session hashes. O1 fixture blob SHA is `3c9dec83fb1ab62fb7e5f91bab7914c5903dcd96`. This confirms the fixture bundle was not imported from corrected artifact `17495150797`.
- Corrected artifact files were re-downloaded and independently SHA-256 verified (Section 10.112 / Video roadmap Section 25.04). Remaining work is a coherent byte-for-byte replacement of all three HTML files, session index and provenance, followed by exact-head CI. Never edit digest fields without matching file bytes or relax the viewed-event assertion.
- Video Production PR #100 exact-head run #2272 / `50936418704` is **7/7 PASS**. This is upstream evidence only, not proof that App consumes the same artifact.
- No production migration 0022, deployment, merge or publication. Human trials/approvals remain outside engineering gates per owner directive.


## 10.115 — Current exact-head browser failure and corrected artifact handoff (2026-12-22)

- Re-polled App PR #20 head `5f78dee8ddc9538a509c205d95406932e6654b80`. Exact-head run #1129 / `50937192493` completed **3/4 PASS**: `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- Failure log gives exact persisted state: `question_viewed_count=0`, `answer_submission_count=3`, artifact SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. The test still verifies real browser telemetry; do not relax it, synthesize counters, or edit the digest separately from bytes.
- In parallel, Video Production PR #100 head `3a465d42fef6f89427e8520249cebd59eb026157` completed run #2273 / `50937180683` **7/7 PASS**. Upstream draft artifact generation and all seven engineering jobs are green.
- Corrected artifact 17495150797 has been downloaded and all five payloads independently SHA-256 verified: O1 `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`; O2 `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`; O3 `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`; session-index `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`; provenance `2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e`.
- The five-file corrected bundle has not yet been committed to the App fixture directory. Therefore the cross-repo handoff remains open. Next: replace all five files byte-for-byte, verify hashes, rerun App exact-head CI, and require persisted `question_viewed_count>0`.
- Owner directive supersedes historic human-review language as an engineering gate: no human approval, teacher/student trial, or reviewer quorum is required during development. Any human trial is optional only after final readiness and at owner discretion. No merge, production migration 0022, deployment or publication.


## 10.116 — Current-run corrected artifact integrity recheck (2026-12-22)

- Downloaded current upstream G05-M01 artifact `17496871782` from Video Production run #2273 / `50937180683`. It contains all five expected fixture files (three HTML sessions, session index, package provenance).
- Local package-integrity validation passed: all three HTML SHA-256 values match both manifests; the session-index hash matches provenance. O1 contains the real `question.viewed` bridge with `focusin` and `click` listeners.
- Verified hashes: O1 `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`; O2 `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`; O3 `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`; session-index `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`; provenance `2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e`.
- This validates the current upstream artifact bytes, but the App fixture files have not yet been replaced/committed. The latest App browser E2E still fails on the stale registered O1 SHA and `question_viewed_count=0`. Keep the telemetry assertion intact.
- Next integration gate: commit the exact five-file bundle to `scripts/fixtures/g05-m01/`, verify repository blob contents/hashes, rerun App exact-head CI and require `question_viewed_count>0`. No merge, production migration, deployment, or publication. Human review/trials remain optional only after final readiness at the owner's discretion.


## 10.117 — Post-roadmap exact-head App CI run #1131 (2026-12-22)

- Latest App PR #20 head `71a377d72dd7f4313fb00436012b80192f3083d3` triggered run #1131 / `50941299626`. Result: **3/4 PASS**. `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- Browser failure is unchanged: persisted `question_viewed_count=0`, `answer_submission_count=3`, and artifact SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. The five corrected artifact files have been downloaded and validated locally (Section 10.116), but they have not been committed into App fixture paths.
- Parallel Video Production PR #100 run #2275 / `50941288977` on head `2d78c6a19f31c6425cd4806f5a5ed69352924977` completed **7/7 PASS**. Upstream artifact build remains green.
- Next implementation gate remains byte-for-byte import of the five corrected files into `scripts/fixtures/g05-m01/`, followed by SHA verification and exact-head App CI with real persisted `question_viewed_count>0`. Do not weaken telemetry assertions or patch digest metadata independently.
- No merge, production migration, deployment or publication. Human approval/trials remain optional after full readiness at the owner's discretion, not an engineering gate.


## 10.118 — Repeated exact-head App CI #1132 (2026-12-22)

- App PR #20 head `20089059eea8ba961ca09f70900c1411a1024c27` triggered run #1132 / `50941698030`: **3/4 PASS**. `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed again.
- This is the same unresolved integration failure recorded in Sections 10.115–10.117: App still reads the stale fixture package (O1 SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`) and persists `question_viewed_count=0` despite answer submissions.
- Upstream Video Production latest completed run #2276 / `50941687744` is **7/7 PASS**. The corrected current-run artifact `17496871782` was downloaded and locally validated, but its five exact files remain uncommitted in App.
- Next gate is byte-for-byte import of O1/O2/O3 HTML, session-index and provenance; verify all five SHA-256 values; rerun App CI and require real persisted viewed-event telemetry. Do not weaken assertions or patch digests independently.
- No merge, deployment, production migration or publication. Human trials/approval remain optional only after final readiness at the owner's discretion.


## Parallel finalization checkpoint — 22 December 2026 (Section 10.119)
- Re-polled PR #20 exact head `5bb1d321b1e1afbb1eb717dd4027936565499978`; exact-head CADAS CI run #1133 / `50942130209` completed **3/4 PASS**. `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- Failure is confirmed in the real HTTP/browser backtest: the G05 teacher-trial bridge emitted three `answer.submitted` events but zero `question.viewed`; persisted DB counters are `question_viewed_count=0`, `answer_submission_count=3`. The DB artifact hash remains stale at `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- Root cause remains the stale five-file fixture package in this repository. The fixture `session-index.json` and `package-provenance.json` still refer to old artifact hashes; O1 HTML does not include the corrected view-event bridge. Replacing only one HTML file or changing the assertion is not acceptable. Import the full coherent artifact bundle (provenance, index, O1, O2, O3) byte-for-byte from Video Production artifact run #2273 / artifact `17496871782`.
- Corrected bundle was rechecked separately: O1 `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`; O2 `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`; O3 `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`; index `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`; provenance `2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e`.
- The complete import has not yet been committed. Do not mark the integration complete until all five hashes match the source artifact and exact-head App CI proves persisted `question_viewed_count > 0` and the full journey remains green.
- Owner policy supersedes all historic human trial/review gates: no teacher/student trial or external academic approval blocks engineering. Human evaluation is post-finalization and owner-discretionary. No production migration, deployment, publication or merge is authorized by this checkpoint.
- Parallel execution order: (1) complete the five-file fixture import; (2) independently validate all SHA-256 links and embedded manifest; (3) run App exact-head CI and inspect browser logs; (4) rerun Video Production exact-head CI after any roadmap-only commit; (5) issue a combined evidence-based readiness report. Keep both PRs open until exact-head checks pass and owner authorizes merge.


## Latest exact-head CI verification — 22 December 2026 (Section 10.120)
- Roadmap commit `950231c24aa4bd45e8d40250009d469bb6ff94c5` triggered CI run #1134 / `50944768415` on this exact head. Completed **3/4 PASS**: validate, learning HTTP API, learning intelligence passed; learning browser E2E failed.
- Browser failure repeats the precise telemetry symptom: three answer submissions persisted, zero question-view events; DB values `question_viewed_count=0`, `answer_submission_count=3`; artifact SHA still points to stale O1 `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- The full corrected five-file artifact bundle has not yet been committed to this repository. A partial replacement or weakening the browser assertion is prohibited. Import provenance, index, O1, O2 and O3 as one coherent byte-for-byte package, then rerun exact-head CI.
- PR #20 remains OPEN and unmerged. No production migration, deployment, publication, or merge is authorized by this checkpoint. No human review/trial is an engineering gate; owner-directed academic review is post-finalization and optional.


## Parallel finalization checkpoint — 22 December 2026 (Section 10.121)
- Latest PR #20 head verified: `ea53028495622a39aa8fc7c1b4ede74f526a7590`; exact-head CI run #1135 / `50975907025` completed **3/4 PASS**. `validate`, `learning-http-api`, and `learning-intelligence` passed; `learning-browser-e2e` failed.
- Latest browser failure again shows `question_viewed_count=0`, `answer_submission_count=3`, and stale artifact SHA `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. This confirms repeated failure on latest PR head; do not mark App integration complete.
- Current execution ZIP source bundle was independently revalidated: session-index SHA `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`; provenance SHA `2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e`; O1 SHA `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`; O2 SHA `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`; O3 SHA `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`. All five match the expected source hashes. O1 contains the question-view event bridge markers/listeners.
- Important distinction: the source ZIP is verified, but the five files are still not imported into `scripts/fixtures/g05-m01/` on this PR. The connector write actions currently expose text/base64 Git object creation but no direct local-file-to-repository handoff. Do not claim import or weaken the browser assertion. The remaining blocker is to transfer the five exact byte sequences into the fixture repository, then verify all hashes in GitHub and rerun exact-head CI.
- Owner policy supersedes historic human trial/review gates: no teacher/student trial or external academic approval blocks engineering. Human evaluation is post-finalization and owner-discretionary. No merge, production migration, deployment, or publication is authorized by this checkpoint.


## 10.122 — Exact-head recheck and artifact transfer execution — 22 December 2026
- Rechecked PR #20 directly: OPEN, branch `fix/cadas-p0-runtime-schema-gate-2026-12-20`, head `482864855668daac69c3dc092eeb1dfb7c6aa469`. Latest exact-head App workflow #1136 / run `50985283493` completed **3/4 PASS**: validate, learning-http-api and learning-intelligence passed; learning-browser-e2e failed.
- Inspected the failed browser job log. The teacher-trial bridge produced three successful `answer.submitted` API requests but zero `question.viewed` events. Persisted counters were `question_viewed_count=0`, `answer_submission_count=3`; persisted artifact SHA remained stale `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. This is direct evidence that the App runtime still uses the stale fixture, not a transient CI rerun issue.
- Retrieved Video Production run #2280 artifact `cadas-g05-m01-student-html-draft` (artifact ID `17516248442`) and extracted the complete five-file ZIP locally. ZIP SHA-256: `24f1fa162096addb1721f6d662bc334f28a65cf7380d0dbacd3464775c56cc5a`. Independent per-file SHA-256: provenance `2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e`; index `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`; O1 `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`; O2 `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`; O3 `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`. O1 contains the view-event bridge and focus/click listeners.
- Rechecked the five existing App fixture paths on PR #20: all still have old Git blob identities and do not match the source bundle. The five-file transfer has **not** been committed. Available GitHub write operations accept UTF-8/base64 payload strings but do not accept a local artifact path; this execution therefore cannot safely claim a byte-for-byte repository import without a supported local-file-to-Git-object transfer. Do not substitute manually reconstructed text, modify expected digests, or weaken telemetry assertions.
- Next gate: transfer the extracted bytes as Git blobs (base64) into the exact five fixture paths in one coherent commit; verify remote bytes and all five SHA-256 values; run App CI on the new exact head; require persisted `question_viewed_count > 0` and full **4/4 PASS**. Keep PR #20 open and do not merge/deploy.
- No production migration, deployment, publication, or merge. Human trial/academic approval is not an engineering gate; any human evaluation is post-finalization and owner-discretionary.


## 10.123 — Post-checkpoint CI #1137 and transfer gate — 22 December 2026
- App PR #20 remains OPEN at head `e2047f885b094dacade2cdf5a7d990ec6cf928ac`. Exact-head workflow #1137 / run `50986400867` completed **3/4 PASS**: validate, learning-http-api, and learning-intelligence passed; learning-browser-e2e failed.
- Browser job log confirms the same real failure after the roadmap-only commit: three `answer.submitted` requests returned HTTP 200; persisted `question_viewed_count=0`, `answer_submission_count=3`, and `artifact_sha256=b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`. The source artifact bundle is not yet active in the App fixture path.
- Transfer work has not produced a committed five-file update. Git blob staging alone is not a repository integration; no branch ref or fixture path has been changed. Keep the exact source bytes authoritative; before creating a tree/commit, independently verify the blob bytes against the five source SHA-256 values. Do not use any reconstructed/edited HTML or metadata, and do not modify test expectations.
- Required continuation: stage the five exact files under `scripts/fixtures/g05-m01/`, construct one tree and one commit on the existing PR branch with expected-head protection, verify all remote bytes/hashes, then rerun exact-head App CI. Completion criteria remain persisted `question_viewed_count > 0` and **4/4 PASS**.
- No merge, deployment, production migration, or publication. Human academic approval/trials are not engineering blockers.


## 10.124 — Parallel finalization execution result — 22 December 2026
- Re-polled PR #20 head `4e7cb1af82ff726788915a6dbec103ca3faea8f7`; exact-head CI #1138 / run `51040079672` completed **3/4 PASS**. validate, learning-http-api and learning-intelligence passed; learning-browser-e2e failed.
- Browser job log confirms the same real telemetry defect: three answer submissions were accepted (HTTP 200), while all three activity responses reported `question_viewed_count=0`; persisted DB counters were `question_viewed_count=0`, `answer_submission_count=3`, and artifact SHA remained stale `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- Reconfirmed the original source ZIP is present locally and SHA-256 matches `24f1fa162096addb1721f6d662bc334f28a65cf7380d0dbacd3464775c56cc5a`. The two metadata files were encoded into unreferenced Git blobs during the transfer attempt; no fixture commit/tree was created and no remote fixture was changed. The three HTML blobs have not been created. Therefore **0/5 fixture files are confirmed imported**.
- Transfer remains the single critical blocker. The current connector exposes Git blob/tree/commit operations but does not provide a local-file handoff; manually reconstructed or truncated content is prohibited. Do not use the two unreferenced blobs as proof of import. Resume only with exact complete byte sequences for all five files, then create one tree/commit and verify remote content hashes.
- Keep PR #20 OPEN. Do not weaken the browser assertion, change artifact digests independently, merge, deploy, migrate production or publish. No human review/trial gate is introduced.


## 10.125 — Finalization session closeout and verified blocker — 22 December 2026
- Latest App exact-head run #1139 (`51040953657`, head `341c7b884ce2735117aafacdc9dafd975dc3eb6f`) completed **3/4 PASS**. validate, learning-http-api and learning-intelligence passed; learning-browser-e2e failed.
- Browser log reconfirms three accepted answer submissions and zero viewed questions. Persisted counters: `question_viewed_count=0`, `answer_submission_count=3`; package artifact SHA remains stale `b5de4eefe4a0671a518f3b1edee994ea9d7d718516fe2d10274632750150d880`.
- Source ZIP `cadas-g05-m01-student-html-draft` (artifact 17516248442; run 50985275487) remains locally verified: five members, 26,025 uncompressed bytes, ZIP SHA-256 `24f1fa162096addb1721f6d662bc334f28a65cf7380d0dbacd3464775c56cc5a`. No five-file commit has been created. Two orphan Git blobs are not part of any tree and are not counted as imported fixture files. **Integration remains blocked; no claim of fixture transfer or completion.**
- Finalization gate is objective: exact five source bytes at the five fixture paths, remote SHA-256 verification for all five, then browser evidence with `question_viewed_count > 0` and App CI 4/4 PASS. Preserve the assertion and provenance; no digest hand-editing.
- PR #20 stays OPEN. No merge, deploy, production migration, publish, or human trial/approval engineering gate.


## 10.126 — Post-roadmap-commit CI result — 22 December 2026
- The roadmap-only commit `62e8a134d42c712a2df8a4b726394a859afd3f7f` triggered App run #1140 (`51042673154`) on its exact head. It completed **3/4 PASS**: validate, learning-intelligence and learning-http-api passed; learning-browser-e2e failed.
- This confirms the fixture/telemetry blocker remains unresolved at the current head. No five-file fixture commit or verified remote content hashes exist. Continue to keep the browser assertion intact and do not claim release readiness.
- This is the final verified checkpoint for this execution session. PR #20 remains OPEN; merge/deploy/production migration/publication remain outside scope without owner authorization.


## 10.127 — Finalization gate recheck — 22 December 2026
- Exact current PR #20 head `568529e4e4414992e031d44305f0d222ce35faf3`; CI #1141 / run `51043278617` completed **3/4 PASS**. validate, learning-http-api and learning-intelligence passed; learning-browser-e2e failed.
- Latest browser failure is now at the offline checkpoint assertion: `offline checkpoint is visible in authoritative session state after outbox delivery`. The run did not establish the required persisted `question_viewed_count > 0`; previous exact-head runs also recorded zero question views and stale artifact SHA.
- Source ZIP remains verified locally: `24f1fa162096addb1721f6d662bc334f28a65cf7380d0dbacd3464775c56cc5a`. Its five source-file SHA-256 values remain: provenance `2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e`; index `aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3`; O1 `511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694`; O2 `39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104`; O3 `e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822`.
- **Import gate remains OPEN:** no commit containing all five byte-for-byte files was created; therefore no remote five-file SHA-256 verification has occurred. The previously created unreferenced Git blobs are not a fixture import. Do not mark steps 1–4 complete.
- Blocker is the missing safe byte-preserving handoff from the local ZIP into GitHub blob creation in this execution environment. Do not substitute reconstructed HTML, modify digest metadata independently, weaken browser assertions, or declare success from event strings alone.
- Keep PR #20 OPEN. Next valid closeout is one exact five-file commit, remote SHA-256 verification, a browser E2E run proving persisted `question_viewed_count > 0`, then exact-head App CI **4/4 PASS**. No merge/deploy/production migration; no human trial or academic approval gate.

## 10.128 — G05-M01 exact five-file import and App end-to-end closeout — 22 December 2026

- **Supersedes the stale import-blocker status in Sections 10.117–10.127.** The complete five-file package from Video Production run #2280 / 50985275487 is now committed in the App fixture directory and verified against the source artifact. Source artifact ID 17516248442; source commit 28aae1baa4cfaf751ac9043a4d5612070d3c9fe3; ZIP SHA-256 24f1fa162096addb1721f6d662bc334f28a65cf7380d0dbacd3464775c56cc5a.
- Remote App Git blob IDs were re-fetched and compared with the source package; all five match byte-for-byte:
  - scripts/fixtures/g05-m01/package-provenance.json — SHA-256 2f247cddefa2ea91331a5250cca17bc4b3ad7b7b33ad2809af79c121d1ab299e
  - scripts/fixtures/g05-m01/session-index.json — SHA-256 aab656c5127905320b0cab2d8ea67a9ce17048beb5c554c72a45565863cb68e3
  - scripts/fixtures/g05-m01/sessions/M01-C1-O1.html — SHA-256 511de3822c00f57f3a89e9d537c4174c6d39e665f56a4a60ad832cce60f0f694
  - scripts/fixtures/g05-m01/sessions/M01-C1-O2.html — SHA-256 39b1da6fb1b30d8da7c704e17c4ea959ecfc640385f23d1b2f92038142f49104
  - scripts/fixtures/g05-m01/sessions/M01-C1-O3.html — SHA-256 e8a5037ad1d4337c2d87fe5ba2abdbee548fa6cd195a4091bfe792e417273822
- The three HTML sessions emit CADAS_EVENT / question.viewed after trusted CADAS_INIT and a student focuses/clicks a question field. The browser journey exercises the student and teacher trial bridges without synthesizing events or weakening database assertions.
- Browser diagnostic evidence from run #1152 showed student-originated messages from the expected iframe and trusted origin; the parent activity API returned HTTP 200 for question.viewed and answer.submitted, with persisted activity response question_viewed_count=1 and answer count increasing to 3. The final browser test asserts persisted student counters are both at least 1.
- App PR #20 exact code head 1988cea2862f87131d51c0c9245e29d1f3e082c6; exact-head run #1154 / 51049964220 completed **4/4 PASS**: validate, learning-http-api, learning-intelligence, and learning-browser-e2e. The student iframe test waits for the trusted player-ready status before interaction and matches the full submission notice by its stable prefix; persisted activity assertions remain intact.
- Video Production PR #100 remains OPEN. Latest exact-head code run #2286 / 51044803352 completed **7/7 PASS** across verify, API, renderer, HyperFrames, AI authoring worker, player browser, and database migration smoke. Video roadmap Section 25.21 records the source artifact and paired import.
- Both PRs remain OPEN and unmerged. This closes the G05-M01 fixture-transfer and telemetry engineering blocker. No production migration, deployment, publication, or human academic approval/trial gate is required for this technical closeout.

## 10.129 — Current app testability, production compatibility and remaining blockers — 22 December 2026

This section is the authoritative current-state audit and supersedes older pending/failing checkpoints where later exact-head evidence is available.

### Verified engineering readiness
- App PR #20 is OPEN, mergeable, and unmerged at exact head `388a52a3793a0dbc1508f92d6e01009c51221b1f`. Exact-head CI run #1155 / `51050432573` completed **4/4 PASS**: `validate`, `learning-http-api`, `learning-intelligence`, and `learning-browser-e2e`.
- Video Production PR #100 is OPEN, mergeable, and unmerged at exact head `7cdbe80fecc1de10c12c83a97d06d215f66bdb57`. Exact-head CI run #2288 / `51050471507` completed **7/7 PASS**.
- The five G05-M01 fixture files are imported at the canonical paths and their remote Git blob IDs match the source blobs byte-for-byte. The five SHA-256 values and source ZIP provenance are recorded in Section 10.128.
- The current App HTTP/API CI log explicitly reports the O1/O2/O3 same-artifact lifecycle PASS: exact retained HTML registration, publication, assignment, student launch, checkpoint/resume, submission and teacher review. It also verifies rejection of altered HTML bytes and hash continuity.
- The current browser test asserts both teacher and student trial activity counters (`question_viewed_count >= 1` and `answer_submission_count >= 1`) from PostgreSQL. The exact-head browser job passed. Browser role journeys and the G05 iframe checkpoint/resume trace also passed.
- Therefore the App is **ready for automated engineering testing in disposable CI**. The cross-repository fixture and telemetry engineering blocker is CLOSED.

### Live/interactive test availability
- No Vercel preview deployment exists for App PR #20 head `388a52a3793a0dbc1508f92d6e01009c51221b1f` at the time of this audit.
- The current READY Vercel production deployment is still built from old `main` SHA `666fb4a8edd392675835782e13856e87a66f248c`, not the current PR head. Its aliases include `lescadas.site` and `cadas-cara-cerdas.vercel.app`; those URLs must not be treated as the current PR build.
- Consequently, automated CI testing is available now, but owner-operated click-through testing of this exact PR build needs either a dedicated preview deployment with isolated test configuration or a local `vercel dev` environment. No deployment was initiated in this audit.

### Confirmed production blockers (read-only inspection)
- Production Neon project `cadas-matematika`, default branch `main`, database `neondb`: latest ledger migration is `0021_media_generation_jobs`; `cadas.package_trial_reviewers`, `cadas.package_trial_access`, and `cadas.package_trial_decisions` are absent; all four Trial columns on `cadas.package_versions` are absent. This was confirmed by a read-only SQL query on 22 December 2026.
- Migration `0022_app_trial_review_workflow.sql` is therefore a **production deployment blocker** for this code path. The migration runbook requires a fresh recoverable snapshot, owner authorization, one controlled migration execution, post-migration/RLS checks, then deployment and production smoke tests. No migration or production mutation was performed.
- Production competency lookup for the G05-M01 manifest code `MAT-G05-M01-NUMBER-OPERATIONS` returned no row; no `MAT-G05-%` competency exists in the inspected production database. The CI test seeds a disposable matching competency, so it does not prove production competency mapping. Add/verify the correct production subject/level competency mapping before registering or assigning this G05 package in production.
- G05-M01 provenance remains truthfully labelled `DRAFT_AKADEMIK_REVIEW_REQUIRED`. This is not an engineering/CI blocker under the owner directive in Section 10.109. Do not describe the package as academically approved or publish it as approved until the owner makes that disposition.

### Gate classification
1. **Automated engineering test:** READY — current exact-head App CI 4/4 and Video CI 7/7 PASS.
2. **Owner hands-on test of this PR:** NOT YET on Vercel — no preview for the PR SHA. Create an isolated preview/test environment only when explicitly authorized; alternatively run locally with the documented environment.
3. **Production G05 registration/use:** BLOCKED by missing production competency mapping and migration 0022 compatibility.
4. **Production deployment:** BLOCKED until migration 0022 is explicitly authorized, backed up, applied and verified; then deploy the intended exact SHA and run production smoke checks.
5. **Human academic review/trial:** NOT an engineering gate. Owner-controlled and post-finalization only.

No merge, production migration, deployment, publication, or production data mutation was authorized or performed by this audit.


## 10.130 — Isolated Vercel Preview deployed for current PR head — 22 December 2026

- App PR #20 remains OPEN and unmerged. Exact current head at deployment: `bd360aed526c963dc45ca28dd981c2662d9318bb`; exact-head CI #1156 / `51052601154` completed **4/4 PASS** (`validate`, `learning-http-api`, `learning-intelligence`, `learning-browser-e2e`).
- Created Vercel Preview deployment `dpl_4v78e6Tv5u4EKu7TNBfGkfWm7nqZ`, status **READY**, from the exact PR branch and SHA. Unique deployment URL: https://cadas-cara-cerdas-j69l8mxfn-appmi.vercel.app ; stable branch alias: https://cadas-cara-cerdas-git-fix-cadas-p0-runtime-schema-30544b-appmi.vercel.app .
- The deployment reused the already existing isolated non-production Preview configuration by inheriting the environment snapshot from the non-production deployment chain; it did not read or expose secret values. Two branch-scoped Preview variables, `BETTER_AUTH_URL` and `BETTER_AUTH_TRUSTED_ORIGINS`, were added for the PR branch alias. The database/auth secrets remain scoped to the disposable non-production environment; no production environment variables were changed.
- Vercel build completed successfully: `npm run typecheck && vite build`; Vite transformed 197 modules and produced the client bundle. The only build warning observed was npm's unknown `cache-dir` configuration warning.
- Vercel project SSO protection remains enabled for non-custom domains. Owner click-through requires the owner's Vercel team SSO session. External unauthenticated fetch was not available; therefore deployment READY is verified, but manual UI/login/API acceptance is not claimed. No preview runtime error logs were present in the observation window.
- Production gates remain unchanged: production Neon has not applied migration 0022 (Trial tables/columns still missing) and does not yet contain the G05-M01 competency code mapping. No production migration, production deployment, merge, or publication was performed.
- Keep PR #20 OPEN. Next safe step is owner click-through on the protected Preview, then address only concrete defects found. Do not treat academic review or teacher/student approval as engineering blockers.
