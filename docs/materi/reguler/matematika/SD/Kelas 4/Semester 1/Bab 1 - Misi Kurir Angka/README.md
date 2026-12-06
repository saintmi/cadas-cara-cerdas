# Bab 1 — Misi Kurir Angka

- Mata pelajaran: Matematika
- Jenjang/kelas: SD Kelas 4
- Semester: 1
- Nomor bab: 1
- Package ID pilot: `CADAS-MATH-G04-S1-C01-H01`
- Status: `PILOT / DRAFT`

## Keputusan desain pengalaman belajar Bab 1

**Model yang direkomendasikan: satu petualangan berkelanjutan dengan beberapa level/mini-game.** Satu cerita mengikat seluruh pengalaman, tetapi setiap tugas mempunyai checkpoint, tujuan akademik, bukti hasil, dan status penyelesaian tersendiri. Jangan membuat semua tugas menjadi satu sesi tanpa batas; jangan pula membuat empat produk yang tidak saling terhubung.

Alur siswa:
1. **Core Learning — Pusat Briefing Misi:** pengenalan tujuan dan prasyarat, penjelasan materi melalui video yang di-embed langsung di HTML, penjelasan teks/visual, demonstrasi metode dan contoh langkah demi langkah, lalu latihan terbimbing. Video adalah aset wajib pada paket pertama ini; HTML tetap memuat penjelasan yang bisa dibaca dan ditinjau ulang tanpa harus menonton video.
2. **Tugas Mandiri 1 — Training Camp:** level permainan awal untuk menguji pemahaman konsep dan latihan terbimbing. Buka setelah siswa menyelesaikan bagian inti yang relevan.
3. **Tugas Mandiri 2 — Delivery Route:** beberapa mini-game yang melatih penerapan prosedur/metode CADAS dalam variasi konteks. Tantangan meningkat berdasarkan urutan akademik yang disetujui, bukan sekadar waktu atau skor game.
4. **Tugas Mandiri 3 — Final Expedition:** misi mandiri dengan soal cerita dan pemecahan masalah. Kurangi petunjuk secara bertahap; sediakan bukti kemandirian dan asesmen yang terpisah dari reward permainan.
5. **Pertemuan Offline — Teacher Workshop:** guru membuka briefing hasil belajar, memeriksa kesulitan dan cara berpikir siswa, memberi demonstrasi/konfirmasi metode, serta menjalankan tes atau tugas lisan/praktik yang dipilih guru. Guru mencatat keputusan dan tindak lanjut.
6. **Penutupan Bab:** siswa melihat ringkasan perjalanan dan aktivitas berikutnya. Status mastery hanya ditentukan dari bukti asesmen dan keputusan guru sesuai kebijakan CADAS, bukan karena semua level/game berhasil diselesaikan.

### Aturan lintas sesi
- Pertahankan identitas misi, avatar/karakter, peta, collectible, dan progres bab antar-sesi. Selesaikan level/sesi lalu simpan checkpoint sebelum siswa keluar.
- Setiap tugas mandiri adalah penugasan terjadwal dengan tenggat dan status sendiri. Jangan memaksa siswa membuka tugas yang belum ditugaskan.
- Mini-game boleh mempunyai skor, waktu, nyawa, bintang, atau koin; semua itu adalah **game state**, bukan nilai akademik.
- Bukti akademik harus merekam pertanyaan/aktivitas, respons, ketepatan, strategi/langkah yang dapat diamati, hint, retry, dan tingkat kemandirian sesuai kontrak Learning Player.
- Simpan progres dan jawaban melalui Learning Player/backend dengan versi paket yang dipin. Penyimpanan browser hanya cache/offline queue yang disetujui; bukan sumber data otoritatif.
- Guru dapat mengubah urutan/tindak lanjut sesuai bukti dan kebijakan aplikasi, dengan jejak audit.
- Bila koneksi putus, jangan hilangkan pekerjaan yang belum tersinkron. Tampilkan status tersimpan lokal/menunggu sinkronisasi secara jelas.

## Komponen paket

