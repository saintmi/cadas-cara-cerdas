# EKSEKUSI P0–P4 CADAS — DOKUMEN SEMENTARA

**Status:** IN PROGRESS — bukan bukti kelulusan  
**Tanggal mulai:** 6 Desember 2026  
**Repository:** `saintmi/cadas-cara-cerdas`  
**Branch kerja yang teramati:** `main`  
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
