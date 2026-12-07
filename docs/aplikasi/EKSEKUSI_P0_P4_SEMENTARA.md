# EKSEKUSI P0–P4 CADAS — DOKUMEN SEMENTARA

**Status:** IN PROGRESS — bukan bukti kelulusan  
**Tanggal mulai:** 6 Desember 2026  
**Repository:** `saintmi/cadas-cara-cerdas`  
**Branch kerja yang teramati:** `work/p0-p4-nonprod`  
**Baseline source:** `5320e863123f51f196d4610befa17ae3ff241d52`  
**Baseline CI terdahulu:** run #445 pada `5320e863123f51f196d4610befa17ae3ff241d52` (PASS; hanya bukti untuk commit tersebut)

> Dokumen ini bersifat sementara. Hapus hanya setelah P0, P1, P2, P3, dan P4 masing-masing berstatus PASS berdasarkan bukti yang dapat diulang pada commit final yang sama. Jika ada satu status selain PASS, dokumen wajib dipertahankan.

## 1. Tujuan dan aturan kerja

Menuntaskan seluruh acceptance gate aplikasi CADAS P0–P4, melakukan regresi dan audit final pada commit kandidat rilis terakhir, lalu menghapus dokumen ini hanya jika semua gate lulus.

Aturan:
1. Source terbaru dan bukti terbaru mengalahkan status dari laporan lama.
2. Tidak mengulang pemeriksaan yang sudah terbukti tanpa perubahan source atau alasan teknis yang terdokumentasi.
3. Tidak mengubah database Production, menjalankan migrasi Production, membuat/mengubah akun Production, atau mengubah konfigurasi Production tanpa tindakan owner yang spesifik dan aman.
4. Pengujian end-to-end menggunakan environment non-production dan data sintetis/pilot yang disetujui.
5. Tidak menghapus fixture yang masih dibutuhkan oleh CI/backtest.
6. Academic content review bukan blocker engineering. Review terhadap jawaban siswa adalah workflow aplikasi tersendiri.
7. Jangan menandai PASS berdasarkan keberadaan kode, unit test saja, CI lama, atau deployment READY saja.
8. Semua klaim harus menunjuk commit, file, test/run, environment, dan hasil yang tepat.
9. P5 produksi massal HTML tetap HOLD sampai P0–P4 lulus.

## 2. Definisi status

- `PASS`: seluruh acceptance criteria gate terbukti pada source/commit final dan environment yang relevan.
- `PARTIAL`: sebagian implementasi atau tes tersedia, tetapi ada acceptance criteria yang belum terbukti.
- `FAIL`: tes atau perilaku yang diwajibkan gagal.
- `NOT_RUN`: belum dijalankan.
- `BLOCKED`: membutuhkan akses/keputusan/credential/aksi owner yang belum tersedia.
- `NOT_APPLICABLE`: hanya boleh dipakai dengan alasan tertulis dan persetujuan owner.

Tidak ada status gabungan yang boleh disamarkan sebagai PASS.

## 3. Baseline dan bukti awal

### Source dan CI
- Baseline source yang teramati: `5320e863123f51f196d4610befa17ae3ff241d52`.
- CI #445 pada SHA tersebut pernah PASS. Itu tidak otomatis meluluskan perubahan setelahnya.
- Source terbaru sudah mengintegrasikan pemanggilan evaluator asesmen dari endpoint submission dan menulis `assessment_results` dalam transaksi submission.
- Evaluator deterministic saat ini mendukung beberapa tipe jawaban objektif dan long text diarahkan ke teacher review. Confidence hasil masih berupa konstanta; kalibrasi benchmark belum dibuktikan.
- CI saat ini menjalankan typecheck, migrasi/smoke DB, learning smoke, auth smoke, audit dependency, unit test, generator HTML sintetis, dan production build.
- CI yang tersedia belum dengan sendirinya membuktikan authenticated browser E2E.

### Lingkungan dan batas perubahan
- Tidak ada migrasi atau write ke Production dalam sesi ini tanpa persetujuan/akses khusus.
- Verifikasi browser harus memakai environment non-production.
- Data akun, session, jawaban, dan laporan uji harus sintetis atau secara eksplisit disetujui.

## 4. Workstream dan acceptance criteria

### P0 — Stabilitas aplikasi dan keamanan
**Status awal: PARTIAL / perlu verifikasi ulang.**

Pekerjaan:
- Audit seluruh route/API: autentikasi, role, ownership, tenant/class scope, validasi input, rate limit, trusted origins, cookie/session, error leakage.
- Verifikasi penghapusan route/handler bootstrap admin pada source dan deployment yang tepat.
- Verifikasi status provisioning secret dan bootstrap password secret; jangan menghapus secret yang masih melindungi provisioning sebelum ada pengganti aman.
- Audit Super Admin, admin, academic, teacher, parent/guardian, student; uji privilege escalation dan cross-user access.
- Audit migration ledger pada non-production dan kesesuaian schema dengan source.
- Verifikasi trusted proxy/client IP behavior pada deployment target.
- Build/typecheck dan runtime smoke pada commit kandidat.

PASS hanya jika:
- Tidak ada temuan keamanan High/Critical terbuka.
- Semua endpoint terlindungi dan role/ownership diuji negatif maupun positif.
- Bootstrap route tidak tersedia di deployment target dan tidak ada secret bootstrap sementara yang tidak diperlukan.
- Provisioning tetap tertutup terhadap publik dan mekanisme yang dipakai terdokumentasi.
- Super Admin dan role penting lulus autentikasi/otorisasi di environment uji yang aman.
- Build, migration smoke, auth smoke dan runtime smoke lulus pada SHA kandidat.

### P1 — Student Learning System
**Status awal: PARTIAL / browser acceptance belum terbukti.**

Pekerjaan:
- Jalankan browser E2E authenticated: login → assignment → HTML Player → answer/checkpoint → submit → resume.
- Uji paket/version binding dan isolasi versi lama/baru.
- Uji sandbox, CSP, origin allowlist, postMessage bridge, payload validation, dan kebocoran jawaban/rubrik.
- Uji autosave, refresh, browser restart, offline, reconnect, retry, duplicate submission, idempotency, dan konflik.
- Uji YouTube embed, unavailable/restricted video fallback, dan status menonton tidak dianggap sebagai mastery.
- Uji responsive desktop/tablet/mobile serta akses peran siswa/guru/orang tua.
- Cocokkan UI dengan database: draft, event, answer submission, session state, package version.

PASS hanya jika seluruh skenario browser dapat diulang, tidak ada kehilangan/duplikasi jawaban, data server menjadi source of truth, role isolation lulus, dan tidak ada answer-key leakage.

### P2 — Assessment Engine
**Status awal: PARTIAL / perlu benchmark komprehensif.**

Pekerjaan:
- Audit evaluator untuk semua response type yang didukung dan rubric lifecycle/private access/versioning.
- Uji correct, incorrect, partial credit, extra selections/pairs, malformed response, boundary numeric/tolerance, empty/missing rubric, duplicate idempotency, concurrent submission.
- Uji jawaban akhir benar dengan langkah salah/tidak tersedia; jangan menyimpulkan reasoning benar tanpa bukti.
- Uji metode alternatif valid; bedakan kebenaran akademik dari penguasaan metode resmi CADAS.
- Pastikan long text, ambiguous, low-confidence, unsupported input dan unverified diarahkan ke teacher review.
- Hilangkan confidence asumtif atau buktikan kalibrasinya dengan benchmark berlabel dan metrik yang disepakati.
- Uji private rubric/answer-key tidak dapat diakses oleh student API, HTML package, browser payload, atau log publik.
- Verifikasi assessment result, rubric version, rationale, correction, reviewer dan audit trail tersimpan konsisten.

PASS hanya jika benchmark yang disepakati lulus 100% untuk kasus deterministic yang memiliki expected result, uncertain cases selalu aman dirutekan ke guru, tidak ada kebocoran rubric, dan seluruh hasil dapat ditelusuri ke submission serta rubric/evaluator version.

### P3 — Learning Intelligence
**Status awal: PARTIAL / enam dimensi dan report acceptance belum terbukti.**

Pekerjaan:
- Definisikan serta implementasikan enam dimensi secara terpisah:
  1. Concept Mastery
  2. Standard Method Mastery
  3. Fast Method Mastery
  4. Independent Problem Solving
  5. Exam Fluency
  6. Retention
- Setiap dimensi harus mempunyai definisi operasional, bukti minimum, aturan kalkulasi, status unknown/insufficient evidence, dan histori versi.
- Integrasikan accuracy, time, error/misconception patterns, hint/dependency signals jika tersedia, dan assessment evidence.
- Jawaban benar saja tidak boleh otomatis berarti penguasaan metode CADAS atau reasoning.
- Implementasikan longitudinal profile, Teacher Intelligence Briefing dan Parent Learning Report dengan permission checks.
- Retention wajib memakai asesmen tertunda dengan interval yang ditetapkan secara akademik; jangan mengarang retention dari satu sesi.
- Audit agar laporan tidak menyimpulkan sesuatu yang tidak didukung evidence.

PASS hanya jika enam dimensi dapat dibedakan, kalkulasi dapat direproduksi, bukti dan histori tersedia, delayed retention benar-benar diuji, dan teacher/parent report konsisten dengan sumber data serta role permissions.

### P4 — Full operational end-to-end acceptance
**Status awal: NOT_RUN / belum ada bukti browser journey lengkap.**

