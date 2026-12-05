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