1. `00-Academic-Spec/` — spesifikasi akademik, pemetaan kompetensi, prasyarat, metode, canonical data, variasi soal, rubrik, dan approval.
2. `01-Core-Learning/` — satu HTML pembelajaran utama dengan video penjelasan wajib ter-embed, materi teks, demonstrasi, contoh, latihan terbimbing dan checkpoint.
3. `02-Game-Practice/` — satu pengalaman game berkelanjutan untuk tiga tugas mandiri; tiap tugas memiliki level/checkpoint dan evidence ID sendiri. Implementasi boleh memakai beberapa mini-game reusable.
4. `03-Teacher-Test/` — tes/aktivitas sesi offline yang dikendalikan guru. Dapat dirujuk/dibuka dari alur bab, tetapi kewenangan penilaian guru tetap terpisah.
5. `04-Mastery/` — tantangan penguasaan lanjutan jika direkomendasikan/diberikan berdasarkan bukti dan kebijakan akademik.
6. `05-Reinforcement-Bridge/` — penguatan prasyarat/kompetensi yang belum stabil lalu kembali ke jalur utama.
7. `package-manifest.json` — identitas versi, kompetensi, aset, hubungan aktivitas, kontrak aplikasi dan status approval.

## Batas akademik saat ini

Peta umum Kelas 4 Fase B di dokumen induk mencantumkan bilangan cacah/nilai tempat, operasi, faktor-kelipatan, pecahan, pengukuran, geometri, dan data. Namun, peta itu **bukan bukti bahwa seluruh daftar tersebut adalah isi Bab 1**. Isi spesifik Bab 1 harus diturunkan dari spesifikasi akademik bab dan sumber/ATP yang disetujui. Jangan membuat soal, metode, atau angka baru berdasarkan judul "Misi Kurir Angka".

**Status rilis tetap DRAFT/BLOCKED** sampai sumber akademik Bab 1, konflik 5.074 vs 5.608, media/video final, kontrak Player, serta backtest selesai.

## Rekonstruksi akademik dan produksi baru (6 Desember 2026)

Sumber isi bab adalah buku siswa resmi Matematika Kelas IV 2022 Bab 1 dan Panduan Matematika Fase B revisi 2025. Bab 1 buku siswa memuat A–I: membaca/menulis, nilai tempat, membandingkan/mengurutkan, komposisi/dekomposisi, penjumlahan, pengurangan, perkalian, pembagian, faktor/kelipatan.

- [Rekonstruksi Akademik Bab 1 v1.0](00-Academic-Spec/REKONSTRUKSI_AKADEMIK_BAB1_v1.0.md)
- [Storyboard dan naskah Video 01 v1.0](01-Core-Learning/VIDEO01_STORYBOARD_DAN_NASKAH_v1.0.md)
- [HTML5 Core Learning v1.0](01-Core-Learning/CADAS-MATH-G04-S1-C01-H01_CORE_LEARNING_v1.0.html)

Pembagian CADAS: Core Learning A–B; Mandiri 1 A–D; Mandiri 2 E–H; Mandiri 3 I + integrasi; offline bersama guru untuk transfer, klarifikasi, dan keputusan tindak lanjut. Ini adalah rancangan operasional CADAS, bukan pembagian resmi buku.

HTML5 v1.0 adalah prototipe konten/UX mandiri, belum terhubung ke Learning Player, belum menyimpan evidence resmi, dan slot video belum diisi URL YouTube. Status rilis tetap DRAFT sampai review akademik, integrasi, backtest, produksi video, dan QA selesai.

## Master Materi Bab 1 — keputusan operasional v1.0

Dokumen master yang mengikat cakupan, pertemuan, lima master HTML, ujian, remedial, standar video, teknologi, dan quality gates:
- [MASTER_MATERI_BAB1_KELAS4_SEMESTER1_v1.0.md](00-Academic-Spec/MASTER_MATERI_BAB1_KELAS4_SEMESTER1_v1.0.md)

Baseline operasional: 4 pertemuan (3 online mandiri + 1 offline guru), 5 master HTML (Core Learning, Game Practice, Teacher Test, Mastery, Reinforcement/Bridge), 1 video utama di dalam Core Learning. Mastery dan remedial ditugaskan secara kondisional. Bila pilot menunjukkan sembilan bagian A–I tidak realistis dalam satu minggu, perpanjang menjadi dua minggu/8 pertemuan, jangan mengurangi cakupan akademik.

Produksi baru:
- [Storyboard + naskah video H01 v1.1](01-Core-Learning/VIDEO01_STORYBOARD_DAN_NASKAH_v1.1.md)
- [Core Learning HTML H01 v1.0](01-Core-Learning/CADAS-MATH-G04-S1-C01-H01_CORE_LEARNING_v1.0.html)
- [Game Practice HTML terpadu v1.0](02-Game-Practice/CADAS-MATH-G04-S1-C01_GAME_PRACTICE_v1.0.html)