Skenario wajib di environment non-production:
1. Admin membuat kelas/kelompok dan menugaskan paket versi tertentu.
2. Siswa login dan membuka assignment.
3. HTML Player memuat paket, video fallback, dan interaksi.
4. Siswa menjawab, checkpoint tersimpan, refresh/restart/offline recovery diuji.
5. Siswa submit; backend memvalidasi dan menyimpan jawaban secara idempotent.
6. Assessment Engine menilai atau mengarahkan ke teacher review.
7. Learning evidence dan enam dimensi diperbarui sesuai bukti yang cukup.
8. Guru melihat hasil, memverifikasi/mengoreksi kasus yang perlu, dan mencatat intervensi.
9. Orang tua melihat laporan yang sesuai hak akses.
10. Seluruh tampilan dicocokkan dengan database dan audit log.

PASS hanya jika skenario penuh berjalan berulang dengan data sintetis/pilot, semua state dan score cocok dengan DB, akses antar-role terisolasi, dan tidak ada kehilangan atau duplikasi evidence.

## 5. Final release gate

Sebelum menutup:
- Jalankan full CI pada SHA final.
- Jalankan browser E2E P1 dan P4 pada SHA yang sama.
- Jalankan seluruh assessment benchmark P2 dan learning intelligence/report tests P3.
- Jalankan security regression P0, dependency audit, production build, migration smoke dan runtime smoke.
- Catat hasil, exit code, workflow run ID, SHA, environment dan artefak bukti.
- Lakukan audit ulang independen terhadap source dan hasil tes.
- Pastikan P0=P1=P2=P3=P4=PASS pada SHA final yang sama.
- Pastikan tidak ada High/Critical security finding, unresolved test failure, skipped acceptance test, atau bukti yang hanya berasal dari commit sebelumnya.

## 6. Penghapusan dokumen ini

Dokumen ini boleh dihapus hanya setelah semua syarat final release gate pada Bagian 5 dipenuhi dan audit final mengonfirmasi P0–P4 PASS pada commit final yang sama.

Jika salah satu gate PARTIAL, FAIL, NOT_RUN, atau BLOCKED:
- Jangan hapus dokumen.
- Perbarui status dan bukti aktual.
- Catat blocker secara spesifik.
- Jangan menyatakan aplikasi production-ready atau memulai P5 mass HTML production.

## 7. Log eksekusi

| Waktu (UTC) | SHA | Gate | Perubahan / tes | Hasil | Bukti |
|---|---|---|---|---|---|
| 2026-12-06 | 5320e863123f51f196d4610befa17ae3ff241d52 | Baseline | Inspeksi guide, package scripts, CI workflow, auth, submission handler, assessment evaluator | BASELINE RECORDED; P0–P4 belum dinyatakan PASS | CI #445 hanya berlaku untuk SHA baseline; source review |

## 8. Status akhir

**NO-GO sampai semua acceptance criteria P0–P4 terbukti PASS pada satu SHA final.**  
**P5 final HTML mass production tetap HOLD.**


### 2026-12-06 — CI #446 dan verifikasi deployment dokumentasi

- Execution document commit: `2929cc18fea626949044b768be7e952c6ecda5b3`.
- GitHub Actions run #446 (`47652178106`) pada SHA tersebut: **SUCCESS**. Job `validate` menyelesaikan seluruh 16 langkah termasuk typecheck, Better Auth schema generation, clean PostgreSQL migration/smoke, learning-flow smoke, Better Auth login smoke, production/full dependency audit, unit tests, synthetic HTML generation/backtest, dan production build.
- Vercel deployment `dpl_k54zqMUTu3XbL5QpgaNA6BnLhWcf` pada SHA yang sama: **READY / production**. Ini terjadi otomatis karena dokumen sementara ditambahkan ke `main`; perubahan commit hanya dokumentasi, tidak mengubah kode aplikasi atau database. Build log menunjukkan `npm run build`, TypeScript typecheck, dan Vite build selesai.
- Catatan: CI #446 tetap bukan browser E2E. Script `scripts/ci-learning-smoke.ts` membuat fixture sintetis di dalam transaksi lalu rollback; ia menguji persistence/query invariants dan scope, tetapi tidak menjalankan login browser → HTML Player → offline/restart → teacher/guardian UI.
- Source yang diperiksa:
  - `api-handlers/learning/submissions.ts`: submission sudah memanggil evaluator dan menyimpan `assessment_results` dalam transaksi; tanpa rubric, hasil masuk `needs_review`. Jalur duplicate idempotency mengembalikan submission tanpa object assessment pada response duplicate, sehingga perlu diuji terhadap kontrak UI.
  - `src/lib/assessment-engine.ts`: deterministic evaluator mendukung single/multiple choice, numeric, boolean, ordering, matching, dan short text; long text diarahkan ke review. Confidence masih hard-coded (0.99/0.90), bukan hasil kalibrasi benchmark. Step extraction, reasoning evaluation, dan method identification tidak terbukti di evaluator ini.
  - `api-handlers/academic/rubrics.ts`: rubric versioning, deactivation of previous active version, and audit log exist. Two-person approval, explicit rollback, and complete reviewer/correction lifecycle are not yet evidenced.
  - `src/lib/server-auth.ts`: session mapped to active app user and role. Per-route scope still requires route-by-route review.
  - `src/App.tsx`: browser player/outbox and trusted-origin message handling exist in source; actual browser behavior under offline/restart/sandbox/video failure remains NOT_RUN.
- Status setelah CI #446:
  - P0: PARTIAL — source CI and build pass; production bootstrap-secret cleanup, proxy/IP behavior, role-by-role endpoint authorization and runtime security regression not fully evidenced.
  - P1: PARTIAL — player/outbox source and server smoke exist; authenticated browser E2E, sandbox, version isolation, offline/restart and responsive acceptance NOT_RUN.
  - P2: PARTIAL — deterministic scoring and private rubric persistence exist; comprehensive benchmark, confidence calibration, step/reasoning/method analysis and review lifecycle NOT fully evidenced.
  - P3: NOT_ACCEPTED — six independent mastery dimensions, calibrated learning profile, delayed retention, teacher briefing and parent narrative report not evidenced by the inspected evaluator/CI smoke.
  - P4: NOT_RUN — complete authenticated browser operational journey not executed.
- Current release decision: **NO-GO**. Do not delete this temporary execution document. P5 remains HOLD.


## 9. Catatan eksekusi lanjutan — 6 Desember 2026

**Branch:** `work/p0-p4-nonprod`  
**Commit kandidat saat PR draft dibuat:** `f112036967210320c1bf85bbcba77c218c7ac27d`  
**PR verifikasi:** #2 (DRAFT; tidak digabungkan ke main).

### Perbaikan source
- `api-handlers/learning/submissions.ts` dan `src/lib/assessment-engine.ts`: ID pertanyaan dari kolom rubric sekarang diikat ke objek rubric sebelum evaluator dipanggil. Ini memperbaiki temuan browser sebelumnya: rubric tersimpan tetapi evaluator menolaknya dengan `rubric_question_mismatch`.
- `src/lib/assessment-engine.test.ts`: ditambahkan regression test untuk binding question ID dan hasil pilihan ganda benar.
- `src/App.tsx`: antrean outbox kembali di-drain jika event baru masuk ketika flush sebelumnya masih berjalan; mencegah event akhir tertinggal sampai pemicu online berikutnya.
- `src/lib/learning-bridge.ts`: tipe untuk flag Vite development ditambahkan agar typecheck konsisten.

### Bukti tes pada branch kerja
- `npm test`: **34/34 PASS** (3 test files).
- `npm run typecheck`: **PASS**.
- `npm run build`: **PASS** (Vite production build).
- `npm ci`: audit dependency melaporkan **0 vulnerabilities**.
- Neon branch yang dipakai untuk akun/data uji terverifikasi bernama `nonprod`; tidak ada perubahan ke branch produksi.
- Runtime health endpoint pada server non-production mengembalikan HTTP 200 dan database connected.

### Temuan dan tes yang belum lulus / belum dapat dibuktikan
- Browser run sebelum patch berhasil membuka dashboard dan HTML Player, serta mengirim submission; run tersebut menemukan bug rubric mismatch. Browser regression setelah patch belum selesai.
- Sandbox browser baru tidak memiliki dependency OS Chromium yang kompatibel (Amazon Linux; `apt-get` tidak tersedia). Browser E2E pada commit patch karena itu **NOT_RUN**, bukan PASS.
- `npm run test:db` tidak selesai: script mensyaratkan artefak `tmp-better-auth-schema.sql` yang belum dihasilkan pada sandbox ini. Jangan menganggapnya sebagai kegagalan migrasi aplikasi; jalankan workflow CI resmi pada commit PR untuk pengujian DB bersih.
- CI run untuk head PR #2 belum ditemukan pada saat catatan ini dibuat. CI #446 pada main dan CI #445 pada baseline tidak membuktikan perubahan branch kerja.
- Audit source P3 mengonfirmasi `api-handlers/progress.ts` hanya menghitung evidence agregat, skor, jumlah jawaban, dan status review. Belum ada kalkulasi enam dimensi Concept/Standard Method/Fast Method/Independent Problem Solving/Exam Fluency/Retention, delayed retention, atau teacher/parent narrative report yang dapat diterima.
- `api-handlers/teacher/mastery.ts` hanya menerima keputusan `teacher_confirmed` atau `developing` untuk satu competency; belum menjadi sistem mastery multidimensi.

### Status aktual setelah eksekusi lanjutan
- P0: **PARTIAL** — typecheck/build/runtime health pass; audit seluruh role/API, proxy/IP, bootstrap secret dan security regression belum lengkap.
- P1: **PARTIAL** — source player/outbox tersedia; browser regression sesudah patch, offline/restart, version isolation, sandbox dan video fallback belum terbukti.
- P2: **PARTIAL** — rubric binding regression unit test pass; benchmark lengkap semua response types, private rubric exposure, confidence calibration dan teacher correction lifecycle belum terbukti.
- P3: **NOT_ACCEPTED** — enam dimensi dan laporan longitudinal belum diimplementasikan/diuji.
- P4: **NOT_RUN** — browser journey admin → student → teacher → guardian dan rekonsiliasi database belum lengkap.

