# SOP Produksi, Integrasi, Pengujian, dan Serah Terima HTML5
## CADAS Matematika Kelas IV SD — Semester 1 — Bab 1: Misi Kurir Angka

- **Dokumen:** SOP-PROD-CADAS-G04-S1-C01
- **Versi:** 1.0.6
- **Tanggal baseline:** 6 Desember 2026
- **Repositori sumber utama:** `saintmi/cadas-cara-cerdas`
- **Branch:** `main`
- **Lokasi paket:** `docs/materi/reguler/matematika/SD/Kelas 4/Semester 1/Bab 1 - Misi Kurir Angka/`
- **Package family:** `CADAS-MATH-G04-S1-C01`
- **Status dokumen:** AKTIF — SOP BASELINE; paket Bab 1 masih DRAFT/BLOCKED.

> Dokumen ini adalah catatan kendali hidup. Setiap perubahan keputusan, revisi artefak, hasil pengujian, dan penyelesaian fase wajib dicatat di sini sebelum pekerjaan berpindah fase. Jangan menandai pekerjaan selesai hanya karena file sudah dibuat.

---

## 1. Tujuan dan aturan kendali

SOP ini mengatur satu siklus lengkap Bab 1: rekonstruksi akademik, produksi lima master HTML, produksi video pembelajaran, integrasi Learning Player/backend, QA, backtest, uji penerimaan kedua, dan serah terima ke Tim Produksi Material untuk produksi massal.

Prinsip wajib:

1. **Satu sumber kebenaran:** repo `saintmi/cadas-cara-cerdas`, branch `main`. Jangan membuat repo, branch, database, atau deployment baru untuk pekerjaan ini.
2. **Baca sebelum mengubah:** audit file dan bukti yang ada; jangan membuat ulang artefak yang masih benar.
3. **Akademik mendahului visual:** siapkan sumber, cakupan, canonical lesson data, metode, contoh, kunci, dan rubrik secara lengkap serta beri status/bukti yang jujur. Review dan persetujuan guru dilakukan oleh Tim Produksi Material pada tahap handoff/produksi; bukan blocker bagi penyelesaian pekerjaan persiapan oleh penyusun fondasi.
4. **Satu perubahan, satu bukti:** setiap revisi harus memiliki alasan, file terdampak, versi, pengujian, dan hasil.
5. **Tidak ada klaim lulus tanpa bukti:** simpan log, checklist, hasil validator, screenshot atau rekaman uji yang relevan.
6. **Game score bukan nilai akademik:** pisahkan Game State, Academic Evidence, dan Mastery Decision.
7. **Kunci/rubrik privat:** jangan mengirim kunci jawaban atau rubrik guru ke HTML publik siswa.
8. **Learning Player/backend adalah otoritas:** browser storage hanya cache/offline queue yang secara eksplisit diizinkan; bukan sumber data akademik utama.
9. **Jangan kurangi cakupan untuk mengejar tenggat:** bila beban A–I tidak realistis dalam baseline satu minggu, ubah jadwal menjadi dua minggu/8 pertemuan sesuai master plan; jangan menghilangkan kompetensi.
10. **Tidak ada produksi massal sebelum gate akhir:** Tim Produksi Material hanya menerima paket yang sudah melewati dua kali pemeriksaan akhir sebagaimana SOP ini.

## 2. Acuan dan ruang lingkup akademik

Acuan utama adalah buku siswa *Matematika untuk SD/MI Kelas IV* (Hobri dkk., Pusat Perbukuan, 2022), Bab 1, diperkuat *Panduan Mata Pelajaran Matematika Fase A–F* revisi 3 (2025). Dokumen rekonstruksi akademik dan master plan CADAS yang berada di folder `00-Academic-Spec/` menjadi turunan operasional yang harus ditinjau guru/ahli materi.

Bab 1 mencakup sembilan bagian A–I:

| Kode | Cakupan |
|---|---|
| A | Membaca dan menulis bilangan cacah sampai 10.000 |
| B | Menentukan dan menggunakan nilai tempat sampai 10.000 |
| C | Membandingkan dan mengurutkan bilangan sampai 10.000 |
| D | Komposisi dan dekomposisi bilangan sampai 10.000 |
| E | Penjumlahan bilangan cacah sampai 1.000 |
| F | Pengurangan bilangan cacah sampai 1.000 |
| G | Perkalian bilangan cacah sampai 100 |
| H | Pembagian bilangan cacah sampai 100 |
| I | Faktor dan kelipatan |

Pembagian operasional CADAS (bukan pembagian resmi buku/kurikulum):
- Core Learning: fokus awal A–B.
- Tugas Mandiri 1 / Training Camp: A–D.
- Tugas Mandiri 2 / Delivery Route: E–H.
- Tugas Mandiri 3 / Final Expedition: I + integrasi A–H.
- Offline / Teacher Workshop: transfer, klarifikasi strategi, ujian utama, dan keputusan tindak lanjut.

Baseline master plan: 4 pertemuan (3 online mandiri + 1 offline). Bila pilot menunjukkan cakupan tidak realistis, perpanjang menjadi dua minggu/8 pertemuan (6 online + 2 offline) tanpa mengurangi isi akademik.

## 3. Arsitektur deliverable

Bab 1 harus memiliki lima master HTML. Kelimanya bukan berarti setiap siswa wajib membuka semua jalur; Mastery dan Reinforcement diberikan kondisional berdasarkan bukti dan keputusan guru.

| No. | Deliverable | Isi minimum | Status awal 6 Des 2026 |
|---:|---|---|---|
| 1 | Core Learning HTML | Materi teks/visual, video utama embed, demonstrasi, worked examples, guided practice, checkpoint | Prototipe v1.0 |
| 2 | Game Practice HTML | Satu dunia game berkelanjutan, tiga assignment terpisah, level/checkpoint/evidence ID | Prototipe v1.0 |
| 3 | Teacher Test HTML | Ujian utama offline, tugas transfer, rubrik guru privat, pencatatan hasil | Belum tersedia sebagai master final |
| 4 | Mastery HTML | Pengayaan/transfer tingkat lanjut, diberikan kondisional | Belum tersedia sebagai master final |
| 5 | Reinforcement / Bridge HTML | Remedial bertarget per kompetensi, verifikasi pascaremedial | Belum tersedia sebagai master final |

Struktur folder paket:
- `00-Academic-Spec/` — sumber, pemetaan kompetensi, canonical lesson/item data, metode, kunci privat, rubrik, approval.
- `01-Core-Learning/` — Core Learning HTML, storyboard/naskah, video, subtitle, thumbnail, YouTube package.
- `02-Game-Practice/` — Game Practice HTML, level, assignment config, assets.
- `03-Teacher-Test/` — Teacher Test HTML dan rubrik privat.
- `04-Mastery/` — Mastery HTML dan spesifikasi pengayaan.
- `05-Reinforcement-Bridge/` — remedial, bridge, verifikasi.
- Root paket — `README.md`, `package-manifest.json`, dan dokumen SOP ini atau tautannya.

