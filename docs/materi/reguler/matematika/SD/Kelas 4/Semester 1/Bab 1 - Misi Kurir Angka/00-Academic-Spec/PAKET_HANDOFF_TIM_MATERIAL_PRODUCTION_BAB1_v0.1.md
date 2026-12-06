# Paket Handoff Fondasi Bab 1 ke Tim Produksi Material

- Package family: `CADAS-MATH-G04-S1-C01`
- Versi paket fondasi: 0.1.0
- Tanggal: 6 Desember 2026
- Status: **FOUNDATION PACKAGE READY FOR MATERIAL-PRODUCTION REVIEW**
- Pemilik tindak lanjut: **Tim Produksi Material**
- Catatan: status ini bukan persetujuan akademik final atau izin rilis publik.

## 1. Paket yang diserahkan

| Artefak | Fungsi | Status |
|---|---|---|
| `MASTER_MATERI_BAB1_KELAS4_SEMESTER1_v1.0.md` | Struktur bab, lima master HTML, alur pengalaman | Draft rancangan |
| `REKONSTRUKSI_AKADEMIK_BAB1_v1.0.md` | Ruang lingkup, metode kandidat, urutan belajar | Tersedia |
| `MATRIKS_VALIDASI_AKADEMIK_BAB1_v0.1.md` | Crosswalk sumber dan gate akademik | Tersedia; batas verifikasi sumber dicatat |
| `TUJUAN_PEMBELAJARAN_DAN_BLUEPRINT_EVIDENCE_BAB1_v0.1.md` | Tujuan A–I dan blueprint evidence | Tersedia |
| `CANONICAL_LESSON_DATA_BAB1_v0.1.0.json` | Data terstruktur A–I untuk sumber produksi | Tersedia; validasi struktur lulus |
| `KEPUTUSAN_TEKNIS_LEARNING_PLAYER_ORIGIN_v0.1.md` | Temuan keamanan origin dan opsi implementasi | Proposal teknis, belum diimplementasikan |
| `SOP_PRODUKSI_QA_DAN_HANDOFF_BAB1_v1.0.md` | Gate, standar produksi, QA dan handoff | Berlaku v1.0.5 |

## 2. Isi canonical data

- 9 kompetensi A–I.
- 27 tujuan pembelajaran terukur (3 per kompetensi).
- 27 blueprint evidence (konsep/representasi, prosedur, penalaran).
- Prasyarat, representasi, strategi kandidat, miskonsepsi, dan rujukan halaman buku untuk tiap kompetensi.
- Prinsip penilaian dan pemisahan game score dari keputusan mastery.

Validasi otomatis yang dilakukan pada file JSON:
- JSON dapat diparse.
- Tepat 9 kompetensi dan urut A–I.
- 27 ID tujuan unik dan seluruhnya terpetakan.
- 27 ID evidence unik dan seluruhnya terpetakan.
- Semua prasyarat menunjuk kompetensi/konsep yang dikenal.

Hasil: **6/6 pemeriksaan struktur PASS**. Pemeriksaan ini tidak menggantikan validasi isi matematika oleh guru atau backtest item final.

## 3. Tugas Tim Produksi Material

1. Tinjau setiap kompetensi A–I, tujuan, prasyarat, contoh, representasi, strategi kandidat, dan miskonsepsi.
2. Susun canonical question bank dengan ID stabil; variasikan konsep, prosedur, penalaran, transfer, dan diagnosis.
3. Buat answer key, pembahasan, distraktor, rubrik, dan aturan mastery di repositori/penyimpanan privat. Jangan commit rahasia akademik ke repositori publik dan jangan embed kunci dalam HTML siswa.
4. Produksi lima master: Core Learning, Game Practice, Teacher Test, Mastery, Reinforcement/Bridge. Dua jalur terakhir bersifat kondisional.
5. Produksi video sesuai ruang lingkup A dan fondasi B; seluruh contoh harus identik dengan canonical lesson data.
6. Jalankan uji beban waktu dan pilot; jika empat pertemuan tidak cukup, pecah menjadi dua minggu tanpa menghapus kompetensi.
7. Jalankan QA aksesibilitas, responsif, perangkat, evidence, resume, dan integrasi player.
8. Catat hasil review dan setiap koreksi sebagai change request dengan ID, lokasi, alasan, dampak, dan keputusan.