**Release decision tetap NO-GO.** Dokumen sementara wajib dipertahankan. P5 tetap HOLD. Jangan hapus akun/data uji sebelum seluruh acceptance test selesai; setelah seluruh P0–P4 PASS, hapus seluruh akun, data, artefak dan environment uji, verifikasi penghapusan, lalu hapus dokumen ini.


### Pembaruan bukti lanjutan — head `f83981b8c0d21ebd47dbf28540ff9f7974673647`
- Evaluator tidak lagi mengeluarkan confidence probabilistik buatan `0.99/0.90`. Hasil deterministic sekarang menyimpan confidence `null`; rubric yang meminta minimum confidence dirutekan ke guru sampai kalibrasi tersedia.
- Regression tests baru mencakup confidence tidak terkalibrasi, threshold confidence, boolean, ordering, matching exact dan malformed matching.
- Pada head ini: `npm test` **38/38 PASS**, `npm run typecheck` **PASS**, `npm run build` **PASS**, `npm audit --omit=dev` **0 vulnerabilities**.
- Pada environment database disposable baru (project `cadas-p0-p4-disposable`), `npm run auth:generate` **PASS**, `npm run test:db` **PASS** (31 tabel CADAS, 5 tabel auth, 8 migrasi CADAS, 1 migrasi auth), `npm run test:auth` **PASS**, dan `npm run test:learning` **PASS** (class scope, package competency, session, event/answer idempotency, checkpoint persistence, teacher review/mastery, guardian assignment/schedule, academic dashboard).
- DB smoke PASS dijalankan pada commit sebelum perubahan evaluator terakhir; migrasi tidak berubah sesudahnya. DB/auth/learning smoke telah lulus pada disposable DB, tetapi DB smoke penuh perlu diulang dari database kosong untuk mengikat bukti ke head final.
- Browser E2E pada head terbaru tetap **NOT_RUN**; paket Chromium yang dapat berjalan pada image sandbox ini belum tersedia. Jangan menyamakan API smoke dengan browser E2E.
- PR #2 tetap DRAFT; belum ada workflow run CI yang teramati untuk head PR. Tidak ada perubahan ke `main` atau deployment Production.

**Status gate tetap:** P0 PARTIAL, P1 PARTIAL, P2 PARTIAL, P3 NOT_ACCEPTED, P4 NOT_RUN. Release tetap **NO-GO** dan dokumen ini tidak boleh dihapus.


### Audit penutup sesi — 6 Desember 2026

- Workflow GitHub Actions **CADAS CI #451** pada commit `743b3d119c14a5aeda0106fba20472bbb24a8fc0`: **SUCCESS**. Job `validate` seluruh 16 langkah berhasil, termasuk typecheck, generate Better Auth schema, migrasi PostgreSQL bersih dan schema smoke, learning evidence/teacher mastery backtest, Better Auth student/adult login smoke, dependency audits, unit tests, synthetic HTML Player generation/backtest, dan production build.
- Ini merupakan bukti CI untuk SHA branch tersebut; bukan bukti browser E2E atau kelulusan P0–P4 secara keseluruhan.
- Combined status pada SHA tersebut menunjukkan check Vercel **failure** dengan target yang menyebut `build-rate-limit`. Karena itu deployment preview/production baru tidak dapat dianggap terverifikasi dari status ini. Tidak ada tindakan deploy ulang atau perubahan Production dilakukan.
- Audit ulang source pada `api-handlers/progress.ts` dan `api-handlers/teacher/mastery.ts` menegaskan gap P3 masih nyata: endpoint progress saat ini menghasilkan agregat evidence/score/review; belum ada enam dimensi terpisah dengan provenance dan delayed retention. Endpoint mastery guru masih memutuskan satu competency dengan dua keputusan (`teacher_confirmed` / `developing`), belum workflow mastery multidimensi dan laporan longitudinal guru/orang tua.
- Maka status gate yang dapat dipertanggungjawabkan tetap: P0 **PARTIAL**, P1 **PARTIAL**, P2 **PARTIAL**, P3 **NOT_ACCEPTED**, P4 **NOT_RUN**. CI #451 PASS tidak mengubah status acceptance tersebut.
- Browser E2E pasca-perbaikan tetap belum dijalankan; tidak ada bukti P1/P4 pada browser aktual.
- Lingkungan Neon disposable `cadas-p0-p4-disposable` dan akun/data uji tidak dihapus karena seluruh gate belum PASS dan environment tersebut masih diperlukan untuk penyelesaian serta reproduksi tes. Dokumen sementara ini juga wajib dipertahankan.

**Keputusan akhir sesi: NO-GO untuk rilis/produksi massal.** Jangan merge PR #2, jangan deploy, jangan menjalankan P5, dan jangan menghapus dokumen atau environment uji. Tidak ada perubahan database maupun deployment Production.


### Audit menyeluruh dan eksekusi lanjutan — 7 Desember 2026

**Branch:** `work/p0-p4-nonprod`  
**Commit RLS awal:** `9572b93a9426c01d150e0918abb96e304bf46545`  
**Commit perbaikan CI terbaru:** `3a9e3ef18e50cad23fe8c2be892ab08aa1ccdd31`  
**PR:** #2 tetap DRAFT; base `main` tidak diubah.

#### P0 — bukti baru dan gap yang terkonfirmasi
- Migration `0010_row_level_security.sql` tersedia di branch. Pada Neon disposable `cadas-p0-p4-disposable`, branch `main` / `br-blue-mouse-bi9nvrlb`, database `neondb`, pemeriksaan read-only mengonfirmasi 31 tabel CADAS, 31 ENABLE RLS, dan 31 FORCE RLS.
- Role yang terdaftar: `cadas_app_runtime` (login/password), `cadas_test` (owner/migration), dan `cadas_runtime_test` (NOLOGIN). Identitas koneksi pemeriksaan database adalah `cadas_test`. Bukti ini bukan bukti bahwa request aplikasi sudah menggunakan runtime role.
- `src/lib/app-db.ts` menyediakan `withActor()`, tetapi belum digunakan oleh handler yang diperiksa.
- `src/lib/auth.ts` masih mengekspor privileged `pool` dari `database.ts` dan menggunakannya untuk Better Auth. `src/lib/server-auth.ts` memverifikasi session, tetapi kemudian juga membaca `cadas.app_users` melalui privileged `pool`.
- Audit seluruh 29 file `api-handlers/**/*.ts`: hanya `api-handlers/auth/[...all].ts` tidak melakukan query aplikasi; `api-handlers/health.ts` hanya health probe; `api-handlers/packages/upload.ts` menggunakan Blob tanpa query DB. Handler database lainnya masih menggunakan `pool.query()` atau `pool.connect()` dari `auth.js`/privileged pool. `api-handlers/learning/submissions.ts` juga masih memakai privileged pool; perubahan sebelumnya hanya memperbaiki binding rubric, bukan memindahkan koneksi ke `withActor()`.
- Maka migration dan smoke test RLS adalah fondasi, **bukan P0 aplikasi yang selesai**. Belum ada pembuktian semua route request berjalan dengan actor-scoped restricted runtime role.

#### CI — kegagalan aktual dan perbaikan
- CI pada head `9572b93a9426c01d150e0918abb96e304bf46545` gagal pada typecheck: tipe UUID hasil `randomUUID()` terlalu sempit untuk fixture `ids.level` yang dapat diisi dari hasil query database.
- Perbaikan tipe fixture dibuat pada commit `cb9dea06daff3a21761cf47dc2beb48ce62b55b8`.
- CI berikutnya lulus typecheck, migrasi PostgreSQL bersih, DB smoke (31 CADAS tables, 5 auth tables), dan learning smoke, tetapi gagal di RLS smoke pada setup fixture: parameter SQL yang sama dipakai sebagai UUID dan text (`SQLSTATE 42P08`).
- Perbaikan fixture berikutnya dibuat pada commit `3a9e3ef18e50cad23fe8c2be892ab08aa1ccdd31` dengan cast eksplisit UUID/text. CI untuk commit ini sedang berjalan pada saat pencatatan; belum boleh dinyatakan PASS sampai run selesai.
- Kegagalan Vercel sebelumnya adalah limit deployment harian, bukan bukti build aplikasi gagal. Tidak dilakukan deployment ulang.

#### Analisis keamanan migration — masih perlu regression test
- Actor context memakai custom PostgreSQL GUC (`cadas.user_id`, `cadas.user_role`). Nilai ini hanya aman bila hanya di-set server setelah session terverifikasi dan seluruh SQL memakai parameter binding; jangan pernah memberi client jalur query SQL bebas. Audit SQL injection dan raw query menjadi bagian wajib.
- `getCadasActor()` masih melakukan lookup `cadas.app_users` melalui privileged pool. Perlu desain resolver identitas yang sempit/terkontrol agar privileged pool Better Auth tidak menjadi jalur umum akses data aplikasi.
- Migration memberi SELECT ke seluruh tabel lalu mengandalkan RLS. Kebijakan catalog seperti subjects/programs/academic_levels/competencies/package_competencies/learning_packages mengizinkan pembacaan oleh setiap actor yang memiliki actor ID; pastikan ini memang data katalog publik internal dan tidak memuat draft/private content.
- Policy insert student profile dan app_users harus diuji terhadap seluruh provisioning path agar teacher tidak dapat membuat identitas/relasi di luar kelas yang dia ajar. Policy UPDATE perlu diuji terhadap perubahan kolom sensitif dan row ownership.
- Smoke test saat ini mencakup skenario inti student/teacher/guardian dan privilege denial, tetapi belum membuktikan semua policy per tabel dan seluruh 29 handler.