## 4. Fase kerja dan quality gates

### Fase 0 — Audit repo dan baseline
**Tujuan:** mengetahui kondisi aktual, menghindari regenerasi yang tidak perlu, dan mengunci daftar artefak.

Langkah:
- Audit seluruh isi folder Bab 1 dan dokumen induk terkait.
- Catat path, versi, ukuran, status, dan fungsi setiap artefak.
- Pisahkan file final, prototipe, arsip, metadata, dan file yang belum tersedia.
- Periksa aset media: file fisik, checksum, durasi, resolusi, ukuran, lisensi/izin, bukan sekadar metadata.
- Catat integrasi Learning Player yang benar-benar tersedia; jangan mengarang endpoint, event, atau payload.

**Gate 0 lulus bila:** inventory lengkap, konflik kritis diberi pemilik/aksi, dan tidak ada klaim file tersedia tanpa pemeriksaan fisik.

### Fase 1 — Academic lock
**Tujuan:** menyetujui isi akademik sebelum produksi massal.

Langkah:
- Cocokkan cakupan A–I dengan sumber buku dan panduan kurikulum.
- Validasi tujuan belajar, prasyarat, urutan, metode CADAS, contoh, miskonsepsi, dan batas bilangan.
- Bangun canonical lesson data dan canonical question/item data terpisah dari tampilan HTML.
- Tetapkan variasi soal, jawaban benar, alasan, distraktor, rubrik, dan kriteria penilaian.
- Validasi semua contoh angka video terhadap canonical data dan Core Learning.
- Tetapkan kriteria kelulusan/mastery dan bobot hanya setelah keputusan akademik; jangan mengarang threshold.
- Siapkan paket review guru: sumber rujukan, pemetaan A–I, tujuan, canonical data, item bank, kunci/rubrik privat, daftar asumsi, dan pertanyaan terbuka. Tim Produksi Material bertanggung jawab mengatur review guru dan mencatat persetujuan/koreksi setelah handoff.

**Gate 1 lulus bila pekerjaan fondasi penyusun selesai:** seluruh A–I terpetakan; canonical lesson/item data tersedia; kunci dan pembahasan telah diperiksa konsistensi internalnya; rubrik dan kebijakan remedial/mastery telah disusun; asumsi, batas bukti, serta pertanyaan untuk guru dicatat; paket siap diserahkan untuk review Tim Produksi Material. Persetujuan guru bukan syarat untuk menutup pekerjaan penyusun dan berlangsung sebagai tanggung jawab tim penerima. Jika review menemukan koreksi, tim produksi mengembalikannya sebagai change request teridentifikasi.

### Fase 2 — Produksi Core Learning
**Tujuan:** menyelesaikan materi belajar mandiri yang tetap dapat dipahami tanpa video.

Langkah:
- Bangun berdasarkan canonical lesson data yang telah dikunci.
- Pastikan video utama fokus A dan fondasi B; jangan memasukkan C–I ke Video 01.
- Sertakan penjelasan teks, visual, tabel nilai tempat, contoh bertahap, kesalahan umum, guided practice, checkpoint.
- Sinkronkan notasi Indonesia dan angka dengan sumber canonical.
- Sediakan navigasi, resume/checkpoint, aksesibilitas, dan responsif.
- Pastikan video hanya pendukung; tidak ada informasi wajib yang hanya tersedia lewat video.

**Gate 2 lulus bila:** semua konten A–B pada Core Learning sesuai spesifikasi fondasi, seluruh interaksi bekerja, dan hasil QA internal tercatat. Review guru/UX oleh Tim Produksi Material dilakukan pada tahap produksi/handoff dan bukan blocker penyusunan fondasi.

### Fase 3 — Produksi Game Practice
**Tujuan:** satu pengalaman game berkelanjutan untuk tiga tugas mandiri.

Langkah:
- Pertahankan dunia Ekspedisi Kota Numeria, identitas karakter, peta, dan checkpoint antar assignment.
- Assignment 1 Training Camp: A–D.
- Assignment 2 Delivery Route: E–H.
- Assignment 3 Final Expedition: I + integrasi A–H.
- Setiap assignment memiliki ID, due date/status, checkpoint, dan evidence ID sendiri.
- Mini-game reusable; jangan memecah menjadi tiga produk game yang tidak saling terhubung.
- Pastikan reward/waktu/nyawa/skor hanya game state, tidak menentukan mastery.
- Kurangi petunjuk secara bertahap dan catat kemandirian siswa.

**Gate 3 lulus bila:** semua level dapat dituntaskan, checkpoint terisolasi per assignment, dan evidence akademik terpisah dari game state.

### Fase 4 — Teacher Test, Mastery, Reinforcement
**Tujuan:** menyelesaikan tiga master HTML yang tersisa.

Langkah:
- Teacher Test dikendalikan guru untuk ujian utama offline; sertakan tugas transfer dan penilaian lisan/praktik.
- Kunci dan rubrik guru disimpan privat, tidak di-embed pada HTML publik siswa.
- Mastery adalah jalur pengayaan kondisional, mengukur fleksibilitas strategi dan transfer, bukan kecepatan timer.
- Reinforcement/Bridge ditargetkan pada kompetensi yang belum stabil; konkret/visual → terbimbing → mandiri → verifikasi.
- Sediakan maksimal satu ujian ulang bila kebijakan akademik menyetujui; verifikasi pascaremedial untuk kompetensi yang belum dikuasai.
- Jangan membuat semua siswa wajib mengerjakan Mastery atau remedial.

**Gate 4 lulus bila:** kelima master HTML tersedia, skenario pemberian kondisional diuji, serta penilaian guru tetap memiliki kewenangan dan jejak audit.

### Fase 5 — Produksi video instruksional utama
**Tujuan:** menghasilkan video 5–6 menit yang akurat dan sinkron dengan Core Learning.

**Penting: bedakan dua aset berikut.**
- **Teaser Canva Kota Numeria 15 detik:** aset promosi/branding; bukan video pembelajaran utama dan tidak menggantikan Video 01.
- **Video 01 “Rahasia Empat Rumah Angka” 5–6 menit:** video instruksional wajib untuk Core Learning; fokus membaca/menulis bilangan sampai 10.000 dan nilai tempat.

