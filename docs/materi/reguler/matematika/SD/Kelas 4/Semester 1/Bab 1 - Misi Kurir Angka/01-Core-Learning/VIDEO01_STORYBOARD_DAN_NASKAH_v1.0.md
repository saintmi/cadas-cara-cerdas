# Produksi Baru — Video 01 + HTML5 Core Learning
## Episode: Rahasia Empat Rumah Angka

- Package: `CADAS-MATH-G04-S1-C01-H01`
- Bab: Bilangan Cacah sampai 10.000
- Fokus video/HTML pertama: membaca dan menulis bilangan sampai 10.000; pengantar nilai tempat.
- Durasi video target: 5–6 menit (di luar jeda interaktif opsional).
- Durasi Core Learning HTML target: 20–25 menit.
- Status: DRAFT PRODUKSI BARU. Bukan rekonstruksi media lama.

## 1. Premis cerita dan identitas visual

Di Kota Numeria, paket-paket penting harus dikirim ke alamat angka yang benar. Siswa bergabung dengan Kurir CADAS dan robot kecil bernama DIGI untuk membaca kode paket, mengisi empat rumah angka, dan memastikan nol tidak membuat alamat berubah.

Logo resmi CADAS digunakan dari `docs/assets/brand/cadas-logo.png`. Jangan menggambar ulang wordmark. Gunakan navy sebagai warna struktur dan warna huruf logo (merah, kuning, biru, hijau, ungu) sebagai aksen. Kota Numeria, karakter, ikon, tombol, dan reward harus konsisten antara video dan HTML. Area penjelasan dibuat bersih, kontras, dan tidak terlalu ramai.

## 2. Kontrak sinkronisasi video ↔ HTML

| Canonical concept | Video | HTML |
|---|---|---|
| Empat rumah angka | Visual 4 kolom | Tabel interaktif 4 kolom |
| 3.286 | Contoh utama | Contoh interaktif yang sama |
| 3 ribuan, 2 ratusan, 8 puluhan, 6 satuan | Animasi digit masuk rumah | Siswa menempatkan digit ke kolom |
| 3.000 + 200 + 80 + 6 | Nilai tiap rumah dijumlahkan | Bentuk panjang ditampilkan/dibangun |
| 7.003 | Contoh nol di tengah | Latihan nol ratusan dan puluhan |
| 1.025 | Satu ribu, bukan satu ribu? | Latihan penulisan nama bilangan |
| 5.091 | Pertanyaan transfer singkat | Exit check |

Video tidak boleh menggunakan contoh tambahan atau istilah berbeda dari tabel ini tanpa memperbarui canonical source dan HTML bersamaan.

## 3. Storyboard video baru

| Adegan | Durasi | Visual | Narasi / pesan inti | Aktivitas yang menyambung di HTML |
|---|---:|---|---|---|
| 01 Logo & hook | 0:00–0:20 | Logo CADAS; peta Kota Numeria; paket dengan kode 3.286 | “Halo, Penjelajah Angka! Selamat datang di CADAS. Ada paket yang harus dikirim ke alamat yang tepat. Bisakah kamu membaca kodenya?” | Siswa melihat misi 3.286. |
| 02 Misi empat rumah | 0:20–0:55 | Empat rumah: ribuan, ratusan, puluhan, satuan | “Setiap angka punya rumah. Dari kiri: ribuan, ratusan, puluhan, lalu satuan.” | Empat kolom muncul, label dapat diketuk. |
| 03 Bongkar kode 3.286 | 0:55–1:55 | Digit 3,2,8,6 melompat ke empat kolom | “Tiga berada di rumah ribuan, dua di ratusan, delapan di puluhan, enam di satuan.” | Siswa menempatkan digit yang sama. |
| 04 Gabungkan nilai | 1:55–2:35 | 3.000 + 200 + 80 + 6 → 3.286 | “Nilai angka bergantung pada rumahnya. Tiga di rumah ribuan bernilai tiga ribu.” | Bentuk panjang interaktif. |
| 05 Misteri nol: 7.003 | 2:35–3:30 | Kolom 7|0|0|3; rumah kosong menyala | “Nol menunjukkan tidak ada ratusan dan puluhan. Kita tidak mengucapkan rumah yang kosong. Tujuh ribu tiga.” | Siswa mengisi bacaan 7.003; feedback menyorot dua kolom nol. |
| 06 Menulis dari kata | 3:30–4:15 | “Seribu dua puluh lima” berubah menjadi 1|0|2|5 | “Dengar nama bilangannya, lalu letakkan setiap angka pada rumah yang benar. Seribu ditulis 1.000, bukan 1.000 dengan kata satu ribu.” | Drag/tap digit ke 1.025. |
| 07 Tantangan cepat tanpa timer | 4:15–5:05 | 5.091 muncul, jeda visual untuk berpikir | “Sekarang giliranmu. Lima ribu sembilan puluh satu. Kode angkanya bagaimana?” | Exit question identik 5.091. |
| 08 CTA & transisi | 5:05–5:35 | Kurir CADAS mengajak masuk ke game Scanner Digit; logo dan URL | “Hebat! Kamu sudah membuka gerbang pertama. Lanjutkan petualangan belajar bersama CADAS. Ajak Ayah atau Bunda mengunjungi lescadas.site. Bukan sekadar belajar. Belajar menjadi lebih cerdas!” | Tombol “Mulai Level 1 — Scanner Digit”. |

## 4. Naskah narator video (draft)

**Adegan 01**