#### Status gate setelah audit ini
- P0: **PARTIAL / NOT ACCEPTED** — schema RLS tersedia, tetapi handler dan actor lookup masih menggunakan privileged pool; CI RLS smoke terakhir masih menunggu hasil setelah perbaikan fixture.
- P1: **PARTIAL** — browser journey, offline/restart, package binding, CSP/sandbox, video fallback dan responsive acceptance belum dibuktikan pada browser.
- P2: **PARTIAL** — deterministic evaluator ada; benchmark lengkap, valid alternative methods, boundary/concurrency, rubric privacy dan teacher review lifecycle belum diterima.
- P3: **NOT_ACCEPTED** — enam dimensi terpisah, longitudinal evidence, delayed retention, teacher briefing dan parent report belum diimplementasikan/diuji.
- P4: **NOT_RUN** — multi-role end-to-end browser journey belum dibuktikan.

**Release decision: NO-GO.** Jangan terapkan migration ke `cadas-p0-p4-nonprod` sebelum RLS smoke PASS di disposable. Jangan ubah `cadas-matematika`, `main`, atau Production. P5 tetap HOLD. HTML CADAS lama tetap dilarang digunakan atau dijadikan referensi.


#### Hasil CI setelah perbaikan fixture — 7 Desember 2026
- GitHub Actions **CADAS CI run #47747289248** pada SHA `3a9e3ef18e50cad23fe8c2be892ab08aa1ccdd31`: **SUCCESS**. Typecheck, Better Auth schema generation, clean PostgreSQL migration/DB smoke, learning smoke, real restricted-role RLS smoke, Better Auth auth smoke, dependency audits, unit tests, synthetic HTML generation/backtest, dan production build semuanya PASS.
- Ini membuktikan migration RLS dan skenario smoke yang ada dapat berjalan di CI PostgreSQL bersih. Ini **belum** membuktikan seluruh API handler memakai restricted role atau seluruh policy per tabel sudah benar.
- Commit dokumentasi audit setelahnya tidak mengubah source aplikasi; hasil CI #47747289248 tetap hanya mengikat SHA `3a9e3ef18e50cad23fe8c2be892ab08aa1ccdd31`.

#### Temuan tambahan dari pencocokan policy dengan alur submission
- `p0_select_assessment_rubrics` membatasi SELECT rubric untuk role teacher/academic/admin/super_admin.
- Submission endpoint berjalan dengan actor role student tetapi saat ini membaca `assessment_rubrics` secara langsung untuk melakukan evaluasi. Setelah endpoint dipindahkan ke `withActor(student)`, query rubric itu akan ditolak oleh RLS — ini perilaku yang benar untuk mencegah kebocoran kunci jawaban, tetapi evaluator server memerlukan jalur evaluasi privat yang terpisah.
- Jangan melonggarkan policy agar student dapat membaca rubric. Rancang jalur evaluator server-side yang sempit: misalnya fungsi database terkontrol yang menerima submission dan menghasilkan keputusan tanpa mengembalikan rubric, atau evaluator role/connection terpisah dengan hak minimum. Tambahkan integration test bahwa student tidak dapat membaca rubric, tetapi endpoint evaluasi tetap dapat menilai tanpa mengekspos rubric ke response/log.
- Karena itu, migrasi submission handler ke `withActor()` tidak boleh dilakukan dengan sekadar mengganti pool; desain akses evaluator harus diselesaikan terlebih dahulu.

**Status P0 tetap PARTIAL / NOT ACCEPTED** walaupun CI #47747289248 PASS. Seluruh handler database masih perlu dipindahkan, actor lookup privileged perlu disempitkan, dan private rubric evaluator path perlu dibangun serta diuji. P1–P4 tetap sesuai status di atas; release tetap NO-GO.


#### Refactor awal request handler ke actor-scoped RLS — 7 Desember 2026
- Tiga endpoint sudah dipindahkan dari privileged `pool` ke `withActor(actor, client => ...)`:
  - `api-handlers/guardians/students.ts` — daftar anak guardian dan daftar relasi admin.
  - `api-handlers/catalog.ts` — pembacaan subjects, programs, dan academic levels; query migration ledger privileged dihapus dari request path.
  - `api-handlers/guardians/link.ts` — validasi relasi, insert guardian-student, dan audit log dalam actor-scoped transaction.
- Perubahan dilakukan bertahap pada branch kerja yang sama. Ini adalah refactor awal, bukan penyelesaian audit seluruh route.
- `getCadasActor()` masih memakai privileged pool untuk lookup `cadas.app_users` setelah Better Auth session diverifikasi. Koneksi privileged perlu dipersempit agar tidak diekspor sebagai pool umum kepada handler.
- Endpoint database lain masih harus diaudit/refactor. Learning submission belum dipindahkan karena private rubric tidak boleh dibaca langsung oleh actor student; evaluator server memerlukan jalur akses privat yang tidak mengekspos rubric.
- CI untuk perubahan route terbaru sedang berjalan pada saat catatan ini dibuat; jangan menganggap route refactor PASS sebelum workflow selesai dan test RLS endpoint terkait tersedia.

**Status P0: PARTIAL / NOT ACCEPTED.** Tiga endpoint sudah menggunakan helper actor-scoped; mayoritas route lain belum. P1–P4 tidak berubah. NO-GO tetap berlaku.



### Audit tambahan dan bukti terbaru — 7 Desember 2026 (sesi lanjutan)

**Branch:** `work/p0-p4-nonprod`  
**Head sebelum update tes:** `bac279117f70901fff792bedf5b84e621ac5d9dd`  
**Head setelah update tes:** menunggu CI untuk commit baru.

#### Bukti source dan CI yang diverifikasi
- PR #2 tetap Draft dan belum di-merge ke `main`.
- Commit `bac2791` sebelumnya memiliki GitHub Actions run #534 dengan 18 langkah sukses: typecheck, Better Auth schema generation, clean PostgreSQL migration dan DB smoke, learning smoke, real restricted-role RLS smoke, Better Auth student/adult login smoke, dependency audits, unit tests, HTML player generator smoke, dan production build.
- Run #534 **bukan** browser E2E. Repository belum memiliki Playwright, browser E2E, atau acceptance suite yang dapat menjalankan journey authenticated dari UI.
- Local validation pada checkout `bac2791`: `npm ci` berhasil dan audit melaporkan 0 vulnerability; TypeScript typecheck PASS; 44/44 unit tests PASS; production build PASS.
- Preview deployment yang sempat READY menunjuk commit lebih lama (`f214685`), bukan head `bac2791`; status READY itu tidak dapat digunakan sebagai bukti untuk head PR terbaru.

#### P3 — implementasi yang ada dan batas kesimpulannya
- `src/lib/learning-intelligence.ts` kini mengembalikan enam dimensi per kompetensi. Ini pondasi, bukan enam mastery metrics yang seluruhnya tervalidasi.
- Concept understanding saat ini merupakan weighted score/accuracy dari jawaban yang sudah dinilai; kode sendiri menyatakan ini indikator hasil, bukan diagnosis konsep menyeluruh.
- Standard method dan fast method menghitung event pemakaian metode, bukan bukti keberhasilan atau mastery metode.
- Independent solving tidak menyimpulkan siswa mandiri ketika tidak ada event bantuan; status tetap insufficient evidence. Namun telemetry positif tentang proses mandiri belum tersedia.
- Exam fluency hanya rata-rata `elapsedMs` dari event `test.submitted`, belum memadukan akurasi, tingkat kesulitan, completion validity, dan benchmark pembanding.
- Retention mengharuskan dua jawaban benar pada sesi berbeda dan jarak sekurang-kurangnya tujuh hari. Unit test memeriksa interval tersebut, tetapi belum ada longitudinal backtest nyata dengan data sesi tertunda.
- Endpoint `/api/learning/intelligence` sudah membatasi kumpulan student menurut role (self / linked children / class students / academic-admin). UI saat ini tetap menampilkan satu panel agregat yang sama; Teacher Intelligence Briefing dan Parent Learning Report yang berbeda belum selesai.

#### P1/P2/P4 dan environment
- Synthetic HTML player smoke bukan browser player acceptance; iframe, CSP, postMessage, video fallback, offline/reconnect, browser restart, responsive layout dan paket-version isolation belum dibuktikan pada browser di commit head saat ini.
- Assessment unit/DB smoke memiliki skenario tipe jawaban dan teacher review, tetapi belum menggantikan end-to-end API/browser benchmark, concurrency stress, dan full lifecycle audit yang diwajibkan P2.
- Script `scripts/ci-learning-smoke.ts` memakai transaksi lalu ROLLBACK; skenario itu tidak menyiapkan persisted seed untuk UI browser.
- Database Neon disposable `cadas-p0-p4-disposable` telah diverifikasi pada branch `br-blue-mouse-bi9nvrlb`: 31 tabel CADAS, 5 tabel Better Auth; role runtime dan evaluator tersedia. Ledger read-only saat audit ini berhenti pada migrasi 0011, sehingga migrasi 0012 belum terbukti pada database tersebut.
- Helper `prepare_database_migration` gagal mem-parse migrasi 0012 karena pemisahan SQL pada setiap semicolon termasuk blok PL/pgSQL; tidak ada perubahan parent branch yang diterapkan oleh percobaan tersebut.
- Environment Preview branch `work/p0-p4-nonprod` memiliki nama secret `DATABASE_URL`, `CADAS_RUNTIME_DATABASE_URL`, `BETTER_AUTH_SECRET`, `CADAS_PROVISIONING_SECRET`, tetapi pembacaan environment yang didecrypt mengembalikan nilai kosong. Upsert dilakukan namun nilai tetap tidak dapat diverifikasi. Deployment browser dengan konfigurasi ini tidak diluncurkan.
- Tidak ada perubahan ke database CADAS Production, kredensial Production, atau deployment Production dalam sesi ini.