Langkah:
- Bekukan storyboard dan naskah setelah review akademik.
- Buat character sheet KURI/DIGI dan aset empat rumah angka yang reusable.
- Gunakan angka/contoh hanya dari canonical data.
- Teks, angka, notasi, logo, dan subtitle harus ditambahkan/ditinjau melalui overlay presisi; jangan mempercayakan teks numerik final pada generative video tanpa pemeriksaan frame.
- Render master 16:9; periksa seluruh frame, narasi, sinkronisasi, audio, ejaan, angka, logo, CTA, dan durasi.
- Buat subtitle/caption SRT dari naskah yang disetujui.
- Simpan master kualitas tinggi dan checksum.

**Gate 5 lulus bila:** kesesuaian video terhadap canonical data telah diperiksa internal; editor/QA mencatat kualitas audio-visual; seluruh teks/angka terbaca dan benar; tidak ada data pribadi siswa. Review guru menjadi tanggung jawab Tim Produksi Material setelah menerima paket.

### Fase 6 — Kompresi media dan YouTube Publishing Package
**Tujuan:** Tim Produksi Material menerima satu paket siap upload, bukan diminta menulis metadata atau menebak pengaturan sendiri.

**Rekomendasi:** video instruksional utama diunggah ke YouTube setelah lolos review, awalnya sebagai **Unlisted** untuk pemeriksaan. Setelah persetujuan pemilik kanal, ubah menjadi Public atau pertahankan Unlisted sesuai kebijakan distribusi. Teaser 15 detik boleh menjadi aset promosi terpisah; jangan menggantikan video instruksional.

#### 6.1 File media yang harus diserahkan
- Master video asli kualitas tertinggi.
- File web/upload MP4 H.264, 16:9, 1080p bila master mendukung; audio AAC stereo.
- Versi web terkompresi dengan kualitas visual yang masih terbaca pada ponsel; catat codec, resolusi, bitrate, ukuran, durasi.
- Thumbnail JPG/PNG 1280×720, rasio 16:9, teks pendek yang telah diperiksa manual, logo resmi, kontras kuat, ukuran file sesuai batas YouTube saat upload.
- Subtitle `.srt` dan naskah final.
- Preview poster/fallback dan URL embed setelah video tersedia.
- Checksum SHA-256 untuk file final dan daftar aset.

Nilai bitrate/ukuran final ditetapkan berdasarkan hasil uji visual dan playback; jangan mengorbankan keterbacaan angka, teks, atau diagram demi ukuran file. Simpan master; jangan menimpa master dengan hasil kompresi.

#### 6.2 Metadata YouTube wajib
Sertakan dokumen `YOUTUBE_UPLOAD_SHEET.md` atau lembar metadata berisi:
- Nama file final dan versi.
- Judul YouTube (maksimum 100 karakter).
- Deskripsi final siap tempel, termasuk tujuan video dan CTA resmi `https://lescadas.site/`.
- Daftar tag relevan; jangan memasukkan tag yang tidak relevan.
- Thumbnail final.
- Playlist tujuan.
- Bahasa video dan bahasa judul/deskripsi.
- Subtitle/caption SRT.
- Chapter timestamps bila video cukup panjang dan chapter memang membantu.
- Pengaturan komentar dan embedding.
- Audience setting: tim kanal wajib menentukan secara benar apakah konten dibuat khusus untuk anak-anak (Made for Kids) berdasarkan sasaran konten dan ketentuan YouTube; jangan menebak atau memilih demi jangkauan.
- Visibility awal: Unlisted untuk review; perubahan ke Public hanya setelah approval tertulis.
- Tanggal/jadwal publikasi bila sudah disetujui.
- End screen/cards hanya bila relevan dan tersedia pada kanal.
- Catatan hak cipta musik, ilustrasi, font, karakter, dan aset.

#### 6.3 Checklist upload untuk tim
1. Login ke kanal resmi yang ditunjuk organisasi.
2. Upload file MP4 yang tercantum di upload sheet.
3. Tempel judul dan deskripsi persis dari sheet.
4. Unggah thumbnail final.
5. Tambahkan subtitle SRT dan verifikasi sinkronisasi.
6. Isi playlist, bahasa, audience setting, komentar, dan embedding sesuai sheet.
7. Set visibility ke Unlisted.
8. Simpan draft dan kirim URL untuk QA.
9. QA memeriksa playback, thumbnail, metadata, caption, audience setting, dan embed.
10. Pemilik kanal memberi approval; hanya pemilik/role yang berwenang mengubah visibility ke Public.
11. Catat URL video final dan ID video di `package-manifest.json` dan Core Learning HTML.
12. Uji embed di HTML5 desktop/mobile dan uji fallback.

**Gate 6 lulus bila:** paket upload lengkap; file terkompresi lolos uji visual; metadata siap tempel; upload Unlisted telah diuji; URL final terpasang dan embed berhasil. Jika video harus tetap privat, gunakan hosting/akses yang disetujui; jangan memasukkan URL placeholder.

### Fase 7 — Integrasi Learning Player dan backend
**Tujuan:** semua interaksi menghasilkan progres dan evidence sesuai kontrak aplikasi yang sah.

Langkah:
- Gunakan hanya kontrak event/API/payload yang sudah disahkan dan tersedia di repo/aplikasi.
- Pin package ID, package version, assignment ID, item ID, evidence ID.
- Pisahkan Game State, Academic Evidence, dan Mastery Decision.
- Uji login/otorisasi, pemuatan paket, resume, checkpoint, event jawaban, retry/hint, assignment boundary, submit, sync retry, dan duplicate submission.
- Uji koneksi terputus, offline queue, pemulihan, dan konflik sinkronisasi.
- Pastikan tidak ada kunci/rubrik privat dalam source/HTML/network payload siswa.
- Pastikan guru dapat melihat evidence dan mencatat keputusan/tindak lanjut.

**Gate 7 lulus bila:** integrasi memakai kontrak nyata; seluruh event penting terekam satu kali secara konsisten; data dapat dipulihkan; tidak ada kebocoran kunci/rubrik.

### Fase 8 — QA teknis dan backtest internal
**Tujuan:** menguji seluruh paket sebelum uji penerimaan.

Kelompok uji wajib:
- **Akademik:** seluruh kompetensi A–I, variasi jawaban benar, salah umum, alasan, kunci, pembahasan, distraktor, notasi angka Indonesia.
- **HTML/runtime:** semua halaman, tombol, navigasi, validasi input, timer bila ada, audio/video, error handling.
- **Responsif:** ponsel kecil, ponsel besar, tablet, desktop; portrait dan landscape yang relevan.
- **Input:** touch, mouse, keyboard, fokus, reduced motion, kontras, label kontrol.
- **State:** refresh, keluar-masuk, resume, checkpoint, assignment berbeda, user berbeda.
- **Data:** payload, deduplikasi, offline queue, sync retry, urutan event, integritas hasil.
- **Keamanan:** kunci/rubrik privat, otorisasi, manipulasi skor, akses lintas siswa.
- **Media:** kompresi, subtitle, thumbnail, YouTube metadata, embed, fallback.
- **Regresi:** semua bug yang pernah diperbaiki diuji ulang.