“Halo, Penjelajah Angka! Selamat datang di CADAS, Cara Cerdas. Hari ini kita akan membantu Kurir Numeria mengirim paket ke alamat yang tepat. Tetapi, ada satu masalah. Kode paket ini tertulis 3.286. Bagaimana cara membacanya?”

**Adegan 02**

“Perhatikan empat rumah angka. Dari kiri ke kanan, rumah pertama adalah ribuan, lalu ratusan, puluhan, dan satuan. Setiap digit harus tinggal di rumah yang tepat.”

**Adegan 03**

“Pada bilangan 3.286, angka 3 berada di rumah ribuan. Angka 2 berada di rumah ratusan. Angka 8 berada di rumah puluhan. Dan angka 6 berada di rumah satuan. Jadi, bilangan ini dibaca tiga ribu dua ratus delapan puluh enam.”

**Adegan 04**

“Kita juga dapat melihat nilai setiap digit. Tiga ribuan bernilai tiga ribu. Dua ratusan bernilai dua ratus. Delapan puluhan bernilai delapan puluh. Enam satuan bernilai enam. Jika digabungkan, hasilnya tiga ribu dua ratus delapan puluh enam.”

**Adegan 05**

“Sekarang, lihat bilangan 7.003. Angka tujuh berada di rumah ribuan. Rumah ratusan dan puluhan berisi nol. Nol menunjukkan tidak ada ratusan dan tidak ada puluhan. Kita tidak perlu mengucapkan rumah yang kosong. Jadi, 7.003 dibaca tujuh ribu tiga.”

**Adegan 06**

“Bagaimana jika kita mendengar nama bilangan lalu harus menuliskannya? Seribu dua puluh lima. Seribu ditulis satu pada rumah ribuan. Tidak ada ratusan, jadi tulis nol. Dua puluh berarti dua di rumah puluhan. Lima berada di rumah satuan. Hasilnya 1.025.”

**Adegan 07**

“Sekarang giliranmu. Lima ribu sembilan puluh satu. Coba pikirkan, angka apa yang harus masuk ke setiap rumah? Jeda sebentar dan temukan jawabannya.”

**Adegan 08**

“Hebat! Kamu telah membuka gerbang pertama Kota Numeria. Sekarang lanjutkan permainan dan latihan interaktifmu di CADAS. Ajak Ayah atau Bunda mengunjungi lescadas.site. CADAS, bukan sekadar belajar. Belajar menjadi lebih cerdas!”

## 5. Rancangan HTML5 Core Learning

1. **Hero / mission briefing:** logo, peta mini, Kurir CADAS + DIGI, tujuan belajar, tombol mulai.
2. **Video lesson:** embed video YouTube final setelah tersedia. Sebelum URL final ada, gunakan panel poster dengan status “Video sedang diproduksi”; jangan menaruh ID palsu. Sediakan transkrip HTML yang sama dengan naskah.
3. **Interactive concept:** empat rumah angka; siswa dapat memilih digit dan melihat nama tempat serta nilainya.
4. **Worked example:** 3.286 → 3.000 + 200 + 80 + 6.
5. **Zero mystery:** bandingkan tabel 7.003 dengan bacaan “tujuh ribu tiga”; visualisasi rumah kosong.
6. **Reverse build:** “seribu dua puluh lima” → 1.025.
7. **Guided practice:** latihan baru dengan feedback yang menjelaskan kesalahan.
8. **Checkpoint:** 5.091, respons pertama dan bantuan dicatat sesuai Learning Player.
9. **Transition:** buka level Scanner Digit hanya setelah checkpoint selesai/assignment ditugaskan.

## 6. Aturan UX dan game

- Tidak ada timer wajib pada penjelasan atau first attempt.
- Salah jawab tidak mengurangi nyawa atau mempermalukan siswa.
- Feedback menunjukkan rumah angka yang perlu diperiksa, bukan langsung memberi jawaban final.
- Drag-and-drop selalu memiliki alternatif tap/click dan keyboard.
- Animasi tidak menghambat siswa; sediakan reduced-motion.
- Game reward tidak dihitung sebagai mastery.
- Video boleh diulang, tetapi menonton video bukan bukti penguasaan.
- Progress dan evidence mengikuti kontrak Learning Player yang telah disahkan; jangan membuat endpoint/event sendiri.
- Jangan memasukkan answer key guru ke HTML publik.

## 7. CTA YouTube

Pembuka ringkas: “Video ini dipersembahkan oleh CADAS — Cara Cerdas. Yuk, belajar dengan petualangan yang menyenangkan!”

Penutup: “Lanjutkan permainan dan belajar interaktif bersama CADAS. Ajak Ayah atau Bunda mengunjungi https://lescadas.site/. Bukan sekadar belajar. Belajar menjadi lebih cerdas!”

Deskripsi: “Belajar membaca dan menulis bilangan sampai 10.000 bersama CADAS. Lanjutkan petualangan belajar, permainan, dan latihan interaktif di https://lescadas.site/ bersama pendamping orang tua/wali.”

## 8. Kriteria penerimaan

- Setiap contoh angka/narasi di video sama dengan HTML.
- Video mengajarkan hanya kompetensi A dan pengantar B.
- HTML mengajarkan konsep walau video gagal dimuat.
- Video memiliki caption, transkrip, poster, fallback link.
- Semua interaksi lolos touch, mouse, keyboard, mobile, tablet, desktop.
- Zero-place examples and accepted answers pass backtest.
- No answer key or secret is present in public HTML.
- Learning Player progress/evidence contract verified.
- Guru dapat melihat evidence dan memutuskan tindak lanjut.