#### Status gate terverifikasi setelah audit
- P0: **PARTIAL** — source hardening/RLS dan CI smoke bagus; disposable ledger 0012 serta browser/runtime Preview belum terverifikasi.
- P1: **PARTIAL / browser acceptance NOT_RUN**.
- P2: **PARTIAL / comprehensive benchmark NOT_RUN**.
- P3: **PARTIAL / six output dimensions exist, four dimensions still have evidence/validation limitations; separate role-specific reports and longitudinal validation NOT_RUN**.
- P4: **NOT_RUN** — authenticated admin → student → teacher → guardian browser journey and DB/UI reconciliation not performed.

**Release decision: NO-GO.** Jangan merge PR #2, jangan ubah `main`, jangan hubungkan Preview ke database Production, jangan jalankan P5, dan jangan hapus dokumen sementara atau database disposable selama gate masih belum PASS.



### Pembaruan status setelah regresi Learning Intelligence — 7 Desember 2026

- Pada head `c2f351f`, GitHub Actions run #541 (**SUCCESS**) meluluskan seluruh 18 langkah CI: typecheck, clean migrations/DB smoke, learning flow, restricted-role RLS, Better Auth auth smoke, dependency audit, unit tests, synthetic player smoke, dan production build.
- Regresi tambahan yang dibuat sesudahnya memvalidasi perilaku fail-closed dan menambah test boundaries untuk invalid over-score, malformed retention timestamp, same-session repeat, dan non-finite timing. Perbaikan sumber membatasi akurasi yang ditampilkan sampai 100%, mengabaikan evidence dengan score di luar rentang/invalid timestamp, serta hanya memakai event metode/waktu sebagai metadata evidence dan tidak menampilkannya sebagai mastery terverifikasi.
- Working-copy pada head terbaru `c6ff94b`: **48/48 unit tests PASS, typecheck PASS, production build PASS**. Ini validasi lokal pada checkout yang disinkronkan ke branch; CI run untuk head ini belum dikonfirmasi selesai.
- Indikator metode standar/cepat dan kelancaran tes masih belum punya rubrik keberhasilan yang tervalidasi; statusnya sengaja tetap `insufficient_evidence`. Retention baru memiliki unit-test aturan 7 hari dan valid timestamp, belum longitudinal backtest pada sesi yang benar-benar tertunda. Oleh sebab itu P3 masih PARTIAL, bukan PASS.
- P4 tetap NOT_RUN: deployment Preview belum dapat dikonfirmasi memakai credential disposable yang benar dan repository belum memiliki browser E2E Playwright. Jangan menafsirkan CI smoke atau unit tests sebagai full browser journey.

**Status gate pada pembaruan ini:** P0 PARTIAL; P1 PARTIAL; P2 PARTIAL; P3 PARTIAL; P4 NOT_RUN. **Release tetap NO-GO.**



### Koreksi status akhir sementara — source head dan Preview — 7 Desember 2026

- CI #541 PASS pada commit `c2f351f`; seluruh 18 langkah hijau. Ini tidak mencakup source perubahan P3 sesudah commit tersebut.
- Local regression pada commit `c6ff94b`: 48/48 tests PASS, TypeScript typecheck PASS, production build PASS. Commit dokumentasi berikutnya `ec1f314` memperbarui status gate saja.
- Deployment Preview READY yang terakhir dapat diverifikasi menunjuk commit `c41ac83` (bukan source head saat ini). Empat env vars sensitif yang diperlukan agar Preview mengakses disposable Neon branch diperiksa ulang dan masing-masing bernilai kosong. Oleh karena itu Preview tidak dapat digunakan untuk browser acceptance dan tidak ada klaim P4.
- Environment disposable Neon `cadas-p0-p4-disposable` branch `br-blue-mouse-bi9nvrlb` tetap tidak diubah oleh migrasi 0012 dalam sesi ini. Ledger terakhir yang dibaca berhenti pada 0011. Helper preflight gagal memecah SQL PL/pgSQL, dan session runner menolak koneksi berpassword melalui env injection. Tidak ada SQL 0012 yang diterapkan ke disposable atau production.
- Perubahan P3 setelah CI #541 (clamp hasil persentase, invalid evidence filtering, metode/timing remains insufficient, test assertions) telah lulus pada working copy, tetapi belum memiliki CI PASS pada commit baru yang sama. Status ini perlu dijaga: CI #541 bukan bukti untuk commit terbaru.

**Release decision tetap NO-GO.** P0 PARTIAL, P1 PARTIAL, P2 PARTIAL, P3 PARTIAL, P4 NOT_RUN. Jangan merge atau deploy ke Production.


### Addendum final audit source + CI pada head PR — 7 Desember 2026

**Head yang diverifikasi:** `75df8ea279bef56283797e3a40a659e3b25f1705`  
**PR:** #2, tetap Draft, base `main`.  
**CI:** run #545 — SUCCESS, seluruh 18 langkah selesai pada SHA yang sama.

#### P0 — route audit terkini
- Audit source terhadap seluruh handler database yang menjadi bagian alur aplikasi menunjukkan query operasional CADAS melalui `withActor()`, bukan privileged `pool.query()` / `pool.connect()`.
- `app-db.ts` membuat transaksi dengan `CADAS_RUNTIME_DATABASE_URL`, mengatur actor context transaction-local, commit/rollback, lalu melepaskan koneksi.
- `server-auth.ts` memverifikasi Better Auth session dan meminta identitas minimal melalui `resolve_auth_actor()`; resolver menggunakan runtime database pool, bukan pool owner umum.
- Student submission memakai `evaluate_and_record_submission()` agar student tidak memperoleh akses baca ke rubric/jawaban benar.
- Ini menutup gap source-route yang sempat tertulis dalam catatan historis lebih lama. Namun, runtime browser Preview belum dapat diuji pada deployment head dan migrasi 0012 belum terverifikasi pada database disposable. Karena itu P0 **PARTIAL / NOT ACCEPTED**, bukan PASS penuh.

#### P2/P3 — regression evidence
- Run #545 meluluskan backtest learning evidence/teacher mastery, restricted-role RLS, Better Auth login smoke, unit test, synthetic HTML generator smoke dan production build.
- Perubahan Learning Intelligence pada branch menolak skor di luar rentang dan timestamp invalid, membatasi hasil persentase, serta menjaga dimensi metode dan kelancaran tes sebagai `insufficient_evidence` sampai definisi mastery yang terukur tersedia.
- Local working-copy pada source head P3 sebelum addendum dokumen: 48/48 unit tests, TypeScript typecheck, dan production build PASS. CI run #545 kemudian PASS pada branch head yang memasukkan source tersebut.
- Metode/retensi/kelancaran belum memiliki longitudinal backtest dengan data belajar tertunda yang cukup; teacher briefing dan parent report masih belum dipisah menjadi laporan spesifik per peran. P3 tetap **PARTIAL**.

#### P1/P4 — browser acceptance
- CI saat ini masih memakai synthetic HTML player smoke; repository belum memiliki Playwright/browser E2E suite.
- Preview READY terakhir mengarah ke commit lama `c41ac83`, bukan `75df8ea`. Empat environment secret Preview (`DATABASE_URL`, `CADAS_RUNTIME_DATABASE_URL`, `BETTER_AUTH_SECRET`, `CADAS_PROVISIONING_SECRET`) diperiksa ulang dan tidak terbukti memiliki nilai terisi. Deployment tersebut tidak dijadikan bukti acceptance.
- Neon disposable masih memiliki 31 tabel CADAS dan 5 tabel Better Auth; ledger yang dibaca berhenti di 0011. Migrasi 0012 belum diterapkan ke database disposable karena preflight tidak mempertahankan blok PL/pgSQL secara utuh dan session runner tidak menerima kredensial DB melalui env injection.
- Tidak ada browser test yang membuktikan alur login admin → kelola kelas/paket → siswa belajar/submit/resume → guru review/koreksi → wali melihat laporan → rekonsiliasi hasil UI dan audit trail.

#### Status gate final berdasarkan bukti tersedia
| Gate | Status | Bukti / pekerjaan yang tersisa |
|---|---|---|
| P0 | **PARTIAL** | Source route hardening dan CI RLS lulus; migrasi 0012 pada disposable serta runtime Preview belum diverifikasi. |
| P1 | **PARTIAL** | API/auth dan synthetic player smoke lulus; browser Player, offline/resume, CSP/iframe, video fallback dan responsive acceptance belum dijalankan. |
| P2 | **PARTIAL** | Evaluator, RLS, learning smoke dan teacher review lifecycle tests lulus; benchmark concurrency/idempotency/end-to-end komprehensif dan acceptance rubric masih perlu dilengkapi. |
| P3 | **PARTIAL** | Enam slot dimensi ada dan evidence fail-closed; validasi mastery metode/independensi/kelancaran, longitudinal retention, teacher briefing dan guardian report belum diterima. |
| P4 | **NOT RUN** | Browser multi-role journey serta UI ↔ DB reconciliation belum dijalankan. |

**Release decision tetap NO-GO.** CI #545 bukan P4 PASS. Jangan merge PR #2, jangan mengubah `main`, jangan menghubungkan Preview ke Production, jangan menjalankan P5, dan jangan menghapus database/dokumen disposable sebelum seluruh acceptance lulus.



### Verifikasi mandiri lanjutan — disposable DB dan Preview — 7 Desember 2026

**Branch kerja:** `work/p0-p4-nonprod`  
**PR:** #2 (Draft, belum merge)  
**Head yang diuji:** `902380ab1bc32bf32ebb91795a061f9600c63f2f`