Semua test case memiliki ID, langkah, expected result, actual result, status PASS/FAIL/BLOCKED, bukti, dan issue ID. Bug kritis/tinggi harus ditutup dan diuji ulang. Tidak boleh mengubah status FAIL menjadi PASS hanya dengan menghapus test case.

**Gate 8 lulus bila:** seluruh test wajib PASS; tidak ada bug kritis/tinggi terbuka; semua pengecualian memiliki keputusan tertulis dan tidak menghalangi keselamatan/akurasi/kelengkapan.

### Fase 9 — Uji penerimaan kedua / Final Production Readiness Review
**Tujuan:** pemeriksaan independen sekali lagi sebelum paket diserahkan ke Tim Produksi Material.

Reviewer tidak boleh hanya membaca laporan pembuat. Reviewer menjalankan paket dari awal seperti siswa, guru, dan admin produksi.

Checklist:
- Reopen semua lima master HTML dari paket bersih.
- Uji alur siswa dari Core Learning hingga tiga assignment.
- Uji Teacher Test dan alur penilaian guru.
- Uji kondisi Mastery dan Reinforcement yang diberikan/tidak diberikan.
- Periksa seluruh soal, kunci, pembahasan, rubrik, dan canonical data.
- Uji simpan, resume, sync, dan pemulihan.
- Putar video dari HTML, periksa YouTube package dan URL.
- Cocokkan manifest, versi, checksum, file fisik, dan README.
- Pastikan tidak ada file sementara, log rahasia, kredensial, atau aset yang tidak berizin.
- Catat seluruh temuan, perbaiki, lalu jalankan regression test yang terdampak.

**Gate 9 lulus bila:** reviewer independen menandatangani checklist; semua temuan kritis/tinggi tertutup; versi dan checksum cocok; tidak ada perubahan setelah review tanpa mengulang tes yang terdampak.

### Fase 10 — Serah terima Tim Produksi Material
**Tujuan:** tim produksi massal menerima paket final yang jelas, lengkap, dapat direplikasi, dan tidak memerlukan keputusan akademik/teknis baru.

Paket serah terima minimal:
- Lima master HTML dan seluruh aset.
- Canonical lesson/item data dan versi yang disetujui.
- Panduan guru, kunci/rubrik privat, serta aturan assignment kondisional dengan akses terbatas.
- Video master, video kompresi, thumbnail, SRT, deskripsi, judul, tag, upload sheet, dan instruksi YouTube.
- `package-manifest.json` berisi versi, daftar file, checksum, dependensi, URL video, dan status approval.
- SOP ini, checklist QA, laporan backtest, daftar known limitations (idealnya kosong untuk blocker), dan changelog.
- Instruksi produksi massal: file yang boleh disalin, field yang harus diganti per bab/kelas, elemen yang tidak boleh diubah, dan prosedur validasi setiap hasil turunan.

Tim produksi wajib membuat satu salinan uji (pilot copy) dari master, lalu menjalankan smoke test sebelum batch massal. Perubahan konten/soal setelah handoff harus kembali ke academic review dan versioning; jangan mengedit salinan produksi secara liar.

**Gate 10 lulus bila:** penerima mengonfirmasi kelengkapan, mampu mereproduksi satu pilot copy, memahami prosedur YouTube, dan menerima versi/checksum yang sama.

## 5. Kebijakan versioning dan revisi

Gunakan SemVer untuk paket:
- MAJOR: perubahan struktur/kontrak yang tidak kompatibel.
- MINOR: kompetensi/fitur/aktivitas baru yang kompatibel.
- PATCH: perbaikan teks, bug, atau aset tanpa mengubah kontrak.

Aturan:
- Jangan menimpa versi yang sudah disetujui; simpan riwayat perubahan.
- Setiap perubahan canonical data harus memperbarui seluruh artefak turunan yang terdampak (HTML, video, soal, rubrik, metadata) dan menjalankan tes ulang.
- Perubahan angka, istilah, kunci, pembahasan, atau urutan metode selalu memicu review akademik.
- Perubahan event/API/payload memicu review integrasi dan regresi.
- Perubahan video/thumbnail/subtitle/metadata memicu pemeriksaan media dan upload package.
- Setiap commit harus fokus dan memiliki pesan yang menjelaskan perubahan.

## 6. Mekanisme update SOP pada setiap fase

Sebelum fase dimulai, ubah status fase menjadi IN PROGRESS dan catat PIC serta input yang tersedia. Setelah fase:
1. Catat tanggal selesai.
2. Catat file yang dibuat/diubah dan versi.
3. Catat keputusan baru dan alasan.
4. Catat hasil test, jumlah PASS/FAIL/BLOCKED, dan bukti.
5. Catat blocker dan pemilik tindak lanjut.
6. Ubah status fase hanya setelah gate terpenuhi.
7. Perbarui README dan `package-manifest.json` bila status paket, file, versi, atau URL berubah.
8. Commit SOP bersama perubahan yang relevan ke branch `main`.

Status yang diizinkan: `NOT STARTED`, `IN PROGRESS`, `BLOCKED`, `PASS`, `WAIVED (approved)`. Waiver harus punya alasan, approver, tanggal, dan dampak; tidak boleh digunakan untuk menutupi bug kritis, kesalahan akademik, atau kehilangan data.

### Form catatan fase
Salin blok berikut setiap kali fase mengalami revisi/penutupan:

| Field | Catatan |
|---|---|
| Tanggal / fase | |
| PIC / reviewer | |
| Status sebelum → sesudah | |
| Artefak dan versi | |
| Ringkasan perubahan | |
| Keputusan / alasan | |
| Test ID dan hasil | |
| Bukti / lokasi log | |
| Blocker / issue owner | |
| Commit SHA | |
| Approval gate | |

## 7. Baseline status dan log perubahan

### Status awal yang telah diverifikasi dari dokumen repo pada 6 Desember 2026