## 4. Batas keamanan dan integrasi

Kontrak yang telah diverifikasi dari implementasi:
- Package manifest menggunakan `schemaVersion: "1.0"`, `packageCode`, `version`, `packageType`, `competencies` (UUID), dan `questions`.
- Response type yang diterima: `single_choice`, `multiple_choice`, `short_text`, `numeric`, `boolean`, `matching`, `ordering`, `long_text`.
- Submission memerlukan `sessionId`, `questionId`, UUID `idempotencyKey`, dan `response`.
- Event memerlukan `sessionId`, UUID `eventId`, `eventType`, optional `occurredAt`, dan `payload`.
- Backend memeriksa kepemilikan sesi, status sesi, question ID dalam manifest, bentuk respons, dan idempotency.
- HTML siswa tidak boleh memuat answer key atau rubrik rahasia.

### Isu teknis terbuka yang harus ditangani sebelum produksi berjalan di player
Iframe saat ini menggunakan sandbox tanpa `allow-same-origin`, sedangkan parent memeriksa `event.origin` harus sama dengan origin HTTPS `content_uri`. Dalam browser, sandbox tanpa `allow-same-origin` menghasilkan origin opaque (`"null"`), sehingga pemeriksaan ketat berpotensi menolak pesan yang sah.

Jangan mengatasi ini dengan menerima origin `"null"`. Sebelum perubahan runtime:
1. Tetapkan host konten yang terpisah dari origin aplikasi.
2. Terapkan allowlist origin konten di server dan player.
3. Pastikan paket tidak dapat menunjuk ke origin arbitrer.
4. Baru setelah pemisahan origin dibuktikan, evaluasi `allow-same-origin` bersama `allow-scripts`.
5. Tambahkan browser-level tests untuk origin tepercaya, source window, origin asing/null, navigasi iframe, schema invalid, question ID asing, replay, dan idempotency.

Keputusan arsitektur ini belum diimplementasikan. Karena menyentuh konfigurasi domain/hosting dan keamanan runtime, jangan mengubah sandbox atau memperlonggar validasi secara spekulatif. Pemilik aplikasi perlu menetapkan host konten sebelum patch runtime final. Pekerjaan akademik dan produksi aset tetap dapat berjalan paralel.

## 5. Catatan sumber

Buku siswa 2022 menjadi sumber isi utama dengan peta halaman A–I. Salinan PDF resmi Panduan Matematika Fase A–F revisi 3 (2025) belum tercatat sebagai artefak yang diinspeksi langsung; status penguat kurikulum dari dokumen tersebut harus dianggap provisional sampai salinan resmi diperiksa. Hal ini tidak menghalangi Tim Produksi Material untuk mulai review berbasis buku utama dan daftar verifikasi yang jelas.

## 6. Kriteria penerimaan handoff

- [x] Struktur A–I tersedia.
- [x] Tujuan dan blueprint evidence tersedia.
- [x] Canonical data terstruktur tersedia dan lolos pemeriksaan struktur.
- [x] Pemisahan konten publik dan kunci/rubrik privat ditetapkan.
- [x] Tugas tim penerima dan daftar isu teknis dijelaskan.
- [ ] Tim Produksi Material menerima dan menjalankan review — tanggung jawab tim penerima.
- [ ] Produksi HTML/video dan backtest final — tanggung jawab tim produksi.

**Kesimpulan:** fondasi akademik terstruktur siap diserahkan. Pekerjaan produksi tidak perlu menunggu semua keputusan visual; tim dapat memulai review materi, penyusunan item, dan persiapan aset. Isu origin Learning Player harus diselesaikan sebelum integrasi runtime/publikasi, bukan dengan menunda pekerjaan materi.