#### P0 — migrasi 0012 pada project disposable yang benar
- Project Neon disposable terpisah ditemukan kembali: `cadas-p0-p4-disposable` (project ID `long-wave-91783789`), branch `main` (`br-blue-mouse-bi9nvrlb`). Ini bukan branch Production dan bukan salinan Preview dari project Production.
- Migration `0012_actor_resolution_and_provisioning_rls.sql` diterapkan dari source branch ini ke disposable branch melalui satu transaksi migrasi. Seluruh 45 statement selesai tanpa error.
- Ledger disposable sekarang mencatat 0001 dan 0003–0012 (Better Auth 0002 tetap berada pada `auth.schema_migrations`).
- Verifikasi pascamigrasi: 31/31 tabel schema `cadas` memiliki ENABLE + FORCE RLS.
- `cadas_app_runtime`: LOGIN, bukan superuser, bukan CREATEDB/CREATEROLE, bukan BYPASSRLS; tidak memiliki USAGE pada schema `auth`, tidak memiliki DELETE pada `cadas.app_users`, tidak dapat INSERT ke `cadas.assessment_results`, dan dapat EXECUTE `cadas.resolve_auth_actor(text)`.
- `cadas_assessment_executor`: NOLOGIN, bukan superuser, bukan BYPASSRLS, NOINHERIT.
- Login langsung memakai role runtime berhasil dan mengembalikan current_user `cadas_app_runtime` dengan rolsuper=false dan rolbypassrls=false.
- Hasil ini menutup gap verifikasi migrasi 0012 pada disposable yang sebelumnya tercatat belum selesai.

#### Preview deployment
- Empat environment variable sensitif Preview untuk branch `work/p0-p4-nonprod` di-upsert dengan koneksi yang hanya menunjuk project Neon disposable: `DATABASE_URL`, `CADAS_RUNTIME_DATABASE_URL`, `BETTER_AUTH_SECRET`, dan `CADAS_PROVISIONING_SECRET`. Nilai secret tidak dicatat di dokumen.
- Deployment baru dibuat pada SHA yang sama, `902380ab1bc32bf32ebb91795a061f9600c63f2f`, dan berstatus READY:
  - URL: https://cadas-cara-cerdas-1ioc9yqze-appmi.vercel.app
  - Alias branch: https://cadas-cara-cerdas-git-work-p0-p4-nonprod-appmi.vercel.app
- Batas bukti: Vercel API menyembunyikan nilai environment bertipe sensitive (decrypted=false), sehingga konfigurasi berhasil di-upsert tetapi nilai rahasia tidak dapat dibaca ulang untuk pembuktian independen. READY membuktikan build/deploy, bukan bahwa runtime berhasil login ke DB atau alur browser berfungsi. Belum ada klaim browser acceptance.

#### CI terbaru
- GitHub Actions run #546 pada SHA `902380ab1bc32bf32ebb91795a061f9600c63f2f`: **SUCCESS**, 18/18 langkah, termasuk typecheck, migrasi pada clean PostgreSQL, learning smoke, real restricted-role RLS smoke, Better Auth auth smoke, security audit, unit tests, synthetic HTML player backtest, dan production build.
- Run ini bukan Playwright/browser E2E dan tidak mengubah status P1/P4.

#### Status gate setelah verifikasi tambahan
| Gate | Status | Catatan |
|---|---|---|
| P0 | **DB/RLS PASS; runtime Preview PARTIAL** | Migration 0012 dan role boundaries telah diverifikasi pada disposable; koneksi aplikasi Preview belum dibuktikan melalui request authenticated. |
| P1 | **PARTIAL** | CI auth dan synthetic player lulus; browser login, resume/offline, CSP/iframe, video fallback, dan responsive acceptance belum dijalankan. |
| P2 | **PARTIAL** | CI evaluator/RLS/learning smoke lulus; benchmark concurrency/idempotency dan full correction/re-evaluation lifecycle belum seluruhnya dibuktikan end-to-end. |
| P3 | **PARTIAL** | Evidence fail-closed dan enam dimensi tersedia; validasi mastery metode/independensi/kelancaran, longitudinal retention, teacher briefing, serta guardian-specific report belum diterima. |
| P4 | **NOT RUN** | Browser journey admin → teacher → student → guardian dan rekonsiliasi UI/API/database/audit trail belum dijalankan. |

**Release decision: NO-GO.** PR #2 tetap Draft. Tidak ada perubahan ke `main`, merge, atau deployment Production. Database Production tidak disentuh dalam verifikasi lanjutan ini.


---

### Audit maraton dan hardening lanjutan — 7 Desember 2026

**Branch:** `work/p0-p4-nonprod`  
**PR:** #2 — Draft, belum merge  
**Source SHA yang lulus CI:** `e77e2a9654843a38d27f47c729710942ff6d1788`  
**CI run:** #478454 — **SUCCESS, 22/22 steps**

#### P0 — kepemilikan SECURITY DEFINER dan batas role

Audit katalog PostgreSQL menemukan bahwa enam helper `SECURITY DEFINER` sebelumnya dimiliki role database `cadas_test`, yang memiliki `CREATEDB`, `CREATEROLE`, dan `BYPASSRLS`. Ini merupakan blocker P0 meskipun role runtime sendiri tidak memiliki hak tersebut.

Perbaikan melalui migrasi 0013–0016:
- Membuat role `cadas_rls_guard` sebagai `NOLOGIN`, `NOSUPERUSER`, `NOBYPASSRLS`, `NOCREATEDB`, `NOCREATEROLE`, dan `NOINHERIT`.
- Memindahkan enam helper `resolve_auth_actor`, `can_assign_student_to_class`, `can_manage_student_competency`, `is_valid_canonical_response`, `can_access_student`, dan `can_access_class` ke role tersebut.
- Mengaktifkan `row_security=on` untuk seluruh helper; role guard hanya memperoleh SELECT pada tabel yang diperlukan oleh helper dan tidak memperoleh hak INSERT/UPDATE/DELETE atau CREATE.
- Mencabut EXECUTE dari PUBLIC. `cadas_app_runtime` mendapat EXECUTE hanya untuk helper yang diperlukan. `cadas_assessment_executor` hanya mendapat dua helper visibility yang diperlukan saat evaluator membaca data di bawah actor context siswa.
- Menambahkan uji yang membuktikan runtime tidak dapat `SET ROLE cadas_rls_guard` (ditolak SQLSTATE 42501).

Verifikasi langsung pada Neon disposable `long-wave-91783789`, branch `br-blue-mouse-bi9nvrlb`:
- 31/31 tabel `cadas` memiliki ENABLE + FORCE RLS.
- Ledger memuat migrasi 0012–0016.
- Keenam helper dimiliki `cadas_rls_guard`, memakai `row_security=on`, tidak dapat dieksekusi PUBLIC, dan dapat dieksekusi runtime.
- Evaluator tetap dimiliki `cadas_assessment_executor`, role NOLOGIN/NOBYPASSRLS.
- `cadas_rls_guard` tidak memiliki login, superuser, bypass RLS, create role/database, schema CREATE, atau hak tulis pada tabel yang diberi SELECT.
- `cadas_app_runtime` tidak memiliki USAGE schema `auth`, DELETE pada `app_users`, INSERT pada `assessment_results`, atau CREATE pada schema `cadas`.
- Pemanggilan helper melalui runtime berhasil; pemanggilan `SET ROLE cadas_rls_guard` ditolak.

#### P1 — player dan persistensi offline

- Browser smoke lokal membuka dashboard siswa dan HTML iframe player dengan API stub terisolasi. Checkpoint dan jawaban tersimpan di localStorage saat endpoint mengembalikan 503; saat koneksi pulih, outbox mengirim ulang checkpoint/submission, menghapus antrean yang berhasil, dan mengirim event penyelesaian. Tidak ada JavaScript page error.
- Pengujian ini memverifikasi jembatan iframe/outbox di browser, **bukan** autentikasi dan database end-to-end pada Preview.
- Preview yang tersedia merespons `/api/health` dengan HTTP 200 dan `database=connected`; `/api/auth/get-session` untuk pengunjung anonim mengembalikan HTTP 200 dengan `null`.
- Deployment Preview yang dapat diakses masih dibuat pada SHA lama `902380ab1bc32bf32ebb91795a061f9600c63f2f`, bukan source SHA terbaru. Deployment terbaru belum berhasil dibuat karena pembatasan kuota API deployment Vercel. Oleh sebab itu, belum ada klaim browser acceptance pada source head terbaru.
- Browser login aktual, resume setelah reload/offline, CSP/iframe production, fallback video, serta acceptance lintas ukuran layar belum lengkap.

#### P2 — evaluator, idempotency, dan data smoke

- Learning smoke dibuat repeatable pada database disposable yang berisi data uji: fixture memakai academic level yang tersedia dan pemeriksaan dashboard dibatasi pada fixture tes, bukan total global tabel.
- Perbandingan payload submission idempotent sekarang menggunakan serialisasi JSON deterministik, sehingga urutan key objek tidak menghasilkan konflik palsu. Unit test mengunci perilaku tersebut.
- CI terbaru meluluskan migration clean PostgreSQL, learning/teacher mastery smoke, RLS lintas role, Better Auth login smoke, unit tests, synthetic HTML player backtest, audit dependensi, typecheck, dan production build.
- Uji paralel multi-connection untuk race condition submission dan keseluruhan lifecycle koreksi/re-evaluasi melalui UI/API masih perlu ditambahkan sebelum P2 dapat dinyatakan PASS penuh.

#### P3 — Learning Intelligence