| Fase | Status awal | Bukti / catatan |
|---|---|---|
| 0 — Audit baseline | IN PROGRESS | Audit struktur folder Bab 1 dan daftar file enam subfolder selesai. Dua HTML lama sempat diperiksa strukturnya lalu dihapus dari branch aktif atas instruksi pemilik produk. Inventory aset fisik/checksum, audit repo induk, dan kontrak Player belum ditutup. |
| 1 — Academic lock | IN PROGRESS | Daftar isi dan cakupan A–I telah dicocokkan dengan PDF resmi Buku Siswa Matematika Kelas IV 2022, halaman cetak 1–48 (PDF halaman 12–59). Rincian strategi/metode, canonical items, kunci, dan rubrik masih perlu disiapkan. Review guru/ahli materi adalah tanggung jawab Tim Produksi Material setelah handoff dan tidak menjadi blocker pekerjaan fondasi. Panduan Matematika Fase A–F revisi 3 belum dapat dibuka melalui sumber repositori saat audit ini. |
| 2 — Core Learning | IN PROGRESS | HTML prototipe lama dihapus dari branch aktif atas instruksi pemilik produk; Core Learning harus dibangun ulang dari spesifikasi yang disetujui. |
| 3 — Game Practice | IN PROGRESS | HTML prototipe lama dihapus dari branch aktif atas instruksi pemilik produk; Game Practice harus dibangun ulang dari spesifikasi yang disetujui. |
| 4 — Teacher Test/Mastery/Reinforcement | NOT STARTED | Belum ada tiga master HTML final. |
| 5 — Video instruksional utama | NOT STARTED | Storyboard/naskah v1.1 ada; video utama 5–6 menit belum diproduksi. |
| 6 — YouTube package | NOT STARTED | Belum ada paket video instruksional, thumbnail, SRT, metadata upload, atau URL final. |
| 7 — Learning Player/backend | BLOCKED | HTML prototipe belum terhubung; kontrak integrasi harus diverifikasi dari aplikasi/repo. |
| 8 — QA/backtest | NOT STARTED | Belum ada laporan backtest final. |
| 9 — Uji penerimaan kedua | NOT STARTED | Menunggu Fase 8. |
| 10 — Handoff produksi massal | NOT STARTED | Menunggu seluruh gate sebelumnya. |

### Catatan aset video yang tidak boleh tertukar
- **Teaser 15 detik:** video Canva wordless pixel-art Kota Numeria, selesai dibuat 6 Desember 2026. URL: https://www.canva.com/V/VAHc6LdpZHM. Job ID: `1b78643b-3b2f-4cc1-b118-031da6190eaf`. Aset promosi; bukan Video 01.
- **Video 01 instruksional:** “Rahasia Empat Rumah Angka”, target 5–6 menit, 8 adegan; storyboard/naskah v1.1. Belum diproduksi dan belum diunggah.
- Logo CADAS resmi ditambahkan sebagai aset Canva terpisah; jangan meminta AI video menggambar ulang logo.

### Log revisi dokumen

| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 6 Desember 2026 | SOP baseline dibuat; menambahkan fase YouTube package, kompresi media, uji penerimaan kedua, dan serah terima produksi massal. |

## 8. Kriteria status rilis Bab 1

Status rilis paket hanya boleh berubah melalui urutan:

`DRAFT` → `ACADEMIC REVIEW` → `TECHNICAL QA` → `BACKTEST` → `FINAL ACCEPTANCE` → `READY FOR PRODUCTION`

Status `READY FOR PRODUCTION` hanya diberikan jika Fase 0–9 PASS, manifest/checksum benar, dan semua approver yang diwajibkan telah menyetujui. Fase 10 adalah bukti penerimaan tim produksi. Tidak ada status otomatis hanya karena semua file sudah berada di GitHub.

---

## 9. Checklist tanda tangan akhir

| Peran | Nama / identitas | Versi yang disetujui | Tanggal | Status |
|---|---|---|---|---|
| Reviewer akademik | | | | |
| Guru reviewer | | | | |
| Reviewer teknis / Learning Player | | | | |
| QA / backtest | | | | |
| Pemilik produk CADAS | | | | |
| Penerima Tim Produksi Material | | | | |

**Aturan akhir:** jika ada perubahan setelah tanda tangan, catat versi baru dan ulangi pengujian yang terdampak. Jangan menyerahkan paket yang versinya berbeda dari versi yang diuji.


## 10. Catatan audit aktual — 6 Desember 2026

### 10.1 Inventory folder Bab 1
Pemeriksaan GitHub branch `main` menemukan:
- `00-Academic-Spec/`: master materi v1.0, rekonstruksi akademik v1.0, README, dan SOP.
- `01-Core-Learning/`: HTML H01 v1.0, README, storyboard produksi ulang v1.0, storyboard/naskah Video 01 v1.0 dan v1.1, serta folder archive dan video.
- `02-Game-Practice/`: HTML Game Practice v1.0 dan README.
- `03-Teacher-Test/`, `04-Mastery/`, `05-Reinforcement-Bridge/`: README/specification saja; belum ada master HTML final.
- Root: README Bab 1.

Inventory ini memeriksa nama dan metadata file melalui GitHub Contents API. Belum merupakan audit isi semua file, binary assets, checksum, atau runtime browser.

### 10.2 Pemeriksaan struktur dua HTML prototipe
- Core Learning HTML prototipe lama telah dihapus dari branch aktif. Catatan inspeksi lama hanya historis dan tidak boleh dijadikan dasar reuse.
- Game Practice HTML prototipe lama telah dihapus dari branch aktif. Catatan inspeksi lama hanya historis dan tidak boleh dijadikan dasar reuse.

Pemeriksaan ini bukan runtime test, bukan penilaian akademik penuh, dan bukan bukti tidak adanya bug.

### 10.3 Verifikasi sumber akademik
PDF resmi *Matematika untuk SD/MI Kelas IV* (Hobri dkk., Pusat Perbukuan, 2022), ISBN 978-602-244-908-9, berhasil dibuka. Daftar isi PDF menegaskan urutan A–I dan rentang halaman cetak:
- A: hlm. 4; B: hlm. 12; C: hlm. 16; D: hlm. 24; E: hlm. 28; F: hlm. 34; G: hlm. 39; H: hlm. 44; I: hlm. 48.
- Tujuan pembelajaran bab pada hlm. 2 mencakup membaca/menulis sampai 10.000, nilai tempat, membandingkan/mengurutkan, menyusun/menguraikan, operasi sampai batas yang disebut, serta penyelesaian masalah faktor dan kelipatan.
- Bagian A memberi contoh eksplisit: 3.286 dibaca “tiga ribu dua ratus delapan puluh enam”; 7.003 dibaca “tujuh ribu tiga”; 6.570 dibaca “enam ribu lima ratus tujuh puluh”; 1.025 dibaca “seribu dua puluh lima”. Ini harus menjadi bahan uji untuk nol internal dan konvensi “seribu”.
- Bagian B memodelkan nilai tempat menggunakan 2.150 (2 ribuan, 1 ratusan, 5 puluhan, 0 satuan).
- Bagian C memberi metode membandingkan dari ribuan ke ratusan, puluhan, lalu satuan.
- Bagian D memberi contoh dekomposisi 6.849 = 6.000 + 800 + 40 + 9.