Status: kedua HTML masih prototipe konten. Belum tersambung ke Learning Player, belum memiliki penyimpanan evidence resmi, dan belum lolos review akademik/backtest final.

## Master plan v1.0 dan produksi tahap pertama

- [Master Materi Bab 1 Kelas 4 Semester 1 v1.0](00-Academic-Spec/MASTER_MATERI_BAB1_KELAS4_SEMESTER1_v1.0.md) — menetapkan baseline 4 pertemuan (3 online + 1 offline), 5 master HTML, 1 video utama, ujian dan remedial adaptif.
- [Storyboard dan naskah video H01 v1.1](01-Core-Learning/VIDEO01_STORYBOARD_DAN_NASKAH_v1.1.md) — 8 adegan, 5–6 menit, sinkron dengan contoh pada Core Learning.
- [Core Learning HTML H01 v1.0](01-Core-Learning/CADAS-MATH-G04-S1-C01-H01_CORE_LEARNING_v1.0.html) — prototipe pembelajaran konsep A–B.
- [Game Practice HTML terpadu v1.0](02-Game-Practice/CADAS-MATH-G04-S1-C01_GAME_PRACTICE_v1.0.html) — prototipe tiga assignment dalam satu dunia game.

Canva: teaser pixel-art Kota Numeria tanpa tulisan telah selesai dibuat pada 6 Desember 2026. [Lihat teaser 15 detik](https://www.canva.com/V/VAHc6LdpZHM). Job ID: `1b78643b-3b2f-4cc1-b118-031da6190eaf`. Aset ini hanya teaser promosi, bukan video instruksional utama 5–6 menit.

**Status:** master plan dan draft produksi tersimpan. Core Learning dan Game Practice masih prototipe; belum ada Teacher Test, Mastery, dan Reinforcement HTML final. Belum terintegrasi Learning Player/backend, belum lulus academic review/backtest, dan video utama belum diproduksi.


## SOP produksi, QA, YouTube, dan serah terima

Dokumen kendali hidup untuk seluruh fase Bab 1:
- [SOP Produksi, Integrasi, Pengujian, dan Serah Terima HTML5 v1.0](00-Academic-Spec/SOP_PRODUKSI_QA_DAN_HANDOFF_BAB1_v1.0.md)

SOP menetapkan fase 0–10, quality gates, pencatatan revisi setiap fase, YouTube Publishing Package (MP4 terkompresi, thumbnail, SRT, judul, deskripsi, tag, pengaturan upload), uji penerimaan kedua, dan serah terima kepada Tim Produksi Material. Teaser 15 detik tidak menggantikan Video 01 instruksional 5–6 menit.


## Update audit baseline — 6 Desember 2026

Audit folder Bab 1 telah memeriksa struktur enam subfolder dan membaca dokumen master akademik, README komponen, serta struktur dua HTML prototipe. PDF resmi Buku Siswa Matematika Kelas IV 2022 berhasil diverifikasi untuk cakupan A–I. Detail bukti, batas pemeriksaan, dan blocker dicatat pada [SOP Produksi, QA, dan Handoff v1.0.2](00-Academic-Spec/SOP_PRODUKSI_QA_DAN_HANDOFF_BAB1_v1.0.md).

**Status fase:** Fase 0 masih IN PROGRESS; Fase 1 IN PROGRESS. Belum ada academic lock atau persetujuan produksi. HTML tetap prototipe; integrasi Player, audit aset fisik, penyelesaian isu typo lama yang telah dinyatakan CASE CLOSED, canonical item data, dan review guru masih terbuka.


## Instruksi wajib: rebuild HTML dari nol

Seluruh HTML Bab 1 versi lama **DILARANG DIGUNAKAN KEMBALI** sebagai source, template, baseline, atau bahan copy-paste. File prototipe lama Core Learning dan Game Practice v1.0 telah dihapus dari branch aktif `main`. Riwayat Git dipertahankan hanya untuk audit historis dan tidak boleh dipulihkan untuk produksi. Kedua master HTML wajib dibangun ulang dari nol setelah spesifikasi akademik dan kontrak integrasi disetujui.

Lihat [SOP v1.0.2 — Instruksi larangan reuse HTML lama](00-Academic-Spec/SOP_PRODUKSI_QA_DAN_HANDOFF_BAB1_v1.0.md).