- Penggunaan metode standar/cepat kini menampilkan jumlah event yang benar-benar tercatat; waktu tes menampilkan rata-rata elapsedMs yang tervalidasi.
- Interpretasi secara eksplisit menyatakan bahwa jumlah event bukan bukti penguasaan metode dan waktu tes belum dapat dinilai cepat/lambat tanpa benchmark.
- Kemandirian tetap fail-closed: tidak adanya event bantuan tidak dianggap bukti bahwa siswa mengerjakan secara mandiri. Retensi hanya dihitung dari jawaban benar lintas sesi dengan jarak minimal tujuh hari.
- Validasi longitudinal yang memadai, definisi mastery metode, indikator kemandirian yang eksplisit dari materi, teacher briefing, dan laporan guardian yang benar-benar berbeda dari laporan guru belum selesai. P3 tetap PARTIAL.

#### P4 — integrasi multi-peran

Belum ada bukti browser end-to-end yang merekonsiliasi satu perjalanan Admin → Teacher → Student → evaluator → koreksi guru → Guardian dengan UI, API, database, dan audit trail pada satu dataset yang sama. RLS/auth/learning smoke terpisah bukan pengganti acceptance P4. P4 tetap NOT RUN.

#### Keputusan gate setelah audit maraton ini

| Gate | Status | Dasar |
|---|---|---|
| P0 | **PASS pada disposable + CI** | Migrasi 0012–0016, 31/31 FORCE RLS, enam helper dengan owner terbatas, ACL PUBLIC dicabut, runtime/evaluator boundary lulus. Production tidak disentuh. |
| P1 | **PARTIAL** | Browser iframe/outbox smoke lokal dan Preview runtime health lulus; authenticated browser acceptance pada source head terbaru belum dilakukan. |
| P2 | **PARTIAL** | Evaluator, teacher mastery, RLS, learning smoke, dan canonicalization idempotency lulus; concurrency dan lifecycle UI/API penuh belum selesai. |
| P3 | **PARTIAL** | Akurasi, event metode, waktu tes, dan retensi memiliki bukti; kemandirian/mastery metode dan laporan per peran belum tervalidasi penuh. |
| P4 | **NOT RUN** | Belum ada perjalanan multi-peran browser dan rekonsiliasi UI/API/database/audit trail. |

**Release decision: NO-GO.** PR #2 tetap Draft dan belum merge. Tidak ada perubahan pada `main`, tidak ada deployment Production, dan database Production tidak disentuh. Migrasi 0013–0016 baru diterapkan serta diverifikasi pada database disposable; penerapannya ke Production memerlukan proses release tersendiri setelah persetujuan yang sesuai.


### Koreksi status Preview setelah audit terakhir — 7 Desember 2026, 14:46 UTC

Setelah addendum maraton di atas, Vercel Git integration menghasilkan satu deployment Preview tambahan yang READY:
- Deployment: `dpl_FLXmWLywJafEXiWxABdAYopnQ6k8`
- Source SHA: `cba58a7a2ea37a7fc9e726c2a65ae6f9fb40849c`
- URL: https://cadas-cara-cerdas-637m5nidz-appmi.vercel.app
- `GET /api/health`: HTTP 200, database connected melalui runtime DB probe.
- `GET /api/auth/get-session`: HTTP 200, `null` untuk pengunjung anonim.
- `GET /api/me` dan `GET /api/assignments`: HTTP 401 `unauthorized` untuk pengunjung anonim, sesuai perilaku yang diharapkan.

Deployment ini memperbarui bukti runtime Preview dibanding catatan sebelumnya yang hanya menyebut SHA 902380. Namun deployment tersebut masih bukan source head terbaru `e77e2a9654843a38d27f47c729710942ff6d1788` (dan bukan head dokumentasi saat ini). Karena itu ia membuktikan konektivitas runtime database dan respons autentikasi anonim, bukan penerimaan browser terautentikasi untuk perubahan terbaru. Status P1/P4 tetap seperti pada tabel gate di atas.


### Re-verifikasi source head dan Preview — 7 Desember 2026, 14:50 UTC

- Source head branch/PR #2: `79d2cbdf192bf0f713597b53f378bae775912b12`.
- CI run #478459 pada source head tersebut: **SUCCESS, 22/22 steps**, tanpa failed step. Mencakup typecheck, generate Better Auth schema, clean PostgreSQL migrations + DB smoke, learning evidence/teacher mastery, real restricted-role RLS, Better Auth student/adult auth smoke, dependency audits, unit tests, synthetic HTML player backtest, dan production build.
- Deployment Preview terbaru dibuat eksplisit dari source SHA yang sama: `dpl_E7KW3RfV9r4J1xv5NfbPe27GSD7R`, state **READY**. URL: https://cadas-cara-cerdas-dhp1zar4m-appmi.vercel.app
- Build Preview menjalankan `npm run build`, typecheck, dan Vite build berhasil; 197 modul ditransformasi.
- Dengan akses Preview resmi yang terlindungi Vercel, `GET /api/health` memberi HTTP 200 `{"status":"ok","database":"connected"}`; `GET /api/auth/get-session` memberi HTTP 200 dan `null` untuk pengunjung anonim; halaman utama memberi HTTP 200 dan memuat bundle JS/CSS source SHA tersebut.
- Percobaan curl langsung tanpa sesi Vercel menghasilkan redirect SSO (302); ini proteksi deployment, bukan kegagalan aplikasi. Pemeriksaan konten dilakukan melalui akses Preview yang terotorisasi.
- Tidak ada kredensial akun pengguna yang tersedia untuk melakukan login browser sebagai admin/guru/siswa/guardian. Karena itu authenticated browser acceptance dan perjalanan multi-peran tidak boleh ditandai PASS hanya berdasarkan health/auth smoke anonim.

Gate tetap: P0 PASS pada disposable + CI; P1 PARTIAL; P2 PARTIAL; P3 PARTIAL; P4 NOT RUN. Release tetap NO-GO, PR #2 Draft, tanpa merge, tanpa perubahan main, dan tanpa deployment Production. Migrasi 0013–0016 belum diterapkan ke Production.


---

### Temuan bug dan regresi lanjutan — 7 Desember 2026

**Source SHA teruji:** `6e7e46e2e90a52c688c1dd12922cb9fe16151dd7`  
**CI run:** #47849838963 — **SUCCESS, 22/22 steps**  
**Unit tests:** 52/52 PASS (termasuk 12 test Learning Intelligence)  
**Clean PostgreSQL:** 31 tabel CADAS, 5 tabel Auth, 17 migrasi CADAS, 1 migrasi Auth — PASS  
**Learning flow smoke:** PASS

#### Bug P3: telemetry tidak divalidasi sebelum menjadi evidence

Sebelumnya `learning-intelligence.ts` menghitung event metode tanpa memeriksa timestamp dan kelengkapan methodId/questionId; event tes dengan timestamp invalid dapat ikut dihitung; event bantuan untuk soal tanpa assessment valid dapat meningkatkan jumlah bantuan; dan jumlah soal terjawab berasal dari seluruh assessment, termasuk yang belum valid.

Perbaikan:
- Semua event harus memiliki session ID, timestamp valid, dan payload object.
- Event metode hanya dihitung jika questionId dan methodId tersedia.
- Event bantuan hanya dihitung untuk soal yang memiliki assessment valid.
- Durasi tes harus safe integer non-negatif dan event bertimestamp valid.
- Jumlah soal terjawab memakai assessment valid saja.

Regression tests mencakup timestamp invalid, method payload tidak lengkap, elapsedMs pecahan, bantuan untuk soal tak terjawab, dan bantuan dengan timestamp invalid. Seluruh 12 test Learning Intelligence lulus.

#### Bug P2: satu review per submission menghalangi tindak lanjut dan revisi

Sebelumnya unique constraint `(submission_id,teacher_user_id)` membuat guru hanya bisa merekam satu review. Endpoint antrean guru juga menghilangkan submission setelah review pertama, termasuk keputusan `needs_follow_up`. Ini membuat siklus koreksi dan peninjauan ulang tidak dapat berjalan dengan benar.

Perbaikan:
- Migrasi 0017 menghapus unique constraint tersebut dan menjadikan review sebagai histori append-only.
- Migrasi 0018 menambahkan `review_sequence` identity agar urutan review deterministik. `created_at` memakai `now()` yang sama untuk semua row dalam satu transaksi, sehingga tidak boleh menjadi satu-satunya urutan histori.
- Endpoint review, antrean guru, dan Learning Intelligence menggunakan `review_sequence DESC` untuk menentukan keputusan terakhir.
- Submission dengan keputusan terbaru `needs_follow_up` kembali ke antrean.
- Keputusan berikutnya tetap tercatat sebagai row baru tanpa menghapus review sebelumnya.

Backtest awal menemukan kegagalan baru: asumsi pengujian bahwa `created_at,id` mengurutkan review tidak benar karena timestamp transaksi sama dan UUID acak. Perbaikan 0018 mengatasi hal tersebut. Backtest berikutnya menguji urutan `needs_follow_up → corrected → confirmed` dan histori tiga keputusan. CI final membuktikan clean migration dan learning flow smoke lulus.

#### Hasil regresi setelah perbaikan

- CI #47849838963: 22/22 steps SUCCESS.
- Database migration smoke: 17 migrasi CADAS berhasil diterapkan dari database kosong.
- Learning flow smoke: PASS, termasuk event/answer idempotency, checkpoint, koreksi/review guru, mastery, guardian assignment/schedule, academic dashboard.
- Unit tests: 52/52 PASS.
- Production build: PASS.
- Database disposable Neon `long-wave-91783789`: migrasi 0017 dan 0018 diterapkan; 31/31 tabel CADAS tetap ENABLE + FORCE RLS; runtime dapat INSERT review tetapi tidak dapat DELETE review.

#### Status gate setelah revisi