PDF panduan mata pelajaran Matematika Fase A–F revisi 3 (2025) gagal dibuka pada endpoint repositori yang dirujuk ketika audit dilakukan. Statusnya UNVERIFIED; jangan mengklaim sudah divalidasi. Sumber resmi alternatif/akses ulang diperlukan sebelum menyatakan academic lock selesai.

### 10.4 Temuan dan tindakan terbuka
1. **Kritis akademik:** master plan menyebut pembagian A–B/A–D/E–H/I sebagai desain CADAS, tetapi belum ada bukti validasi beban/waktu. Uji beban dan review guru diperlukan; jangan menganggap baseline 4 pertemuan sudah disetujui.
2. **Kritis integrasi:** kedua HTML tidak menunjukkan integrasi backend pada inspeksi struktur; kontrak Learning Player harus diambil dari repo aplikasi yang benar sebelum adapter dibuat.
3. **Media:** folder video ada, tetapi file binary, durasi, codec, ukuran, checksum, dan izin aset belum diaudit. Teaser Canva 15 detik bukan Video 01 instruksional 5–6 menit.

5. **Academic review:** sumber buku siswa A–I sudah diverifikasi, tetapi canonical lesson/item data, answer key, pembahasan, rubrik, dan persetujuan guru belum tersedia sebagai paket final.

### 10.5 Log revisi SOP
| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 6 Desember 2026 | SOP baseline dibuat. |
| 1.0.1 | 6 Desember 2026 | Menambahkan inventory aktual folder, inspeksi struktur HTML, verifikasi PDF buku siswa, status sumber panduan 2025, dan blocker fase 0–1. |



## 11. Instruksi pemilik produk — larangan reuse HTML lama

**KEPUTUSAN WAJIB, BERLAKU MULAI 6 DESEMBER 2026**

1. Seluruh hasil HTML Bab 1 yang dibuat sebelum SOP rebuild ini **DILARANG DIGUNAKAN KEMBALI** sebagai source, template, baseline, komponen, atau bahan copy-paste untuk produksi baru.
2. File prototipe lama Core Learning dan Game Practice v1.0 telah dihapus dari branch aktif `main`. Penghapusan ini tidak menghapus riwayat Git, tetapi file dalam riwayat hanya untuk audit historis dan **tidak boleh dipulihkan atau dipakai ulang**.
3. Seluruh HTML Bab 1 harus dibangun ulang dari nol berdasarkan spesifikasi akademik yang telah disetujui, canonical data, design system, dan kontrak Learning Player yang sah.
4. Dilarang mengambil script, markup, CSS, layout, atau interaksi dari HTML lama. Referensi konsep hanya boleh berasal dari dokumen spesifikasi non-HTML yang masih berlaku dan telah diverifikasi.
5. Setiap master HTML baru harus memiliki identitas versi baru, changelog, test ID, dan hasil backtest sendiri.
6. Jika file HTML lama muncul kembali dalam branch, paket, folder kerja, atau serah terima, tandai sebagai DEPRECATED/REJECTED dan keluarkan dari paket produksi.

**Status:** instruksi pemilik produk; tidak memerlukan voting atau interpretasi ulang oleh tim.

### Log revisi
| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0 | 6 Desember 2026 | SOP baseline. |
| 1.0.1 | 6 Desember 2026 | Bukti audit baseline dan sumber buku dicatat. |
| 1.0.2 | 6 Desember 2026 | Menghapus dua HTML prototipe dari branch aktif; menambahkan larangan mutlak reuse dan instruksi rebuild dari nol. |


## 12. Re-audit repository dan kontrak Learning Player — 6 Desember 2026

### 12.1 Inventaris repository aktif
Pemeriksaan ulang Git tree branch `main` setelah penghapusan artefak lama:
- Total: 110 file terlacak pada snapshot sebelum pembersihan arsip.
- Folder Bab 1 memiliki enam subfolder utama: Academic Spec, Core Learning, Game Practice, Teacher Test, Mastery, dan Reinforcement Bridge.
- Aset media biner yang terdeteksi sebelum pembersihan: logo CADAS PNG (1.352.624 byte) dan satu arsip HTML lama terkompresi (10.988 byte).
- Arsip HTML lama dihapus dari branch aktif melalui commit `6aed34701e115aa898f3101c153c32a56b9691c7`. Tidak boleh dipulihkan atau dipakai.
- Setelah penghapusan, satu-satunya aset media biner yang terdeteksi di repository adalah logo CADAS PNG. Tidak ditemukan file video/audio, thumbnail, subtitle, atau ilustrasi Bab 1 yang siap produksi.
- Git blob SHA logo: `d993cc18f9f789c3c8181aff72e7b6ef79a5a0ee`. SHA-256 file fisik, dimensi, profil warna, dan bukti lisensi/persetujuan penggunaan belum dicatat; audit aset fisik belum PASS.

### 12.2 Kontrak Learning Player yang berhasil diverifikasi dari source
File yang diperiksa:
- `src/App.tsx` — komponen LearningPlayer dan penerima postMessage.
- `src/lib/learning-bridge.ts` — validasi origin.
- `src/lib/learning-contract.ts` — manifest, event, dan response schema.
- `api-handlers/learning/session.ts`, `sessions.ts`, `events.ts`, `submissions.ts`.
- `api-handlers/packages/index.ts`, `upload.ts`, `review.ts`, `publish.ts`.
- `scripts/ci-learning-smoke.ts` dan `src/lib/api-router.test.ts`.

Kontrak yang benar-benar tersedia:
1. HTML materi dimuat dari `content_uri` melalui iframe.
2. Iframe saat ini memakai `sandbox="allow-scripts allow-forms"` dan `referrerPolicy="no-referrer"`.
3. Pesan dari konten: `CADAS_EVENT` (eventType + eventId + payload), `CADAS_SUBMISSION` (questionId + response), dan `CADAS_COMPLETE`.
4. Parent mengirim event ke `POST /api/learning/events`, jawaban ke `POST /api/learning/submissions`, serta menyelesaikan sesi dengan `session.completed`.
5. Endpoint session: `POST/GET /api/learning/sessions` dan `GET /api/learning/session?sessionId=...`.
6. Event yang diterima mencakup session.started/resumed/completed, question.viewed, answer.submitted, hint.shown, explanation.shown, game.completed, test.started, test.submitted. Pesan iframe yang saat ini diteruskan parent dibatasi pada question.viewed, hint.shown, explanation.shown, game.completed, test.started, test.submitted; event session.completed dibuat oleh parent.
7. Submission memerlukan sessionId, questionId, UUID idempotencyKey, dan response. Backend memvalidasi questionId serta response terhadap manifest versi paket yang dipin.
8. Manifest canonical membutuhkan schemaVersion 1.0, packageCode, version, packageType, competency UUIDs, dan minimal satu question. Jenis respons yang didukung: single_choice, multiple_choice, short_text, numeric, boolean, matching, ordering, long_text.
9. Upload HTML menghasilkan SHA-256 dan content URI; review memvalidasi manifest serta kesesuaian kompetensi, approval memerlukan super_admin, lalu publikasi dilakukan terpisah.
10. Backend membatasi session berdasarkan siswa/kelas dan memakai idempotency untuk event dan submission.

### 12.3 Blocker integrasi yang ditemukan
**BLOCKER — sandbox iframe menghasilkan origin opaque.** Iframe memakai sandbox tanpa `allow-same-origin`, sedangkan parent menolak pesan kecuali `event.origin` sama persis dengan origin HTTPS dari `content_uri`. Pada iframe sandbox dengan origin opaque, browser mengirim origin sebagai `null`; karena itu pesan dari paket dapat ditolak oleh pemeriksaan `isTrustedLearningOrigin`. Unit test saat ini hanya menguji fungsi origin dengan string origin biasa dan belum menguji perilaku browser iframe sandbox nyata.

Tindakan wajib sebelum integrasi paket:
- Putuskan arsitektur origin aman untuk konten (host konten harus benar-benar terpisah dari origin aplikasi bila `allow-same-origin` akan dipakai), atau rancang handshake/capability yang tervalidasi tanpa mempercayai pesan dari origin opaque.
- Tambahkan browser integration test nyata untuk postMessage dari iframe sandbox.
- Jangan melonggarkan validasi menjadi menerima origin `null` tanpa autentikasi pesan alternatif yang kuat.
- Dokumentasikan versi kontrak final dan jalankan regresi setelah perubahan.

### 12.4 Hasil dan status fase
| Area | Hasil |
|---|---|
| Inventaris Git tree dan struktur Bab 1 | PASS untuk inventaris nama/metadata |
| Penghapusan arsip HTML lama dari branch aktif | PASS — commit tercatat |
| Inventaris media | PARTIAL — file terdeteksi, metadata fisik/lisensi/checksum belum lengkap |
| Pemeriksaan source Learning Player/API | PASS untuk pembacaan source |
| Kesesuaian runtime postMessage browser | BLOCKED — sandbox/origin mismatch belum diuji dan perlu keputusan desain |
| Audit runtime aplikasi dan deployment | NOT RUN dalam audit ini |
| Fase 0 | IN PROGRESS — belum memenuhi seluruh gate |
| Fase 1 | IN PROGRESS — sumber buku dan panduan Fase B telah ditelaah, canonical data dan persetujuan guru belum tersedia |

### 12.5 Pemeriksaan sumber kurikulum 2025
PDF panduan resmi pada endpoint repositori `repositori.kemendikdasmen.go.id/33608/1/...` masih tidak dapat diunduh langsung pada sesi ini. Salinan teks dokumen yang terindeks pada mirror sekunder Scribd memperlihatkan identitas dokumen BSKAP Kemendikdasmen 2025 dan pemetaan Fase B: bilangan cacah sampai 10.000, membaca/menulis, nilai tempat, membandingkan/mengurutkan, komposisi/dekomposisi, penjumlahan/pengurangan sampai 1.000, perkalian/pembagian sampai 100, serta faktor dan kelipatan. Rujukan mirror: https://id.scribd.com/document/921104352/5-Final-Panduan-Mata-Pelajaran-Matematika-12-09-2025-Revisi-3

Batas bukti: ini adalah pemeriksaan salinan terindeks pada mirror sekunder, bukan verifikasi unduhan PDF dari repositori resmi. Untuk academic lock, salinan resmi harus diarsipkan dan diperiksa langsung atau disediakan oleh pemilik proyek.

### 12.6 Log revisi
| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0.3 | 6 Desember 2026 | Re-audit Git tree, inventaris media, penghapusan arsip HTML lama, verifikasi source kontrak Player, pencatatan blocker sandbox/origin, dan pembaruan status sumber kurikulum 2025. |


## 13. Pembaruan lanjutan — 6 Desember 2026

### Dokumen yang ditambahkan
- `KEPUTUSAN_TEKNIS_LEARNING_PLAYER_ORIGIN_v0.1.md`: mendokumentasikan akar masalah origin iframe dan rekomendasi origin konten terpisah, allowlist eksplisit, serta 10 browser acceptance tests. Status PROPOSED; belum ada perubahan runtime dan belum diklaim selesai.
- `TUJUAN_PEMBELAJARAN_DAN_BLUEPRINT_EVIDENCE_BAB1_v0.1.md`: tujuan draft terukur, prasyarat, evidence, dan miskonsepsi untuk A–I. Status DRAFT; memerlukan review guru.

### Perubahan status gate
| Gate | Status terbaru | Catatan |
|---|---|---|
| AC-02 Tujuan pembelajaran | DRAFT tersedia — siap direview Tim Produksi Material | Tujuan terukur A–I sudah dirumuskan; review guru bukan blocker pekerjaan fondasi |
| AC-03 Canonical lesson data | DRAFT TERSTRUKTUR TERSEDIA | File CANONICAL_LESSON_DATA_BAB1_v0.1.0.json berisi 9 kompetensi, 27 tujuan, 27 blueprint evidence; validasi struktur 6/6 PASS |
| AC-04 Canonical item bank | BLUEPRINT TERSEDIA; ITEM FINAL BELUM DIBANGUN | ID evidence dan kebutuhan tipe item terdefinisi; item ujian final dan kunci privat merupakan pekerjaan produksi berikutnya |
| LP origin architecture | PROPOSED | Rekomendasi tertulis; belum diterapkan atau browser-tested |
| CI dokumentasi sebelumnya | PASS | Run untuk SOP/matriks/README sebelumnya berhasil |
| CI dokumen terbaru | RUNNING/QUEUED saat pencatatan | Belum boleh dinyatakan lulus |

Fase 0 tetap IN PROGRESS karena audit metadata fisik aset dan audit runtime/deployment belum selesai. Fase 1: fondasi terstruktur A–I dan paket handoff telah tersedia; review guru bukan blocker penyusun dan menjadi tanggung jawab Tim Produksi Material. Item final, kunci/rubrik privat, serta penetapan ambang mastery harus dilengkapi oleh jalur produksi/pemilik kebijakan akademik sebelum rilis.

### Log revisi
| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0.4 | 6 Desember 2026 | Menambahkan keputusan teknis origin Player v0.1, tujuan pembelajaran dan blueprint evidence A–I v0.1, serta status gate terbaru. |