| Area | Status | Batas bukti |
|---|---|---|
| P0 | **PASS pada disposable + CI** | Migrasi 0012–0018, RLS dan privilege boundaries lulus. Production belum disentuh. |
| P1 | **PARTIAL** | Health/auth anonymous dan synthetic player/outbox smoke lulus. Browser login per-role, reload/resume/offline nyata, CSP/iframe/video dan responsive acceptance belum dilakukan. |
| P2 | **PARTIAL** | SQL learning flow dan review lifecycle needs_follow_up → corrected → confirmed lulus. HTTP concurrency/race dan API-level multi-request acceptance belum dilakukan. |
| P3 | **PARTIAL** | Validasi telemetry dan 6 dimensi diuji 12 unit tests. Benchmark fluency, bukti kemandirian yang sah, dan validasi longitudinal nyata belum tersedia. |
| P4 | **NOT RUN** | Belum ada satu automated browser journey dengan sesi autentikasi nyata Admin → Guru → Siswa → Koreksi → Guardian serta rekonsiliasi UI/API/DB/audit. |

**Release tetap NO-GO.** P1–P4 tidak boleh dinaikkan ke PASS hanya karena unit tests dan SQL smoke lulus. PR #2 tetap Draft; tidak merge, tidak mengubah main, tidak deployment Production, dan database Production tidak disentuh. Migrasi 0017–0018 hanya diterapkan pada disposable/CI.


---

### Revisi lanjutan P0–P4 — 8 Desember 2026

**Source teruji:** `d25e83c2fe41a9ea31fb6b39ff19ab9a0ec942e0`  
**CI:** run #47871194994 — **SUCCESS, 22/22 steps**  
**Validasi lokal:** typecheck PASS; unit tests 52/52 PASS; production build PASS; Chromium browser smoke desktop + mobile PASS.

#### Temuan tambahan dan perbaikannya

1. **Header keamanan browser belum dikonfigurasi.** `vercel.json` sebelumnya hanya memiliki rewrite API. Sekarang konfigurasi menetapkan CSP (`default-src 'self'`, larangan object, frame ancestor, pembatasan form, dan sumber frame yang diperlukan untuk materi), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, dan `Permissions-Policy`. CSP tetap mengizinkan iframe HTTPS/blob untuk konten belajar.
2. **Urutan riwayat review admin tidak konsisten.** Endpoint GET review untuk admin/academic masih mengurutkan berdasarkan `created_at`, padahal keputusan terbaru ditentukan dengan identity sequence. Query diubah ke `review_sequence DESC`.
3. **Angka pending submission pada dashboard academic salah untuk tindak lanjut.** Query lama menganggap semua submission yang pernah direview sudah selesai, termasuk review terakhir `needs_follow_up`. Query sekarang memakai keputusan review terbaru: belum pernah direview atau keputusan terakhir `needs_follow_up` dihitung pending.
4. **Backtest review lifecycle belum memeriksa antrean guru.** Learning smoke kini membuktikan submission masuk kembali ke antrean setelah `needs_follow_up` dan keluar setelah keputusan `corrected`, selain menguji histori append-only.

#### Browser smoke yang sekarang dijalankan CI

Menambahkan `scripts/ci-browser-smoke.mjs` dan langkah Chromium pada workflow. Pengujian meliputi:
- tampilan login pada desktop 1365×900 dan mobile 390×844;
- pergantian mode siswa dan dewasa serta tipe input yang sesuai;
- batas layout login agar tidak overflow;
- tombol login nonaktif jika kredensial kosong;
- pesan login gagal yang generik;
- probe input HTML untuk memastikan input tidak direfleksikan sebagai HTML;
- keberadaan directive CSP dan header keamanan pada konfigurasi Vercel.

Browser smoke berjalan terhadap Vite dev server dengan endpoint auth/profile dimock untuk menguji antarmuka. Login Better Auth yang sesungguhnya tetap dibuktikan terpisah oleh CI auth smoke, bukan oleh mock browser tersebut.

#### Bug pada pengujian dan perbaikannya

- Percobaan awal browser CI gagal karena runner `ubuntu-latest` telah berpindah ke Ubuntu 26.04 yang belum didukung Playwright 1.58.2. Runner dipatok ke `ubuntu-24.04`.
- Percobaan berikutnya gagal karena browser smoke menjalankan `vite preview` sebelum langkah production build sehingga folder `dist` belum tersedia. Smoke diubah menjalankan Vite dev server. Tes lokal desktop/mobile kemudian PASS dan CI pada source di atas PASS 22/22.

#### Status acceptance setelah revisi

| Gate | Status | Bukti / batas yang masih ada |
|---|---|---|
| P0 | **PASS pada CI + disposable** | 17 migrasi CADAS, 31 tabel FORCE RLS, restricted runtime role, auth/security checks, CSP dan header keamanan dikonfigurasi. Preview deploy source terbaru belum diverifikasi karena kuota deployment Vercel. |
| P1 | **PARTIAL** | Better Auth student/adult CI smoke dan browser login UI desktop/mobile lulus. Browser authenticated dengan backend nyata untuk resume/reload, offline-outbox/reconnect, iframe/CSP aktual, video fallback, dan perangkat nyata belum dijalankan. |
| P2 | **PARTIAL** | Learning SQL smoke menguji event/answer idempotency, koreksi guru, histori review, antrean tindak lanjut, mastery, dan dashboard. Uji concurrency HTTP multi-request pada runtime deployment dan rekonsiliasi request paralel belum dijalankan. Endpoint submission memakai row lock `FOR UPDATE` pada learning session untuk menserialisasi percobaan dalam satu session, tetapi ini bukan pengganti bukti uji beban paralel. |
| P3 | **PARTIAL** | 12 unit test Learning Intelligence, validasi telemetry, enam dimensi, dan aturan fail-closed lulus. Benchmark durasi yang tervalidasi per tipe soal/jenjang dan dataset retensi longitudinal riil belum tersedia; tanpa itu kecepatan/penguasaan tidak boleh disimpulkan. |
| P4 | **NOT_RUN** | Belum ada perjalanan authenticated Admin → Guru → Siswa → penilaian/koreksi → Guardian pada satu dataset, dengan rekonsiliasi browser, API, DB, dan audit end-to-end. |

**Status rilis: NO-GO.** Jangan merge PR #2 atau deploy Production. PR tetap Draft. Preview terbaru masih dibatasi kuota `api-deployments-free-per-day`; CI dan browser smoke lokal tidak membuktikan konfigurasi runtime Vercel yang baru. Tidak ada perubahan database Production.

### Instruksi penerimaan yang dikoreksi — 8 Desember 2026

Keputusan owner: pengujian manual langsung oleh owner dilakukan SETELAH serah terima dan bukan blocker engineering. Tidak boleh ada gate berstatus PARTIAL/NOT_RUN semata-mata karena owner belum mencoba aplikasi secara manual.

#### Pemisahan penerimaan engineering dan penerimaan owner

1. Seluruh perilaku yang dapat direproduksi dengan data sintetis wajib diuji otomatis oleh engineering/CI sebelum serah terima.
2. Pengujian yang memerlukan perangkat, jaringan, atau kondisi lapangan owner dicatat sebagai **POST-HANDOFF CHECK**, bukan blocker rilis kandidat.
3. Ketiadaan dataset siswa riil bukan alasan menahan aplikasi: gunakan fixture sintetis untuk menguji kalkulasi dan fail-closed; jangan mengklaim validasi akademik lapangan.
4. Jangan menunggu deployment Production. Gunakan CI dan Preview non-production yang sudah terhubung ke disposable DB.
5. Tidak boleh menambah investigasi/dokumen baru berulang. Setiap temuan harus langsung menghasilkan perubahan kode/test atau dinyatakan sebagai batas penerimaan pasca-serah-terima.

#### Skenario simulasi wajib sebelum serah terima

- **P1 player:** fixture paket HTML sintetis; muat manifest; jawab seluruh tipe respons; checkpoint; reload/resume; simulasikan offline dengan memutus request; reconnect dan pastikan outbox terkirim sekali; ulangi submission dan pastikan idempotent; pastikan paket/versi tidak tertukar.
- **P2 evaluator:** jalankan benchmark seluruh response type yang didukung, malformed/unsupported, boundary tolerance, partial credit, duplikasi dan request paralel; pastikan jawaban ambigu/long text/kalibrasi tidak tersedia masuk review guru.
- **P3 intelligence:** gunakan dataset sintetis multi-sesi dengan jarak waktu terkontrol; buktikan enam dimensi terpisah, bukti tidak cukup menghasilkan unknown, event invalid diabaikan, dan retensi hanya muncul pada pengulangan tertunda yang memenuhi aturan.
- **P4 operational:** jalankan satu fixture lintas peran Admin, Academic, Guru, Siswa dan Guardian; buat kelas/paket/tugas; submit jawaban; review needs_follow_up → corrected → confirmed; cocokkan status, skor, antrean, laporan, RLS dan audit trail pada DB.

#### Definisi status pasca-koreksi

- P0 tetap memerlukan seluruh tes keamanan/RLS otomatis PASS pada disposable DB.
- P1–P4 hanya boleh dinyatakan PASS jika skenario simulasi otomatis di atas benar-benar ada dan lulus pada SHA final yang sama.
- Browser fisik/perangkat owner, kondisi internet rumah, dan pemeriksaan visual owner adalah POST-HANDOFF CHECK; tidak menahan penyerahan kandidat.
- Jika simulasi belum dibuat atau belum lulus, gate tetap PARTIAL dan pekerjaan engineering harus dilanjutkan. Jangan memindahkan pekerjaan simulasi ke owner.

**Prioritas produk:** selesaikan kandidat CADAS Les yang dapat dipakai untuk memulai produksi materi siswa. Produksi materi massal dimulai setelah alur teknis minimum paket → assignment → HTML player → jawaban/progres → penilaian/review terbukti lulus. Review konten akademik guru adalah proses tim produksi materi dan bukan blocker engineering.