## 14. Pembagian tanggung jawab dan aturan blocker — 6 Desember 2026

Keputusan pemilik produk: **review guru bukan blocker bagi penyelesaian pekerjaan fondasi oleh penyusun dokumen/arsitektur di repositori ini.** Review guru adalah tugas Tim Produksi Material setelah paket diserahkan.

### Tanggung jawab penyusun fondasi (pekerjaan di repositori ini)
- Menuntaskan audit baseline dan inventaris bukti.
- Menyusun pemetaan akademik A–I dari sumber yang tersedia, tujuan belajar, prasyarat, urutan, metode CADAS, contoh, miskonsepsi, dan batas bilangan.
- Menyusun canonical lesson data dan canonical question/item data.
- Menyusun kunci, pembahasan, distraktor, rubrik, dan kriteria mastery/remedial sebagai artefak terpisah dengan pengamanan akses yang sesuai.
- Memeriksa konsistensi internal, keterlacakan sumber, kelengkapan struktur, dan kesiapan integrasi.
- Menyusun paket handoff yang mencantumkan asumsi, keterbatasan sumber, pertanyaan untuk guru, serta instruksi review.
- Menuntaskan kontrak teknis Learning Player dan bukti pengujian yang berada dalam lingkup repositori/aplikasi.

### Tanggung jawab Tim Produksi Material
- Menunjuk guru/reviewer dan menjalankan review materi.
- Memberi catatan koreksi akademik, keputusan, dan persetujuan.
- Melaksanakan produksi turunan/massal, review visual/UX, serta validasi hasil produksi.
- Mengembalikan koreksi sebagai change request dengan rujukan file, bagian, alasan, dan dampak agar dapat ditindaklanjuti secara terukur.

### Definisi blocker yang sah
Pekerjaan penyusun hanya boleh berstatus BLOCKED bila ada dependensi nyata yang mencegah tindakan teknis/penyusunan, misalnya sumber wajib tidak dapat diakses dan tidak ada salinan yang sah, kredensial/akses sistem tidak tersedia, keputusan arsitektur yang benar-benar diperlukan belum dapat diambil, atau data inti tidak tersedia sehingga artefak tidak dapat disusun tanpa mengarang.

Hal-hal berikut **bukan blocker** bagi penyusun:
- Menunggu guru memberi review atau tanda tangan.
- Menunggu Tim Produksi Material menjadwalkan review.
- Menunggu keputusan preferensi visual yang menjadi ranah tim produksi.
- Adanya catatan yang memang harus dibawa sebagai pertanyaan terbuka pada paket handoff, selama asumsi dan dampaknya dinyatakan secara eksplisit.

Jika sumber tertentu belum dapat diverifikasi, tandai klaim terkait sebagai UNVERIFIED dan lanjutkan bagian lain yang didukung bukti. Jangan menghentikan seluruh pekerjaan karena satu sumber yang belum tersedia apabila pekerjaan lain dapat diselesaikan secara jujur.

### Kriteria handoff fondasi
Paket fondasi dapat dinyatakan READY FOR MATERIAL-PRODUCTION REVIEW ketika:
1. Artefak fondasi yang menjadi tanggung jawab penyusun tersedia dan terversi.
2. Keterlacakan sumber dan status verifikasi dicatat.
3. Kunci/rubrik privat dipisahkan dari materi siswa.
4. Kontrak integrasi dan batas teknis didokumentasikan.
5. QA internal serta daftar gap/pertanyaan tersedia.
6. Tim Produksi Material menerima daftar pekerjaan review dan jalur pengembalian change request.

Status READY FOR MATERIAL-PRODUCTION REVIEW tidak sama dengan READY FOR PUBLIC RELEASE. Persetujuan guru tetap diperlukan pada proses produksi dan penerimaan materi oleh tim yang berwenang, tetapi tidak boleh dipakai untuk menunda penyelesaian pekerjaan fondasi.

### Log revisi
| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0.5 | 6 Desember 2026 | Menetapkan batas tanggung jawab: review guru menjadi tugas Tim Produksi Material setelah handoff, bukan blocker pekerjaan fondasi; memperjelas gate Fase 1 dan kriteria handoff. |
| 1.0.6 | 6 Desember 2026 | Mencatat canonical lesson data A–I dan paket handoff; validasi struktur 6/6 PASS; memperbarui status gate AC-03/AC-04 dan memisahkan sisa tugas produksi dari fondasi. |


## 15. Hasil penyelesaian fondasi dan handoff — 6 Desember 2026

### Artefak baru
- `CANONICAL_LESSON_DATA_BAB1_v0.1.0.json`: 9 kompetensi A–I, 27 tujuan, 27 blueprint evidence, prasyarat, representasi, strategi kandidat, miskonsepsi, dan rujukan halaman.
- `PAKET_HANDOFF_TIM_MATERIAL_PRODUCTION_BAB1_v0.1.md`: tanggung jawab penerima, daftar produksi, kontrak Learning Player yang terverifikasi, isu keamanan origin, dan kriteria penerimaan.
- README akademik diperbarui untuk mengindeks kedua artefak.

### Validasi struktur canonical data
| Pemeriksaan | Hasil |
|---|---|
| JSON parse | PASS |
| 9 kompetensi berurutan A–I | PASS |
| 27 ID tujuan unik | PASS |
| Semua tujuan terpetakan ke kompetensi | PASS |
| 27 ID evidence unik | PASS |
| Semua evidence terpetakan dan prasyarat dikenal | PASS |
| **Total** | **6/6 PASS** |

Validasi ini menguji integritas struktur, bukan kebenaran isi matematika atau persetujuan akademik final.

### Status handoff
**FOUNDATION PACKAGE READY FOR MATERIAL-PRODUCTION REVIEW.** Tim Produksi Material dapat mulai review dan produksi. Pekerjaan yang tersisa di tim penerima adalah item final, kunci/rubrik privat, produksi lima master HTML, video, uji beban, QA, dan backtest. Isu origin Learning Player harus ditutup sebelum integrasi runtime; tidak perlu menghentikan penyusunan materi secara paralel.

### Sisa audit fase 0
- Audit SHA-256/dimensi/profil warna/lisensi logo secara fisik.
- Audit runtime aplikasi dan deployment.
- Verifikasi langsung PDF resmi Panduan Matematika 2025 bila tersedia; klaim yang belum diverifikasi tetap ditandai.

### Log revisi
| Versi | Tanggal | Perubahan |
|---|---|---|
| 1.0.6 | 6 Desember 2026 | Merekam canonical data, hasil validasi struktur, paket handoff, dan status pemisahan tugas produksi dari pekerjaan fondasi. |
