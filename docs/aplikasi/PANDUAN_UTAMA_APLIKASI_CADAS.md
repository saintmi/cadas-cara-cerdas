# CADAS
## APPLICATION & HTML LEARNING PLATFORM BLUEPRINT
**Product Blueprint — Version 1.0**

**Brand:** CADAS — Cara Cerdas  
**Initial Product:** CADAS Matematika  
**Product Direction:** Multi-subject Education Platform  
**Business Model:** Hybrid Learning Institution (Online & Offline)  
**Document Scope:** Application, Platform Architecture, HTML Learning Experience, Assessment Intelligence, and Operational Systems.

---

# 1. EXECUTIVE SUMMARY

CADAS adalah lembaga pembelajaran berbasis teknologi yang menggabungkan pembelajaran tatap muka dan online dalam satu sistem terintegrasi.

CADAS dirancang untuk berkembang menjadi platform pendidikan multi-subject, dimulai dari CADAS Matematika dan dapat diperluas ke mata pelajaran lain.

CADAS bukan sekolah formal. CADAS merupakan lembaga les yang menyelenggarakan kelas reguler dan program khusus, termasuk persiapan Tes Kemampuan Akademik (TKA).

Keunggulan CADAS terletak pada perpaduan antara:

- Pembelajaran yang dirancang dan dipandu manusia.
- Metode pembelajaran resmi CADAS yang terstandardisasi.
- Pengalaman belajar online melalui HTML interaktif.
- Pembelajaran dan pendampingan langsung oleh guru.
- Sistem asesmen dan analisis perkembangan siswa berbantuan AI.
- Pemantauan perkembangan siswa oleh guru, orang tua, dan pengelola akademik.

**Tagline:**

> Bukan sekadar belajar. Belajar menjadi lebih cerdas.

Prinsip utama produk:

**Guru dan tim akademik bertanggung jawab atas pembelajaran. HTML menjadi media tunggal penyampaian materi belajar siswa. AI bertanggung jawab membantu asesmen, analisis, evaluasi, dan pelaporan.**

AI bukan pengganti guru dan bukan pengajar langsung bagi siswa.

---

# 2. PRODUCT VISION & PRINCIPLES

## 2.1 Visi

Membangun lembaga pembelajaran multi-subject yang mampu menghasilkan siswa dengan pemahaman kuat, penguasaan metode yang tepat, kemampuan menyelesaikan masalah secara efisien, serta kesiapan menghadapi evaluasi akademik.

## 2.2 Prinsip produk

1. **Human-led learning:** Pembelajaran dirancang dan dipimpin oleh guru serta tim akademik.
2. **HTML-first learning delivery:** Semua materi dan metode pembelajaran siswa dikemas dalam satu pengalaman belajar berbasis HTML.
3. **Mastery-oriented:** Kemajuan siswa ditentukan oleh bukti penguasaan kompetensi, bukan sekadar penyelesaian materi.
4. **Method-aware:** Sistem membedakan pemahaman konsep, metode standar, dan metode cepat CADAS.
5. **AI-assisted assessment:** AI membantu menilai, menganalisis, dan melaporkan perkembangan siswa.
6. **Teacher accountability:** Keputusan akademik dan intervensi pembelajaran tetap berada pada guru dan tim akademik.
7. **Multi-subject scalability:** Sistem harus dapat diperluas ke berbagai mata pelajaran tanpa membangun ulang seluruh platform.
8. **Evidence-based progress:** Setiap kesimpulan tentang kemampuan siswa harus memiliki bukti dari hasil pengerjaan atau asesmen.

---

# 3. PRODUCT SCOPE

## 3.1 Ruang lingkup platform

Platform CADAS mencakup:

- Website dan aplikasi siswa.
- Sistem kelas dan program belajar.
- HTML Learning Player.
- Sistem penugasan dan progres belajar.
- Sistem asesmen dan evaluasi.
- AI Student Assessment & Learning Intelligence.
- Dashboard guru.
- Dashboard orang tua.
- Dashboard akademik.
- Dashboard administrator.
- Sistem pengelolaan siswa, kelas, guru, dan jadwal.
- Sistem pelaporan dan notifikasi.
- Integrasi video YouTube.
- Integrasi penyimpanan dan database.
- Sistem keamanan, audit, dan versioning.

## 3.2 Produk akademik

Program pembelajaran utama:

**CADAS Regular**
- Pembelajaran jangka panjang.
- Penguatan konsep.
- Penguasaan kompetensi.
- Latihan dan evaluasi bertahap.
- Retensi pengetahuan.

**CADAS TKA Intensive**
- Diagnosis kemampuan awal.
- Pemetaan kompetensi terhadap blueprint TKA.
- Penguatan prasyarat yang belum dikuasai.
- Latihan berorientasi ujian.
- Strategi penyelesaian soal.
- Latihan dengan batas waktu.
- Simulasi dan evaluasi kesiapan.

Keduanya menggunakan kerangka kompetensi akademik CADAS yang saling terhubung.

Sistem harus memungkinkan siswa mengikuti program reguler dan program intensif tanpa membuat riwayat kompetensi yang terpisah atau saling bertentangan.

---

# 4. LEARNING DELIVERY ARCHITECTURE

## 4.1 HTML sebagai format tunggal pembelajaran siswa

Ini merupakan keputusan arsitektur utama CADAS.

**Seluruh materi dan metode pembelajaran yang diakses siswa harus terintegrasi dalam HTML.**

Satu tugas atau satu paket pembelajaran siswa disajikan sebagai satu pengalaman HTML terpadu.

Tidak boleh ada pemisahan pengalaman belajar menjadi:
- Modul PDF terpisah.
- Video sebagai tugas belajar yang berdiri sendiri.
- Bacaan yang harus dibuka pada halaman atau dokumen terpisah.
- Latihan yang tidak terintegrasi dengan materi pembelajaran terkait.

Aset internal seperti gambar, audio, atau dokumen dapat digunakan sebagai bagian dari paket, tetapi pengalaman belajar siswa tetap melalui HTML Learning Player.

## 4.2 Komponen dalam satu paket HTML

Sesuai kebutuhan kompetensi, satu paket HTML dapat mengintegrasikan:

- Tujuan pembelajaran.
- Materi bacaan.
- Penjelasan dan ilustrasi.
- Metode resmi CADAS.
- Rumus dan teknik hafalan.
- Contoh penyelesaian soal.
- Video YouTube yang di-embed.
- Latihan interaktif.
- Pilihan ganda.
- Multiple answer.
- Benar atau salah.
- Matching.
- Isian singkat.
- Jawaban numerik.
- Esai terstruktur.
- Aktivitas dengan batas waktu.
- Simulasi dan permainan edukatif.
- Instrumen pembuktian penguasaan.
- Penyimpanan progres dan status penyelesaian.

Tidak semua komponen harus muncul dalam setiap paket. Pemilihannya mengikuti kebutuhan kompetensi dan rancangan akademik.

## 4.3 Video YouTube

Video pembelajaran ditampilkan menggunakan YouTube embed.

Ketentuan:
- Video menjadi bagian dari halaman HTML.
- Siswa tidak diarahkan ke video sebagai pengalaman belajar terpisah.
- Identitas video dan metadata harus dapat dikaitkan dengan paket pembelajaran.
- Sistem harus menangani video yang tidak tersedia, dibatasi, atau gagal dimuat.
- Status menonton video tidak otomatis dianggap sebagai bukti penguasaan kompetensi.
- Sistem tidak boleh menganggap video sudah ditonton hanya karena halaman dibuka.

## 4.4 HTML Learning Player

Aplikasi harus menyediakan satu komponen utama bernama HTML Learning Player.

Fungsi:
- Memuat paket HTML yang sudah disetujui dan dipublikasikan.
- Menampilkan seluruh komponen pembelajaran dalam satu pengalaman.
- Menyediakan navigasi internal.
- Menyimpan progres siswa.
- Mengelola jawaban dan pengumpulan tugas.
- Mengirim data asesmen ke backend.
- Melanjutkan pembelajaran dari progres terakhir.
- Menangani tampilan desktop, tablet, dan ponsel.
- Menjaga keamanan eksekusi HTML pihak ketiga atau HTML hasil generator LLM.

HTML Learning Player bukan editor materi. Fungsinya adalah menjalankan paket pembelajaran yang telah melalui proses validasi dan publikasi.

## 4.5 Format dan identitas paket

Setiap paket HTML harus mempunyai identitas yang konsisten, sekurang-kurangnya:

- Package ID.
- Subject ID.
- Level atau kelas.
- Competency ID.
- Package version.
- Learning objectives.
- Assessment configuration.
- Asset references.
- Publication status.
- Created by.
- Reviewed by.
- Approved by.
- Published timestamp.

Setiap penugasan siswa harus menunjuk ke versi paket tertentu.

Perubahan materi tidak boleh mengubah secara diam-diam paket yang sedang atau telah dikerjakan siswa.

---

# 5. LEARNING MODEL

## 5.1 Model hybrid

CADAS menggunakan kombinasi pembelajaran online dan tatap muka.

Model operasional dasar yang direncanakan:

- 3 sesi online per minggu.
- 1 sesi tatap muka bersama guru per minggu.

Satu sesi belajar dapat terdiri dari materi, video, latihan, dan asesmen yang semuanya terintegrasi dalam HTML.

Sesi tatap muka digunakan untuk intervensi dan penguatan pembelajaran berdasarkan kebutuhan siswa.

## 5.2 Peran sesi online

Sesi online digunakan untuk:
- Mengakses materi pembelajaran.
- Mengikuti video dan demonstrasi.
- Mempelajari metode CADAS.
- Mengerjakan latihan.
- Menyelesaikan asesmen.
- Menunjukkan penguasaan kompetensi.
- Menyimpan progres belajar.

## 5.3 Peran sesi tatap muka

Guru menggunakan hasil analisis pembelajaran untuk:
- Menguatkan kompetensi yang belum dikuasai.
- Menangani kesalahan yang berulang.
- Membantu siswa yang memahami konsep tetapi lambat menyelesaikan soal.
- Memverifikasi metode alternatif yang belum dapat dipastikan.
- Memberikan pengayaan.
- Melakukan evaluasi langsung bila diperlukan.

Guru tetap mempunyai kewenangan mengatur ritme dan intervensi kelas.

## 5.4 Kapasitas kelas

Rancangan operasional awal:
- Satu guru menangani satu kelompok kecil.
- Target kapasitas 5–7 siswa per kelas.

Sistem harus mendukung pembagian siswa berdasarkan kelas, kelompok, mata pelajaran, program, dan jadwal.

---

# 6. CADAS METHOD MASTERY INTEGRATION

CADAS memiliki metode pembelajaran resmi yang menjadi salah satu pembeda utama lembaga.

Dokumen ini tidak menetapkan isi atau langkah pembuatan setiap metode. Hal tersebut akan dibahas dalam dokumen akademik terpisah.

Namun, aplikasi wajib mendukung pencatatan, penyajian, dan pengukuran penguasaan metode.

## 6.1 Dimensi penguasaan

Sistem perlu membedakan:

1. Concept Mastery — pemahaman konsep.
2. Standard Method Mastery — penguasaan metode standar.
3. Fast Method Mastery — penguasaan metode cepat CADAS.
4. Independent Problem Solving — kemampuan menyelesaikan masalah secara mandiri.
5. Exam Fluency — kelancaran menyelesaikan soal dalam kondisi ujian.
6. Retention — daya ingat dan keberlanjutan penguasaan.

Dimensi tersebut tidak boleh disatukan secara sembarangan menjadi satu nilai yang menghilangkan informasi penting.

## 6.2 Metode alternatif

AI harus menerima dan mengevaluasi metode alternatif yang secara akademik benar.

Ketentuan:
- Metode alternatif yang valid tidak boleh dinilai salah hanya karena berbeda dari metode CADAS.
- Sistem tetap harus mengidentifikasi apakah siswa menguasai metode resmi CADAS.
- Jawaban benar melalui metode alternatif tidak otomatis membuktikan penguasaan metode resmi CADAS.
- Metode yang belum dapat diverifikasi harus ditandai untuk pemeriksaan lebih lanjut.
- AI tidak berwenang mengubah metode resmi CADAS.

## 6.3 Repository metode

Aplikasi harus menyediakan referensi metode resmi yang mempunyai identitas dan versi.

Pengelolaan isi repository, pembuktian validitas, serta proses persetujuan metode menjadi bagian dari tata kelola akademik.

AI hanya boleh membantu analisis dan pemeriksaan. Perubahan resmi membutuhkan persetujuan manusia yang berwenang.

---

# 7. ASSESSMENT & STUDENT LEARNING INTELLIGENCE

## 7.1 Prinsip

AI digunakan sebagai sistem asesmen dan analisis pembelajaran, bukan sebagai guru yang mengajar siswa.

AI membantu menjawab pertanyaan:
- Apa yang sudah dikuasai siswa?
- Apa yang belum dikuasai?
- Di bagian mana kesalahan terjadi?
- Apakah siswa memahami alasan di balik jawabannya?
- Metode apa yang digunakan?
- Apakah metode tersebut benar?
- Apakah siswa menguasai metode standar dan metode cepat CADAS?
- Apakah siswa akurat dan efisien?
- Apakah penguasaan bertahan setelah jeda waktu?

## 7.2 Jenis instrumen asesmen

Platform harus mendukung instrumen yang beragam:

- Multiple choice.
- Multiple answer.
- True/false.
- Matching.
- Fill in the blank.
- Numerical response.
- Short answer.
- Structured essay.
- Oral response.
- Timed tasks.
- Interactive tasks.
- Practical atau demonstrasi, jika relevan.

Esai terstruktur merupakan salah satu instrumen penting untuk menilai proses berpikir dan langkah penyelesaian, tetapi bukan satu-satunya instrumen.

## 7.3 Penilaian jawaban

Penilaian harus dapat memisahkan:

- Ketepatan jawaban akhir.
- Validitas langkah penyelesaian.
- Kualitas penalaran.
- Pemilihan metode.
- Efisiensi penyelesaian.
- Kesesuaian dengan metode resmi CADAS.

Jawaban akhir yang benar tidak selalu berarti prosesnya benar.

Sebaliknya, jawaban akhir yang salah tidak selalu berarti seluruh proses salah. Sistem harus mendukung penilaian parsial apabila instrumen dan rubrik mengizinkannya.

## 7.4 Multi-layer assessment

Penilaian tidak boleh bergantung pada satu prompt LLM sebagai satu-satunya evaluator.

Arsitektur asesmen perlu menggabungkan:

1. Input processing — membaca jawaban siswa, termasuk teks, angka, simbol matematika, dan tulisan tangan jika didukung.
2. Step extraction — mengidentifikasi langkah penyelesaian.
3. Deterministic validation — memeriksa perhitungan atau aturan yang dapat diverifikasi secara deterministik.
4. Method identification — mengidentifikasi metode yang digunakan.
5. Reasoning evaluation — mengevaluasi konsistensi penalaran.
6. Rubric scoring — menghitung skor berdasarkan rubrik.
7. Confidence evaluation — mengukur tingkat keyakinan hasil penilaian.
8. Teacher review routing — meneruskan kasus yang meragukan kepada guru.

Ambang kepercayaan dan aturan penilaian harus ditetapkan melalui benchmark dan pengujian, bukan angka asumsi.

## 7.5 Penanganan ketidakpastian

Jika AI tidak yakin terhadap suatu metode atau jawaban:
- Jangan langsung memberikan penilaian salah.
- Tandai sebagai unverified atau low confidence.
- Simpan bukti pengerjaan.
- Arahkan kepada guru untuk verifikasi.
- Catat keputusan akhir dan koreksi guru.

## 7.6 Student Learning Profile

Setiap siswa memiliki profil perkembangan berdasarkan kompetensi, mata pelajaran, dan program.

Data dapat mencakup:
- Kompetensi yang telah dikuasai.
- Kompetensi yang belum dikuasai.
- Akurasi.
- Kecepatan.
- Kualitas penalaran.
- Penguasaan metode.
- Pola kesalahan.
- Riwayat asesmen.
- Retensi.
- Progres dan konsistensi belajar.

Data tersebut harus memiliki jejak bukti dan riwayat perubahan.

---

# 8. AI ROLE SEPARATION

CADAS menggunakan pemisahan peran AI untuk menjaga akuntabilitas.

## 8.1 Student Assessment & Learning Intelligence

Peran:
- Mengevaluasi jawaban siswa.
- Menganalisis langkah penyelesaian.
- Mengidentifikasi kesalahan.
- Mengukur penguasaan kompetensi.
- Mengidentifikasi metode yang digunakan.
- Menghasilkan rekomendasi tindak lanjut.
- Menyusun laporan untuk guru dan orang tua.

AI tidak mengambil alih fungsi guru dan tidak menjadi pengajar utama siswa.

Umpan balik kepada siswa harus berada dalam konteks hasil asesmen, bukan menggantikan kegiatan pengajaran yang dirancang manusia.

## 8.2 Academic Development Intelligence

Peran internal:
- Membantu tim akademik mengembangkan materi.
- Membantu pemeriksaan konsistensi.
- Membantu audit dan validasi.
- Membantu menghasilkan variasi soal.
- Membantu backtesting.
- Mengidentifikasi potensi kesalahan.
- Membantu membandingkan metode.

AI tidak boleh memublikasikan materi atau mengubah metode resmi tanpa persetujuan manusia.

Detail alur kerja pembuatan modul dan konten akan ditetapkan dalam dokumen akademik terpisah.

---

# 9. USER ROLES & APPLICATION MODULES

## 9.1 Student Application

Fungsi utama:
- Login dan profil siswa.
- Melihat kelas dan program.
- Melihat jadwal.
- Mengakses penugasan.
- Membuka HTML Learning Player.
- Mengerjakan latihan dan asesmen.
- Menyimpan progres.
- Melanjutkan sesi sebelumnya.
- Melihat hasil dan perkembangan yang diizinkan.
- Menerima notifikasi.
- Meminta bantuan guru.

Antarmuka siswa harus sederhana, responsif, dan mudah digunakan pada ponsel.

## 9.2 Teacher Dashboard

Fungsi:
- Melihat daftar kelas dan siswa.
- Melihat jadwal mengajar.
- Melihat penugasan dan progres.
- Melihat hasil asesmen.
- Melihat analisis kesalahan.
- Melihat kompetensi yang belum dikuasai.
- Melihat siswa yang membutuhkan intervensi.
- Melihat perbandingan akurasi dan kecepatan.
- Memverifikasi jawaban atau metode yang belum pasti.
- Mengoreksi hasil penilaian AI.
- Memberikan tindak lanjut pembelajaran.
- Melihat Teacher Intelligence Briefing sebelum sesi tatap muka.

Teacher Intelligence Briefing dapat berisi:
- Kompetensi yang belum dikuasai.
- Kesalahan yang paling sering muncul.
- Jawaban benar dengan penalaran lemah.
- Siswa yang memahami materi tetapi lambat.
- Metode alternatif yang ditemukan.
- Siswa yang membutuhkan perhatian khusus.

## 9.3 Parent Dashboard

Fungsi:
- Melihat perkembangan anak.
- Melihat progres tugas.
- Melihat kompetensi yang dikuasai dan belum dikuasai.
- Melihat laporan hasil asesmen.
- Melihat konsistensi belajar.
- Menerima pemberitahuan tugas yang belum diselesaikan.
- Melihat rekomendasi tindak lanjut dari guru.
- Melihat perkembangan program reguler dan TKA.

Laporan harus mudah dipahami dan tidak sekadar menampilkan angka.

Orang tua tidak boleh diberi kesimpulan yang tidak didukung bukti asesmen.

## 9.4 Academic Dashboard

Fungsi:
- Memantau kualitas pembelajaran.
- Memantau perkembangan siswa lintas kelas.
- Memantau kinerja dan konsistensi asesmen.
- Memantau kompetensi yang sering menjadi hambatan.
- Memantau kualitas paket HTML.
- Memantau status review dan approval.
- Memantau hasil audit.
- Mengelola referensi metode resmi.
- Melakukan evaluasi akademik.

## 9.5 Administrator Dashboard

Fungsi:
- Mengelola akun dan hak akses.
- Mengelola siswa, guru, dan orang tua.
- Mengelola kelas dan kelompok.
- Mengelola mata pelajaran dan program.
- Mengelola jadwal.
- Mengelola penugasan.
- Mengelola konfigurasi sistem.
- Mengelola notifikasi.
- Melihat audit log.
- Memantau status layanan dan integrasi.

Hak akses administrator tidak otomatis memberikan kewenangan untuk mengubah keputusan akademik.

---

# 10. ASSIGNMENT & PROGRESS MANAGEMENT

Sistem harus mengelola hubungan antara:

- Siswa.
- Kelas.
- Program.
- Mata pelajaran.
- Kompetensi.
- Paket HTML.
- Versi paket.
- Penugasan.
- Jawaban.
- Asesmen.
- Hasil evaluasi.

## 10.1 Assignment lifecycle

Status yang perlu didukung:

- Draft.
- Scheduled.
- Available.
- In Progress.
- Submitted.
- Under Assessment.
- Assessed.
- Needs Teacher Review.
- Completed.

Status akhir harus ditentukan oleh aturan backend yang jelas.

## 10.2 Progress persistence

Progres siswa harus tersimpan sehingga siswa dapat:
- Melanjutkan pekerjaan setelah menutup aplikasi.
- Melanjutkan dari perangkat lain setelah autentikasi.
- Melihat status pengerjaan.
- Menghindari kehilangan jawaban ketika koneksi terganggu.

Sistem harus membedakan:
- Progres tampilan.
- Jawaban yang tersimpan.
- Jawaban yang telah dikirim.
- Jawaban yang telah dinilai.

## 10.3 Data integrity

Backend menjadi sumber kebenaran untuk status penugasan, jawaban yang diterima, dan hasil penilaian.

Skor dan status tidak boleh hanya ditentukan oleh manipulasi JavaScript pada browser.

Sistem harus mendukung idempotency, penanganan pengiriman ulang, dan rekonsiliasi data ketika koneksi terputus.

---

# 11. HTML SECURITY & RUNTIME ARCHITECTURE

HTML dari generator eksternal atau LLM harus diperlakukan sebagai konten yang tidak tepercaya.

## 11.1 Sandbox

HTML Learning Player wajib menerapkan isolasi eksekusi yang sesuai.

Persyaratan:
- Isolasi melalui sandbox iframe.
- Pembatasan akses terhadap parent application.
- Content Security Policy.
- Pembatasan resource eksternal.
- Allowlist domain.
- Pembatasan komunikasi antara HTML dan backend.
- Validasi input dan output.
- Tidak memberikan akses langsung ke database.
- Tidak menyimpan secret atau API key di HTML.
- Pembatasan tindakan yang dapat dilakukan konten.

## 11.1.1 Input restrictions and timer configuration

Ketentuan teknis untuk seluruh mode penggunaan HTML Learning Player:

- **Copy-paste dilarang pada semua mode**, termasuk Learning Mode, Practice Mode, dan Assessment Mode. HTML Learning Player harus menerapkan pembatasan terhadap tindakan copy dan paste pada area pembelajaran serta input jawaban.
- **Translation dilarang pada semua mode.** HTML Learning Player harus menerapkan pembatasan terhadap fitur atau tindakan penerjemahan yang dapat dikendalikan dari lingkungan HTML.
- **Timer bersifat konfigurabel, bukan aturan global aplikasi.** Durasi dan penerapan timer ditentukan melalui konfigurasi paket HTML atau pengaturan guru untuk penugasan terkait. Paket HTML dapat berjalan tanpa timer apabila tidak dikonfigurasi.

Pembatasan ini diterapkan pada sisi HTML Learning Player dan/atau paket HTML sesuai kemampuan teknis browser. Implementasi tidak boleh mengubah isi jawaban atau data akademik siswa.

## 11.2 CADAS Learning SDK

Disarankan tersedia SDK resmi untuk menghubungkan HTML dengan aplikasi.

Fungsi SDK dapat mencakup:
- Identitas paket dan sesi.
- Pengambilan konfigurasi penugasan.
- Penyimpanan progres.
- Penyimpanan jawaban.
- Pengiriman jawaban.
- Pencatatan event.
- Permintaan validasi.
- Pelaporan status aktivitas.

SDK tidak boleh menjadi jalur untuk melewati validasi backend atau mengubah skor secara sepihak.

## 11.3 Event tracking

Event yang relevan dapat mencakup:
- Package Opened.
- Section Viewed.
- Video Interaction.
- Question Started.
- Answer Saved.
- Answer Submitted.
- Hint or Assessment Feedback Viewed.
- Task Completed.
- Session Resumed.

Event harus memiliki timestamp, identitas paket, versi, sesi, dan konteks yang diperlukan untuk audit.

Pencatatan event harus memperhatikan privasi dan prinsip minimisasi data.

---

# 12. TECHNICAL PLATFORM ARCHITECTURE

## 12.1 Arsitektur umum

Platform terdiri atas beberapa lapisan:

**Frontend Application**
- Student Application.
- Teacher Dashboard.
- Parent Dashboard.
- Academic Dashboard.
- Administrator Dashboard.
- HTML Learning Player.

**Backend Services**
- Authentication and Authorization.
- User and Role Management.
- Class and Schedule Management.
- Assignment Management.
- Learning Package Management.
- Progress Management.
- Submission Management.
- Assessment Orchestration.
- Reporting.
- Notification.
- Audit Logging.

**AI Services**
- Student Assessment & Learning Intelligence.
- Academic Development Intelligence.

**Data Layer**
- Relational database.
- Object storage untuk paket dan aset.
- Event and assessment records.
- Audit records.
- Reporting data.

**External Integrations**
- YouTube Embed.
- Layanan AI yang disetujui.
- Email atau notifikasi.
- Sistem penyimpanan dan layanan pendukung.

## 12.2 Prinsip backend

- Backend menjadi sumber kebenaran.
- Hak akses diterapkan pada setiap endpoint.
- Data siswa dipisahkan berdasarkan kewenangan.
- Setiap hasil asesmen memiliki jejak audit.
- Setiap paket memiliki versioning.
- Setiap perubahan penting dapat ditelusuri.
- Layanan AI tidak mempunyai kewenangan untuk mengubah data akademik resmi tanpa aturan dan persetujuan yang ditetapkan.

## 12.3 Multi-subject architecture

Mata pelajaran tidak boleh menjadi asumsi yang tertanam permanen dalam logika inti aplikasi.

Sistem harus mendukung:
- Subject ID.
- Subject-specific competencies.
- Subject-specific assessment types.
- Subject-specific rubrics.
- Subject-specific method references.
- Subject-specific learning packages.

Dengan demikian, penambahan mata pelajaran tidak memerlukan pembangunan ulang seluruh sistem.

---

# 13. DATA, PRIVACY & AUDITABILITY

Data siswa merupakan data yang harus dilindungi.

Persyaratan:
- Role-based access control.
- Pemisahan akses siswa, guru, orang tua, dan administrator.
- Perlindungan data pribadi.
- Pengamanan kredensial dan token.
- Audit log untuk tindakan penting.
- Retensi data sesuai kebijakan.
- Mekanisme ekspor laporan sesuai hak akses.
- Pengelolaan persetujuan dan informasi privasi yang relevan.
- Pembatasan penggunaan data untuk kebutuhan yang sah.

## 13.1 Assessment audit trail

Setiap penilaian AI sekurang-kurangnya harus dapat ditelusuri melalui:
- Jawaban asli siswa.
- Langkah penyelesaian yang teridentifikasi.
- Hasil validasi deterministik.
- Rubrik yang digunakan.
- Hasil dan alasan penilaian.
- Tingkat keyakinan.
- Model dan versi prompt yang digunakan.
- Waktu penilaian.
- Hasil koreksi guru jika ada.

Riwayat penilaian tidak boleh hilang ketika guru melakukan koreksi.

---

# 14. REPORTING & NOTIFICATION

## 14.1 Student report

Menampilkan:
- Progres belajar.
- Hasil asesmen.
- Penguasaan kompetensi.
- Penguasaan metode.
- Akurasi dan kecepatan.
- Kesalahan yang perlu diperbaiki.
- Riwayat perkembangan.

## 14.2 Teacher report

Menampilkan:
- Perkembangan kelas.
- Perkembangan individual siswa.
- Kompetensi yang belum dikuasai.
- Analisis kesalahan.
- Rekomendasi intervensi.
- Siswa yang perlu ditindaklanjuti.

## 14.3 Parent report

Menampilkan perkembangan dengan bahasa yang mudah dipahami:
- Apa yang sudah dikuasai.
- Apa yang masih perlu diperbaiki.
- Konsistensi belajar.
- Penyelesaian tugas.
- Rekomendasi tindak lanjut dari guru.

## 14.4 Notification

Notifikasi dapat mencakup:
- Tugas baru.
- Pengingat tugas.
- Tugas terlambat.
- Hasil asesmen.
- Jadwal pembelajaran.
- Perubahan jadwal.
- Informasi dari guru.
- Pemberitahuan kepada orang tua.

Frekuensi notifikasi harus dapat dikendalikan agar tidak berlebihan.

---

# 15. QUALITY ASSURANCE & ACCEPTANCE FRAMEWORK

Kualitas aplikasi tidak cukup dinilai dari apakah halaman dapat dibuka.

Pengujian harus mencakup fungsi, data, keamanan, pengalaman pengguna, dan ketepatan asesmen.

## 15.1 Functional testing

Pengujian untuk:
- Login dan hak akses.
- Pengelolaan kelas.
- Penugasan.
- HTML Learning Player.
- Penyimpanan progres.
- Pengiriman jawaban.
- Penilaian.
- Pelaporan.
- Notifikasi.

## 15.2 HTML runtime testing

Setiap paket harus diuji terhadap:
- HTML dapat dimuat.
- Seluruh komponen tampil.
- Video embed berfungsi atau memiliki fallback.
- Interaksi berjalan.
- SDK terhubung dengan benar.
- Jawaban tersimpan.
- Progres dapat dipulihkan.
- Tampilan responsif.
- Tidak ada akses yang melanggar sandbox.
- Tidak ada kebocoran kredensial.

## 15.3 Assessment benchmark

Sistem asesmen harus diuji dengan kumpulan jawaban terverifikasi yang mencakup:
- Metode resmi CADAS.
- Metode alternatif yang valid.
- Jawaban benar dengan langkah salah.
- Jawaban salah dengan sebagian langkah benar.
- Kesalahan tanda atau operasi.
- Jawaban tidak lengkap.
- Tulisan tangan yang sulit dibaca jika fitur tersebut digunakan.
- Penyelesaian baru yang benar tetapi belum dikenal sistem.

Hasil harus dievaluasi berdasarkan ketepatan, konsistensi, dan kemampuan mendeteksi ketidakpastian.

## 15.4 Regression testing

Setiap perubahan penting harus diuji ulang agar tidak merusak fungsi yang sebelumnya sudah benar.

## 15.5 Release acceptance

Fitur tidak boleh dinyatakan siap produksi hanya karena berhasil dikembangkan.

Status pengujian harus dibedakan secara eksplisit:
- PASS.
- FAIL.
- BLOCKED.
- NOT TESTED.

Tidak boleh ada klaim pengujian berhasil tanpa bukti pelaksanaan.

---

# 16. UX & VISUAL DESIGN PRINCIPLES

Aplikasi CADAS harus memiliki identitas visual yang konsisten dan ramah bagi siswa.

Prinsip:
- Modern.
- Ceria dan bersahabat.
- Tidak kekanak-kanakan untuk siswa yang lebih besar.
- Mudah digunakan.
- Responsif.
- Tidak berlebihan dalam animasi.
- Memprioritaskan keterbacaan.
- Memiliki hierarki informasi yang jelas.

Identitas brand:

**CADAS — Cara Cerdas**

Tagline:

**Bukan sekadar belajar. Belajar menjadi lebih cerdas.**

Arah desain visual final mengikuti keputusan logo dan identitas visual yang akan ditetapkan oleh tim.

Dashboard setiap peran dapat memiliki kebutuhan visual berbeda, tetapi tetap menggunakan sistem desain CADAS yang konsisten.

---

# 17. OPERATIONAL GOVERNANCE

## 17.1 Academic ownership

Tim akademik bertanggung jawab atas:
- Kerangka kompetensi.
- Standar akademik.
- Metode resmi.
- Persetujuan materi.
- Standar asesmen.
- Rubrik penilaian.
- Keputusan publikasi akademik.

## 17.2 Teacher ownership

Guru bertanggung jawab atas:
- Pelaksanaan pembelajaran.
- Pendampingan siswa.
- Intervensi.
- Evaluasi perkembangan.
- Verifikasi hasil AI yang memerlukan pemeriksaan.
- Komunikasi akademik dengan orang tua.

## 17.3 Technology ownership

Tim teknologi bertanggung jawab atas:
- Aplikasi.
- Infrastruktur.
- Keamanan.
- Database.
- Integrasi.
- HTML Learning Player.
- Reliability.
- Backup dan recovery.
- Monitoring dan audit teknis.

## 17.4 AI governance

AI merupakan sistem pendukung.

AI tidak boleh secara mandiri:
- Mengubah kurikulum resmi.
- Mengubah metode resmi CADAS.
- Menerbitkan materi akademik.
- Mengubah keputusan guru tanpa jejak.
- Menganggap hasil yang tidak pasti sebagai kebenaran.
- Mengambil alih kewenangan akademik manusia.

---

# 18. DEVELOPMENT PRIORITIES

Pengembangan platform sebaiknya dilakukan bertahap.

## Phase 1 — Core Platform

- Authentication and roles.
- Student, teacher, parent, and admin foundations.
- Subject and class management.
- Assignment management.
- Learning package registry.
- HTML Learning Player.
- Basic progress persistence.
- Basic reporting.

## Phase 2 — Assessment Infrastructure

- Submission service.
- Assessment orchestration.
- Deterministic validation.
- AI assessment integration.
- Teacher review workflow and explicit teacher-owned mastery decision with auditable history; progress becomes ready_for_review after evidence review, never automatically teacher_confirmed.
- Assessment audit trail.
- Initial student learning profile.

## Phase 3 — Learning Intelligence

- Competency mastery tracking.
- CADAS method mastery tracking.
- Accuracy and speed analysis.
- Retention tracking.
- Teacher Intelligence Briefing.
- Parent reporting.
- Intervention recommendations.

## Phase 4 — Scale & Optimization

- Multi-subject expansion.
- Advanced reporting.
- Operational analytics.
- Improved mobile experience.
- Performance optimization.
- Advanced quality monitoring.
- Additional integrations.

Urutan fase ini merupakan rancangan pengembangan. Prioritas teknis dan dependensi final harus ditetapkan setelah audit arsitektur dan spesifikasi teknis.

---

# 19. OUT OF SCOPE FOR THIS DOCUMENT

Agar dokumen platform tidak bercampur dengan dokumen akademik, hal-hal berikut akan ditetapkan dalam dokumen terpisah:

**CADAS Academic Content & Module Development Blueprint**, yang mencakup:

1. Struktur kurikulum dan kerangka kompetensi.
2. Struktur modul siswa dan guru.
3. Standar penyusunan materi.
4. Standar metode resmi CADAS.
5. Metode cepat, rumus, teknik hafalan, dan strategi ujian.
6. Standar video dan bacaan.
7. Standar contoh dan latihan.
8. Blueprint asesmen akademik per kompetensi.
9. Rubrik penilaian akademik.
10. Standar soal dan bank soal.
11. Prosedur pembuatan dan audit materi.
12. Prosedur verifikasi metode.
13. Prompt pembuatan materi.
14. Prompt audit dan backtesting materi.
15. Persetujuan dan publikasi konten akademik.

Dokumen terpisah tersebut harus mengikuti spesifikasi teknis HTML Learning Platform dalam dokumen ini.

Artinya, tim akademik bebas merancang bentuk pembelajaran yang sesuai kebutuhan kompetensi, tetapi hasil akhirnya harus dapat diintegrasikan ke dalam format HTML terpadu sesuai standar platform CADAS.

---

# 20. DECISION REGISTER

## 20.1 Approved product decisions

| ID | Keputusan |
|---|---|
| D-01 | CADAS merupakan lembaga pembelajaran, bukan sekolah formal. |
| D-02 | CADAS dikembangkan sebagai platform multi-subject. |
| D-03 | Model pembelajaran hybrid: online dan tatap muka. |
| D-04 | Terdapat program reguler dan program khusus TKA. |
| D-05 | CADAS memiliki metode pembelajaran resmi dan terstandardisasi. |
| D-06 | Siswa harus menguasai konsep dan metode penyelesaian yang efisien. |
| D-07 | Metode alternatif yang benar tetap harus diterima dalam asesmen. |
| D-08 | Penguasaan metode resmi CADAS dinilai secara terpisah. |
| D-09 | AI berfungsi untuk asesmen, analisis, dan pelaporan, bukan sebagai guru. |
| D-10 | Pembelajaran dirancang dan dipimpin manusia. |
| D-11 | Semua materi dan metode pembelajaran siswa terintegrasi dalam HTML. |
| D-12 | Video pembelajaran menggunakan YouTube embed. |
| D-13 | Bacaan, latihan, dan aktivitas pembelajaran terintegrasi dalam HTML. |
| D-14 | Satu paket pembelajaran siswa merupakan satu pengalaman HTML terpadu. |
| D-15 | Guru, orang tua, akademik, dan administrator memiliki dashboard sesuai perannya. |
| D-16 | Progres dan jawaban siswa harus tersimpan dan dapat dipulihkan. |
| D-17 | AI tidak berwenang mengubah atau menerbitkan metode dan materi resmi secara mandiri. |
| D-18 | Dokumen platform dan dokumen pengembangan modul dipisahkan. |
| D-19 | Copy-paste dilarang pada seluruh mode penggunaan HTML Learning Player. |
| D-20 | Translation dilarang pada seluruh mode penggunaan HTML Learning Player. |
| D-21 | Timer dikonfigurasi pada paket HTML atau oleh guru, bukan diwajibkan secara global oleh aplikasi. |

## 20.2 Technical specifications to be finalized

Hal-hal berikut bukan perubahan terhadap keputusan produk. Ini adalah rincian teknis yang perlu ditentukan ketika masuk tahap desain teknis:

- Detail kontrak CADAS Learning SDK.
- Struktur API dan event.
- Mekanisme penyimpanan dan pemulihan progres.
- Kebijakan cache dan penggunaan ketika koneksi terganggu.
- Batas ukuran paket HTML dan aset.
- Mekanisme versioning dan rollback.
- Spesifikasi sandbox dan CSP.
- Mekanisme autentikasi HTML Player.
- Detail alur review guru.
- Model penyimpanan data asesmen.
- Ambang confidence dan aturan eskalasi.
- Kebijakan retensi dan privasi.
- Infrastruktur produksi dan monitoring.
- Target performa dan kapasitas.
- Strategi backup dan disaster recovery.

Spesifikasi tersebut tidak boleh digunakan untuk mengubah keputusan akademik atau pengalaman belajar yang telah disepakati tanpa persetujuan.

---

# 21. FINAL PRODUCT STATEMENT

CADAS adalah lembaga pembelajaran multi-subject dengan model hybrid yang menggabungkan pembelajaran manusia, metode akademik terstandardisasi, pengalaman belajar HTML terpadu, dan kecerdasan asesmen berbantuan AI.

Siswa belajar melalui materi yang dirancang dan disetujui manusia. Seluruh pengalaman pembelajaran online disajikan dalam satu paket HTML terpadu, termasuk video YouTube, bacaan, metode, latihan, dan asesmen.

Guru tetap menjadi penanggung jawab pembelajaran. AI membantu menganalisis bukti kemampuan siswa, mengukur penguasaan kompetensi dan metode, mengidentifikasi kesulitan, serta memberikan informasi yang dapat digunakan guru dan orang tua untuk mendukung perkembangan siswa.

CADAS tidak sekadar mengukur apakah siswa memperoleh jawaban benar. CADAS juga berupaya memastikan siswa memahami proses, menguasai metode yang tepat, mampu menyelesaikan masalah secara efisien, dan mempertahankan penguasaannya.

**CADAS — Bukan sekadar belajar. Belajar menjadi lebih cerdas.**

---

**Document status:** Product Blueprint 1.0 — Consolidated  
**Primary scope:** Application & HTML Learning Platform  
**Separate companion document:** Academic Content & Module Development Blueprint  
**Change control:** Keputusan yang berstatus Approved tidak boleh diubah diam-diam. Perubahan harus dicatat dan disetujui secara eksplisit.


---

# 42. PRODUCT CONTRACT — AI-ASSISTED IMMEDIATE LEARNING LOOP

**Status:** Approved product direction from owner discussion, 9 December 2026  
**Scope:** CADAS Les online practice, HTML Learning Player, assessment, retry/remediation, learning intelligence, and teacher briefing.

This section supersedes any earlier wording in this document that limits student-facing AI to post-assessment reporting or says AI must not provide direct learning feedback. It does not replace the teacher's responsibility for formal academic decisions, curriculum, official CADAS methods, or mastery confirmation.

## 42.1 Product rationale and non-negotiable principle

CADAS serves students through a hybrid model: **three online practice sessions and one teacher-led in-person session per week** for the relevant learning program. The online work is not merely homework collection. It is an active, guided practice loop that must hold the student's attention while the question and the student's thinking are still present.

The product rule is:

> **A student must receive a useful response immediately after each submitted answer, correct or improve the response while still on that item, and satisfy the item's completion criteria before proceeding.**

The system must not defer all feedback until the end of a worksheet or session. The Learning Player must not depend on students remembering to return later to inspect corrections.

AI is allowed and expected to teach at the point of need through concise feedback, hints, worked micro-examples, misconception correction, and targeted follow-up questions. This is not autonomous replacement of the teacher: content, methods, rubrics, and intervention boundaries remain academically governed; formal mastery decisions remain teacher-owned.

## 42.2 Immediate response contract

For every answer submission, the player must produce a visible response before the student can continue to the next required item. Response time should be minimized by routing:
- deterministic objective/numeric checks to the local/server assessment engine;
- rubric-backed semantic, procedural, and reasoning assessment to the AI evaluator;
- ambiguous, unsupported, low-evidence, or model-unavailable cases to a safe clarification/retry or teacher-review state.

The interface must not silently wait for a batch evaluation. It must show a clear state such as checking, correct, needs correction, hint available, or teacher review required. It must preserve the student's work while checking and recover gracefully on network interruption.

For each item, the student-facing feedback should normally contain only:
1. a clear verdict or uncertainty message;
2. the specific part that is correct or needs attention;
3. one actionable next hint or question;
4. an invitation to retry.

Do not expose answer keys, private rubrics, hidden reference solutions, model prompts, or internal evaluator reasoning. Never invent a definitive wrong/correct verdict when evidence is insufficient. In such cases, request a clearer response or record an exception for teacher review.


### 42.2A — Dua kewajiban respons langsung setelah setiap jawaban

Keputusan ini memiliki dua kewajiban yang terpisah dan sama-sama wajib:

**A. Direct response untuk setiap jawaban.** Setiap kali siswa mengirim jawaban pada satu soal, sistem harus segera memberikan respons yang terlihat pada soal tersebut—baik jawaban benar, salah, tidak lengkap, maupun belum dapat dinilai. Respons tidak boleh ditunda sampai siswa menyelesaikan seluruh lembar latihan atau seluruh sesi. Untuk jawaban benar, berikan konfirmasi singkat dan penguatan yang relevan; untuk jawaban salah/tidak lengkap, tunjukkan bagian yang perlu diperbaiki; untuk jawaban yang belum dapat dinilai, jelaskan langkah berikutnya tanpa berpura-pura telah menilai.

**B. Direct correction untuk jawaban yang perlu diperbaiki.** Jika jawaban salah atau belum memenuhi bukti yang diwajibkan, siswa langsung diarahkan memperbaikinya pada alur dan konteks soal yang sama. Siswa tidak diminta mengingat koreksi untuk dikerjakan nanti, tidak diarahkan menyelesaikan seluruh soal dahulu, dan tidak boleh kehilangan konteks kesalahannya karena berpindah halaman.

Kedua kewajiban ini berangkat dari keputusan pedagogis bahwa perhatian siswa mudah teralihkan. Jeda antara kesalahan, feedback, dan perbaikan meningkatkan risiko siswa mengabaikan koreksi atau tidak kembali melakukan perbaikan. Karena itu, feedback dan tindakan berikutnya harus hadir saat soal dan proses berpikir siswa masih berada dalam fokusnya.

### 42.2B — Standar pengalaman dan transisi antarkeadaan

Pada setiap submit, HTML Learning Player harus mempertahankan jawaban siswa dan menampilkan status yang jelas: `checking`, `correct`, `needs_correction`, `clarification_required`, `teacher_review`, atau status teknis yang setara. Status menunggu harus terlihat dan tidak boleh tampak seperti aplikasi membeku. Setelah hasil evaluasi tersimpan di backend:

- jika benar dan bukti item telah cukup, tampilkan konfirmasi lalu izinkan lanjut;
- jika salah/tidak lengkap, tetap di item yang sama dan tampilkan feedback serta aksi perbaikan;
- jika jawaban memerlukan langkah/alasan, minta bukti yang hilang pada item itu atau verifikasi terkait;
- jika penilaian tidak pasti, minta klarifikasi atau arahkan ke review—jangan mengunci siswa tanpa penjelasan dan jangan mengarang hasil.

Navigasi manual, tombol next, refresh, atau pesan dari iframe tidak boleh melewati status penilaian yang belum selesai. Backend adalah otoritas status item dan sesi. Untuk menghindari gangguan fokus, feedback harus ringkas, langsung dapat ditindaklanjuti, sesuai usia, dan tidak membuka jawaban lengkap sebelum siswa diberi kesempatan berpikir.

## 42.3 Guided correction and adaptive remediation

An incorrect or incomplete response starts a correction loop on the same item. The progression should be adaptive rather than a rigid script:

1. **Targeted nudge:** identify the error location or misconception without revealing the answer.
2. **Focused hint:** provide one next step, concept reminder, representation, or question.
3. **Simpler parallel example:** demonstrate the underlying concept with a different, easier example.
4. **Prerequisite remediation:** briefly reteach a missing prerequisite, then return the student to the original item.
5. **Return and verify:** require the student to solve the original item and then demonstrate the learning on a fresh related item.

The system should escalate based on repeated error patterns, not only a fixed attempt count. Any attempt thresholds, hint policy, session time safeguards, or special accommodations must be configurable and academically reviewed. A student must never be trapped in an endless retry loop. When repeated effort is not productive, the AI should change instructional strategy and record a teacher follow-up need.

Do not reveal the complete answer immediately after the first mistake. The objective is to support student thinking, not train the student to wait for the answer.


### 42.3A — Perbaikan harus terjadi saat itu juga dan pada soal yang sama

Untuk jawaban yang salah/tidak lengkap, tindakan default adalah **perbaikan langsung sebelum siswa mengerjakan soal wajib berikutnya**. Siswa tetap berada pada soal yang sama; AI memberikan satu petunjuk atau pertanyaan per langkah, kemudian siswa mengirim percobaan berikutnya. Setiap percobaan menjadi evidence baru yang append-only. Siswa tidak boleh diminta menunggu sampai akhir sesi untuk mengulang atau mengandalkan ingatan terhadap feedback sebelumnya.

Perbaikan langsung bukan berarti AI langsung memberikan kunci jawaban. AI harus mempertahankan usaha berpikir siswa melalui koreksi terarah, petunjuk bertahap, contoh mikro yang lebih sederhana, atau remediasi prasyarat sesuai pola kesalahan. Setelah jawaban awal diperbaiki, sistem meminta bukti tambahan hanya jika tujuan kompetensi memang membutuhkan langkah, alasan, pemilihan metode, atau transfer. Jangan menambah soal transfer secara mekanis pada setiap item yang hanya mengukur pengenalan/ingatan.

Jika siswa mengulang kesalahan yang sama, AI harus mengubah pendekatan pengajaran, bukan mengulang pesan identik. Jika usaha berulang tidak produktif, sistem masuk ke status bantuan/remediasi atau tindak lanjut guru yang eksplisit; jangan membuat loop tanpa akhir. Status ini bukan kelulusan palsu dan bukan alasan untuk menghapus percobaan yang telah terjadi.

**Aturan sesi:** semua item wajib harus mencapai status penyelesaian yang ditentukan sebelum sesi standar dinyatakan selesai. Untuk item berskor yang diwajibkan, targetnya 100% corrected completion. First-attempt score, jumlah percobaan, hint dependency, dan transfer evidence tetap disimpan terpisah. Pencapaian 100% corrected completion tidak boleh ditampilkan sebagai nilai kemampuan awal atau sertifikasi formal mastery.

## 42.4 Per-item completion and session completion

The default completion rule for a required practice item is:
- a correct final response on the original item after any necessary correction; and
- sufficient evidence for the skill being assessed, based on item type and the approved package policy.

Where the learning objective requires reasoning or method evidence, an answer-only correction is insufficient. The player should request the necessary steps or a short explanation, or issue a related verification item. For objective items whose construct is answer recognition only, do not invent a written-reasoning requirement.

A practice session is completed only when **every required item reaches its defined completion state**. For a standard practice session whose required items are scored, the target is **100% correct after correction**, not necessarily 100% on first attempt. Preserve the first-attempt score as a separate diagnostic measure.

A session must not be marked complete solely because the student has viewed all pages, spent the expected time, submitted once, or clicked a completion control. Backend state is authoritative.

Exceptions must be explicit and auditable: teacher-authorized accommodation, item invalidation, evaluator outage, or another approved operational exception. An exception must not be silently represented as a normal 100% mastery result.

## 42.5 Retry evidence and learning analytics

All attempts are append-only. Never overwrite the original response with the corrected response. The evidence model must retain, where applicable:
- student, assignment, session, package/version, competency, item, and attempt identifiers;
- original response and every subsequent response;
- server receipt and evaluation timestamps;
- elapsed time and time-to-first-response;
- first-attempt correctness and final corrected correctness;
- error category/misconception classification with evidence;
- hint/remediation level and exact help shown;
- whether the retry was independent, hinted, or scaffolded;
- evaluator path (deterministic, AI, human review), evaluator/model/prompt/rubric versions;
- score, partial credit, uncertainty/abstention, and teacher correction;
- parallel/transfer item identity and result;
- final item/session completion reason.

The student profile and teacher report must distinguish at least:
- **First-attempt accuracy:** unassisted initial performance before feedback.
- **Corrected completion:** correctness after the correction loop.
- **Hint dependency:** amount and type of assistance required.
- **Retry burden:** attempts needed per item and recurring items of difficulty.
- **Independent retry success:** success after feedback is withdrawn or reduced.
- **Transfer performance:** performance on a new but related item.
- **Fluency:** time/accuracy only where the item type and age/grade benchmark make timing meaningful.
- **Retention:** delayed evidence from a later session; never inferred from same-session retries alone.

Attempt count is diagnostic evidence, not a moral score or a standalone measure of ability. More attempts may indicate a productive learning process; interpretation must consider help, error type, prior knowledge, accessibility needs, and task difficulty.

## 42.6 Three online practices — distinct learning purposes

The three weekly online practices should not be three interchangeable worksheets. Their intended roles are:

| Practice | Primary purpose | Expected evidence |
|---|---|---|
| Practice 1 — Understand | Confirm concept, prerequisite, vocabulary/representation, and basic understanding | Correct response plus concept evidence appropriate to the subject |
| Practice 2 — Apply | Practice standard method, official CADAS method where relevant, steps, and alternative valid strategies | Method choice, valid steps, accuracy, and ability to explain key decisions |
| Practice 3 — Transfer | Apply learning to unfamiliar, mixed, or contextual problems and choose a method independently | Independent reasoning, transfer accuracy, and reduced dependence on hints |

Each practice uses immediate response and correction. Item formats must be mixed according to the learning objective: multiple choice, multiple answer, numeric, short answer, structured solution, explanation, matching, ordering, reading evidence, or other supported interaction. Do not make the entire system essay-only or multiple-choice-only.

The weekly cycle culminates in the in-person teacher session. The teacher reviews the evidence from all three practices, chooses the highest-value misconceptions and difficult questions, explains techniques, supports deeper reasoning, and conducts any required formal mastery verification.

## 42.7 Transfer verification and protection against answer memorization

A corrected response to the same item proves that the student can repair that response; it does not alone prove durable understanding or independent transfer.

Where appropriate to the learning objective, the package should include:
1. **Retry on the original item** — repair the identified error.
2. **Parallel item** — use changed values, wording, representation, or context to check the same underlying skill.
3. **Transfer item** — use a new context or combined challenge requiring the student to select an approach.

Transfer verification is required when the objective claims independent application, reasoning, or method selection. It is not required mechanically for every recall or recognition item. The package author and academic reviewer must specify the evidence required for each item/objective.

Corrected session completion at 100% must never be mislabeled as formal mastery. The system keeps these states separate:
- practice item corrected;
- practice session completed;
- transfer evidence sufficient/insufficient;
- competency evidence developing/insufficient/ready for teacher review;
- teacher-confirmed formal mastery.

## 42.8 Teacher Intelligence Briefing — evidence from the three practices

Before the in-person session, the teacher should receive one consolidated briefing across the three online practices, not three disconnected score summaries.

The briefing should surface:
- first-attempt accuracy versus corrected completion;
- students/items requiring the most retries;
- recurring error and misconception patterns;
- which hints/remediation steps were needed;
- correct answers with weak or absent reasoning;
- students who succeeded only with scaffolding;
- independent retry and transfer results;
- competencies or prerequisites not yet evidenced;
- suggested difficult questions for group discussion;
- differentiated intervention and enrichment recommendations;
- evidence links back to the actual response/attempt.

Recommendations must explain their evidence and must not make unsupported diagnosis. Teacher remains responsible for classroom interpretation, teaching decisions, accommodations, and formal mastery confirmation. Teacher feedback/corrections become append-only evidence for future reporting and evaluation calibration under the approved governance policy.

## 42.9 Direct feedback architecture and reliability

Direct feedback is an interaction requirement, not a requirement to call a large LLM for every click. CADAS should prioritize:
- deterministic evaluation for supported objective and numeric items;
- cached, versioned feedback for known deterministic error patterns;
- AI calls for procedural work, free text, semantic interpretation, misconception analysis, or novel reasoning;
- bounded retries/timeouts and user-visible pending/error recovery;
- graceful fallback hints when provider access is unavailable;
- server-side validation and persistence before accepting state transitions.

The browser must not own the score, completion state, rubric, answer key, or mastery decision. It renders the trusted response returned by the backend and can preserve a local recovery copy during connectivity failures. The next item remains locked until the backend has recorded an acceptable item state.

AI-generated feedback must be short, age-appropriate, specific, and actionable. A response must never block the student indefinitely. Where assessment is unavailable, use a clearly labeled pending/retry/teacher-review state; do not fake an instant score.

## 42.10 Acceptance tests for the immediate learning loop

Required automated acceptance scenarios:
1. Correct first attempt receives immediate feedback and advances only after the result is persisted.
2. Incorrect first attempt receives immediate targeted feedback and remains on the same item.
3. Student correction is stored as a new attempt; the original attempt remains unchanged.
4. A correct retry completes the item but preserves first-attempt accuracy below 100%.
5. Repeated same misconception triggers a different remediation level rather than the same hint indefinitely.
6. Excessive retries cannot trap a student; the session enters an explicit support/follow-up state.
7. Parallel/transfer items are used when required by the learning objective and their results are recorded separately.
8. An answer-only item is not forced to provide reasoning evidence unless its objective requires it.
9. AI provider timeout/unavailability never fabricates a result or loses the student's response.
10. Duplicate and concurrent submissions are idempotent and ordered; attempts cannot overwrite each other.
11. The browser cannot forge a score, item completion, 100% session result, or mastery state.
12. A session cannot complete while a required item is incomplete or awaiting assessment, unless a recorded authorized exception applies.
13. Teacher briefing aggregates all three practices and links every finding to source evidence.
14. Cross-student and cross-class access to attempts, feedback, rubrics, and briefings is denied by server/database authorization.
15. Full browser/API/database E2E proves the same state from student view to teacher briefing.

## 42.11 Product success measures

Track the learning loop with separate measures rather than one blended score:
- first-attempt accuracy;
- corrected completion rate;
- average/median attempts per item and distribution;
- hint/remediation level distribution;
- independent retry success;
- transfer accuracy;
- delayed retention where measured;
- time-to-feedback and evaluator latency by route;
- student abandonment and interrupted-session recovery;
- teacher usefulness of briefing, measured through structured teacher feedback.

Do not optimize only for fewer attempts or faster completion: that could reward easier questions, guessing, or answer exposure. The goal is increased independent performance and durable learning, while keeping the interaction immediate and low-friction.

---

# 43. PRODUCT STRATEGY — CADAS LES PRIORITY AND FUTURE FREE RESOURCE

**Status:** Strategy consolidated from owner-approved discussion recorded 6 December 2026  
**Scope:** Product portfolio and future expansion. This section does not add Free Resource to the active CADAS Les engineering sprint.

## 43.1 Product portfolio

CADAS has two intended offerings with distinct audiences and operating models:

- **CADAS Les:** the active priority, a structured tutoring service for students and parents with hybrid instruction, learning packages, AI-assisted practice, teacher intervention, assessment, and progress reporting.
- **CADAS Free Resource:** a future free resource platform for teachers, intended to provide practical teaching resources and planning tools. It is a later-phase concept, not an active build target until CADAS Les reaches its approved expansion gate.

The offerings may share suitable identity, competency, content, class, and infrastructure capabilities after an architecture review. Separate product positioning does not require duplicated databases or duplicated canonical content.

## 43.2 CADAS Les operating principle

Keep the service affordable while maintaining strong learning outcomes. The technology is justified by whether it improves student capability, supports teacher intervention, reduces repetitive marking work, or improves operational sustainability. Do not add features solely because they are technically attractive.

The weekly hybrid model is three differentiated online practices with immediate AI-assisted response and correction, followed by one teacher-led in-person session informed by consolidated learning evidence. The teacher concentrates on difficult questions, misconceptions, deeper techniques, reasoning, and formal mastery verification.

The three practices are:
- Understand — concepts and prerequisites;
- Apply — standard/CADAS method, steps, and valid alternatives;
- Transfer — unfamiliar or mixed context with independent method selection.

Details and mandatory system behavior are specified in Section 42.

## 43.3 CADAS Free Resource — future scope

Potential capabilities include teacher registration/profile, configurable education calendar, subject/class/topic planning, free resource library, ready-to-use HTML/PDF/video resources, basic lesson-plan/module generation, free teacher classes and student invitations, basic assignments, and simple progress tracking.

These are concepts, not an approved final MVP. Prior to implementation, validate teacher demand, scope, cost sustainability, privacy, and the architecture that can be reused from CADAS Les. Free access must provide meaningful value without forcing users to subscribe to CADAS Les.

## 43.4 Ecosystem and promotion

If Free Resource is launched, it may introduce CADAS Les through contextually relevant, transparent, non-disruptive promotion. Free content must not be deliberately degraded to force purchase. Promotion must not expose student/teacher personal data and should use privacy-conscious attribution.

Potential placements include the resource home page, relevant resource pages, appropriate HTML/PDF attribution, teacher dashboard information, and parent-facing program information. Any student-facing promotion must be age-appropriate and non-disruptive.

## 43.5 Teacher partnership concept

A voluntary teacher partnership/referral program may be explored after unit economics and contractual terms are defined. Referral compensation should be based on valid, received transactions and a documented attribution/refund policy. Teaching compensation and referral compensation must be distinguished to avoid double payment for the same work. No commission percentage is approved by this section.

## 43.6 CADAS Berbagi concept

CADAS Berbagi is a proposed education-access support program. A previous concept discussed allocating around 20% of class capacity for aid; this remains indicative, not a finalized policy. Before launch, define sustainable funding, fair eligibility and review, rounding for small classes, confidentiality, and transparent aggregate reporting. A student's aid status must not become a public class label.

## 43.7 Education calendar, curriculum, and mapping

Keep these separate:
1. education calendar — learning days, holidays, exams, and school events;
2. curriculum — competencies and learning content;
3. material mapping — allocation and sequence across effective weeks/sessions.

Calendar configuration should support regional and school variations. It must not be treated as curriculum or force every school into a single teaching sequence.

## 43.8 Expansion gate and scope protection

Free Resource planning/building may begin only after CADAS Les meets its separately approved operational and release criteria, including secure access control, reliable package-to-assignment-to-player-to-evidence flow, assessment and teacher-review integrity, and regression acceptance. The current status of those gates must be taken from the latest evidence in this guide; this strategy section does not declare them passed.

No domain, database, migration, deployment, commercial policy, referral percentage, or launch date is authorized by this strategy section. Such decisions require explicit approval.

---

# 44. P0–P4 EXECUTION AND ACCEPTANCE RECORD — CONSOLIDATED

This section absorbs the essential purpose, definitions, workstreams, acceptance scenarios, and historical execution notes from the former temporary P0–P4 document. It is not a second status dashboard. The latest source commit, current CI, and current runtime evidence always supersede historical notes. Never copy an old PASS/NO-GO into the current status without re-verifying it.

## 44.1 Purpose and status vocabulary

The P0–P4 gates exist to ensure that the product is secure, that student learning is persisted and assessed correctly, and that teacher/parent workflows reflect the same underlying evidence.

Allowed statuses:
- **PASS:** all stated acceptance criteria are proven on the same candidate SHA and relevant environment.
- **PARTIAL:** some implementation/tests exist but one or more acceptance criteria remain unproven.
- **FAIL:** an acceptance test or required behavior fails.
- **NOT_RUN:** required evidence has not been collected.
- **BLOCKED:** a required access/decision/credential is unavailable to the engineering workflow.
- **NOT_APPLICABLE:** only with explicit rationale and approval.

Do not treat code presence, an old CI run, a green build alone, or a deployment READY state as complete product acceptance.

## 44.2 P0 — Security and application stability

Required work and acceptance:
- Audit API authentication, actor identity, role, ownership, tenant/class scoping, input validation, rate limits, trusted origins, session/cookie handling, and safe errors.
- Verify runtime database role and transaction-local actor context; test pooled connection isolation.
- Prove positive and negative access for Admin, Academic, Teacher, Guardian, and Student; test cross-student and cross-class denial.
- Verify migrations on a disposable PostgreSQL database and ensure production schema is never reset for convenience.
- Test restricted runtime RLS for SELECT/INSERT/UPDATE/DELETE and SECURITY DEFINER functions.
- Confirm CSP, iframe sandbox, bridge allowlist, secret handling, dependency audit, and absence of answer/rubric leakage.
- PASS requires all relevant security/regression checks on the same candidate SHA, no open High/Critical finding, and reproducible evidence.

## 44.3 P1 — HTML Learning Player and student learning system

Required work and acceptance:
- Authenticate student and open the exact assignment/package version.
- Exercise all supported question/response types.
- Prove event/answer persistence, checkpointing, refresh/restart resume, local recovery, offline/reconnect, idempotent retries, version isolation, and responsive browser behavior.
- Prove iframe sandbox, CSP, message origin/source, payload schema, and authenticated backend binding.
- Implement the Section 42 immediate response and correction loop: one item at a time, persisted feedback, mandatory retry where required, and no moving forward while assessment is unresolved.
- PASS requires a reproducible browser/API journey with no lost/duplicate evidence and no client authority over score/completion.

## 44.4 P2 — Assessment and AI evaluator

Required work and acceptance:
- Cover deterministic response types, partial credit, tolerance boundaries, malformed/unsupported answers, duplicate/concurrent requests, and versioned private rubrics.
- Evaluate procedural and reasoning responses using a benchmarked AI rubric evaluator; preserve evidence and abstain on ambiguity.
- Accept valid alternative methods without falsely recording official CADAS method mastery.
- Ensure all feedback is grounded in the student's actual response and the approved rubric/reference package.
- Keep AI provider/model configurable behind a stable adapter; use only direct Gemini Developer API if owner-approved configuration specifies it. Do not assume Vertex AI/Google Cloud, Google Benchmark, or model IDs without explicit current approval and API verification.
- PASS requires CADAS-specific expert-labeled benchmark, robust false-acceptance/false-rejection analysis, safe abstention, private rubric isolation, and append-only audit evidence. Model-provider availability alone is not acceptance.

## 44.5 P3 — Learning Intelligence and Teacher Briefing

Required work and acceptance:
- Keep the six dimensions separate: Concept Mastery, Standard Method Mastery, Fast Method Mastery, Independent Problem Solving, Exam Fluency, and Retention.
- Integrate first-attempt accuracy, corrected completion, attempt counts, hint dependency, error patterns, independent retry, transfer, and delayed retention without collapsing them into one score.
- Use the three practices as distinct learning evidence (Understand, Apply, Transfer).
- Produce a single teacher briefing that aggregates the three practice sessions and links every claim/recommendation to source attempts.
- Treat insufficient evidence as unknown; never infer mastery from completion or same-session retry alone.
- Verify reporting role permissions and reproducibility against stored evidence.

## 44.6 P4 — Full operational end-to-end acceptance

Automate one complete non-production journey:
1. Admin/Academic configures class, approved package, version, and assignment.
2. Student authenticates and completes the three online practice purposes.
3. Each answer gets immediate feedback; errors trigger correction and remediation; attempts are preserved.
4. All required items meet the session's corrected-completion criteria or enter an explicit authorized exception state.
5. Evaluations, transfer evidence, and learning profile are persisted.
6. Teacher views one consolidated briefing, performs in-person follow-up workflow, and records formal mastery decisions when supported.
7. Guardian sees only permitted, evidence-backed reports.
8. Browser, API, database, role authorization, and audit trail agree.

PASS only when the complete journey is repeatable on the same candidate SHA with synthetic data and all acceptance checks pass.

## 44.7 Execution ownership and handoff discipline

Engineering-owned work must be completed and automatically tested before handoff wherever it can be reproduced with code, synthetic fixtures, CI, API, or database tests. Do not label owner tasks as engineering blockers before explicitly requesting owner intervention.

Owner/academic post-handoff activities may include device-specific keyboard/viewport checks, approval of official academic content/rubrics, and supervised real-student pilot review. These are not excuses to leave reproducible engineering scenarios unimplemented or untested. Any reproducible defect found in handoff returns to engineering with a regression test.

## 44.8 Historical execution record and supersession

The former temporary execution document records baseline and historical attempts from 6–8 December 2026, including earlier branches, CI runs, and evolving acceptance assessments. Those historical observations are retained in summarized form only; branch names and results from old snapshots are not current state. The current operating rule remains a single `main` branch, no new Neon branch, and no Production database/deployment action without the applicable explicit approval.

Current status must be re-read from GitHub Actions and current source at the time of each engineering decision. The historical sequence included:
- initial CI #445 at the 6 December baseline, which was evidence only for that SHA;
- subsequent P0–P4 investigations that distinguished unit/SQL smoke from authenticated browser/API acceptance;
- security hardening, teacher-review lifecycle and browser smoke improvements;
- later consolidated CI evidence recorded in Section 41.7;
- a subsequent Free Essay Evaluator implementation record in Section 41, with its own activation and benchmark gates.

Do not treat any of these historical entries as proof that the newly specified Section 42 immediate correction loop has been implemented. It requires its own code and acceptance evidence.

---

# 45. DOCUMENT GOVERNANCE AND SINGLE SOURCE OF TRUTH

## 45.1 Authoritative documentation

`docs/aplikasi/PANDUAN_UTAMA_APLIKASI_CADAS.md` is the single authoritative application and product guide. It owns:
- product and learning model decisions;
- application architecture and feature contracts;
- AI/assessment behavior;
- Learning Player and package standards;
- security, privacy, and data contracts;
- development priorities, acceptance criteria, and evidence-based status;
- product strategy and future expansion notes.

Other documents in `docs/aplikasi` must not create competing specifications or duplicate status reports.

## 45.2 Folder limit

The folder `docs/aplikasi` may contain at most two Markdown documents:
1. `PANDUAN_UTAMA_APLIKASI_CADAS.md` — mandatory canonical source.
2. `README.md` — brief index that points to the canonical source and states the folder policy.

No temporary execution report, alternate blueprint, or strategy duplicate should be added there. Important decisions and status belong in the main guide.

## 45.3 Maintenance rules

- Before changing application requirements, read and update the canonical guide.
- Preserve historical facts but label old CI, branches, and deployment snapshots as historical.
- Do not state current PASS/FAIL without a current evidence reference.
- Record new approved product decisions in the relevant contract section and update the decision register.
- Add implementation status only after inspecting source/test/run evidence.
- Do not delete substantive decisions merely to reduce document count; merge, deduplicate, and preserve them in the main guide.
- Keep the README concise and link only to the canonical guide.

---

# 46. DECISION REGISTER ADDENDUM — 9 DECEMBER 2026

| ID | Approved decision |
|---|---|
| D-22 | The three weekly online practices are active learning sessions, not unattended homework. |
| D-23 | AI gives immediate, item-level student-facing feedback after every submitted answer. |
| D-24 | An incorrect/incomplete answer begins an adaptive correction/remediation loop on that item. |
| D-25 | Required items must reach 100% corrected completion before a standard practice session is marked complete; first-attempt score remains separately visible. |
| D-26 | The system stores every attempt append-only, including hint/remediation and timing evidence. |
| D-27 | Retry count is interpreted with error type, assistance, independent success, and transfer—not as a standalone ability score. |
| D-28 | Parallel/transfer verification is required when the learning objective claims independent application, reasoning, or method selection. |
| D-29 | The three online practices have distinct purposes: Understand, Apply, Transfer. |
| D-30 | Teacher receives one evidence-linked briefing aggregating the three practices for the weekly in-person session. |
| D-31 | Practice completion, transfer evidence, and teacher-confirmed formal mastery remain separate states. |
| D-32 | CADAS Les remains active product priority; CADAS Free Resource is a later-phase strategy. |
| D-33 | The main application guide is the single source of truth; the application docs folder is limited to the main guide and its README.
| D-34 | Every submitted answer receives immediate, visible, item-level feedback; feedback is not deferred to the end of the worksheet/session. |
| D-35 | An incorrect/incomplete answer is corrected immediately on the same item before the student proceeds to the next required item; retries remain append-only and use adaptive remediation. |

---

# 22. LEARNING SYSTEM CONTRACT — FOUNDATION FREEZE

## 22.1 Purpose and change policy

Before producing learning content at scale, CADAS must freeze the **foundational learning-system contract**. This is a product and data contract, not a commitment to one AI vendor, model, frontend library, or database implementation.

The following are foundational invariants. They must not change silently or be redesigned as a side effect of routine implementation:

1. **Competency identity:** every learning and assessment activity maps to stable Subject, Grade/Level, Semester, Chapter, Competency, and Learning Objective identifiers.
2. **Package identity and version:** every published learning artifact has a stable Package ID, package type, version, academic source version, and approval status. A student's assignment is pinned to a specific package version.
3. **Package roles:** Core Learning, Game Practice, HTML Test, Mastery, and Reinforcement/Bridge are distinct package purposes. Game Practice is practice evidence; it is not automatically an official mastery decision.
4. **Learning event contract:** student actions generate structured, attributable events. At minimum, the event model must distinguish package opened, section/activity started, response submitted, response evaluated, hint/explanation viewed, attempt resumed, activity completed, and assessment submitted. Exact event names and payload schema must be versioned in the technical contract.
5. **Response evidence:** store the item/activity identity, canonical answer or rubric version, student's response, attempt number, timestamps, elapsed time where relevant, scoring result, feedback shown, and source package version. Do not retain only a final aggregate score.
6. **Assessment separation:** deterministic checks, academic rubric evaluation, AI-assisted interpretation, confidence/uncertainty, and teacher review are separately represented. AI must not silently replace deterministic scoring or teacher authority.
7. **Method evidence:** correctness of the final answer and evidence of using the official CADAS core method are separate assessment dimensions. A valid alternative method may receive answer correctness without being counted as proof of core-method mastery.
8. **Mastery decision authority:** AI produces evidence and recommendations. The teacher remains the authority for the formal classroom mastery decision and for assigning follow-up when required by the academic policy.
9. **Learning profile:** competency state is derived from traceable assessment evidence, with history and provenance. Never overwrite historical evidence when a new result arrives.
10. **Assignment and progress:** assignment state, saved progress, submitted responses, evaluated results, and teacher decisions are distinct states. Client-side storage may be a temporary recovery cache, not the authoritative production record.
11. **Game interoperability:** games must expose a defined, sandbox-safe event/output interface and may not access database credentials or call privileged backend services directly.
12. **Security and privacy:** HTML/game packages execute as untrusted content in the Learning Player's isolation boundary. The host validates all incoming events and binds them to authenticated student, assignment, and package context.

## 22.2 Canonical event and evidence pipeline

The required logical pipeline is:

**HTML/Game activity → sandboxed Learning Player bridge → authenticated backend ingestion → immutable response/event evidence → deterministic validation and rubric/AI assessment → confidence and exception routing → teacher review/decision → competency learning profile → teacher/parent reporting.**

The implementation may use different internal services, queues, or storage technologies, but must preserve this meaning, ordering, provenance, and authority boundary.

## 22.3 Learning intelligence is not a single self-training model

CADAS Student Learning Intelligence is a controlled assessment system combining:
- deterministic answer and calculation validation where possible;
- versioned academic rubrics and method definitions;
- AI-assisted interpretation for responses that need semantic or procedural analysis;
- confidence and uncertainty handling;
- teacher review and correction;
- evidence-based competency progression.

Do not assume an opaque model can infer mastery from a single score. Do not train or update a model automatically from student activity without an approved data governance, consent, evaluation, and rollback policy. Model/provider changes must pass a benchmark regression suite and preserve the external assessment contract.

## 22.4 Items that may evolve without breaking the contract

The following may change behind stable interfaces: AI model/provider, prompt implementation, internal service decomposition, database indexes/storage optimization, frontend styling, game engine/library, analytics visualization, and hosting topology. Any change must pass contract and regression tests.

## 22.5 Freeze gate before scaled content production

The foundation is considered frozen only when the following are documented, implemented in a thin vertical slice, and tested end-to-end:
- package manifest and version pinning;
- Learning Player sandbox and authenticated bridge;
- event and response schema;
- persistence and resume behavior;
- deterministic scoring path;
- AI/rubric assessment interface with uncertainty routing;
- teacher review and formal mastery decision;
- learning profile update with full evidence lineage;
- reporting data contract;
- migration/versioning and backward-compatibility policy.

A document-only design is not sufficient. The vertical slice must prove that one real student assignment can be opened, answered, saved, resumed, assessed, reviewed by a teacher, and reflected correctly in the learning profile and report.

## 22.6 Change control

A change to the foundational invariants requires a versioned architecture decision record, impact analysis for existing packages and student evidence, migration/backward-compatibility plan, regression results, and explicit owner approval. Do not modify existing content in bulk merely because an internal implementation has changed. Use adapters or versioned contracts wherever possible.


## 22.7 Validation status of the AI Learning Intelligence policy

The recommended routing policy (deterministic evaluation for objectively verifiable responses; rubric/AI analysis for semantic or procedural responses; teacher escalation for ambiguous or low-confidence evidence; teacher authority for formal mastery) is the **current working hypothesis**, not yet the final approved academic policy.

Final approval must follow:
1. offline backtests using a versioned, representative answer set with expert/teacher reference labels;
2. adversarial and edge-case tests, including alternative valid methods, incomplete work, arithmetic slips, ambiguous handwriting/text, hints, retries, and inconsistent answers;
3. calibration and error analysis by competency, item type, grade, and response mode;
4. real-student pilot backtests with teacher oversight, after appropriate school/parent permissions and student-data protections;
5. comparison of system recommendations against teacher judgments, with false-positive and false-negative mastery cases explicitly reviewed;
6. documented acceptance criteria, limitations, rollback plan, and owner/academic approval.

During pilots, AI outputs are advisory only. They must not autonomously promote/demote a student's formal mastery state or determine consequential student placement. Preserve raw evidence, model/prompt/rubric versions, confidence, and teacher corrections. Do not use pilot student data for model training unless separately approved under a documented governance and consent process.

The final decision may retain, narrow, or revise the routing policy based on evidence. Such revision must preserve the stable event, evidence, provenance, and teacher-authority contracts unless a formally approved architecture change is made.


# 23. IMPLEMENTATION BLUEPRINT — MINIMUM VIABLE LEARNING APPLICATION

## 23.1 Keputusan arsitektur implementasi

Implementasi awal menggunakan:
- **Frontend:** React + TypeScript + Vite.
- **Backend:** Node.js serverless API pada Vercel, terpisah secara logis dari frontend.
- **Database:** PostgreSQL pada proyek NeonDB yang sudah tersedia.
- **Database access:** `@neondatabase/serverless` melalui backend saja; browser tidak pernah menerima connection string.
- **Validation/contracts:** schema validation terpusat dan versioned (request, response, event, package manifest).
- **Learning runtime:** HTML5 Learning Player dalam sandboxed iframe. HTML5 native menjadi standar game; GDevelop boleh digunakan untuk prototipe atau game kompleks setelah lolos uji integrasi.
- **Source of truth:** backend dan PostgreSQL. Local storage/IndexedDB hanya cache pemulihan sementara, bukan catatan resmi.

Identitas dan sesi menggunakan Better Auth pada backend. Password tidak boleh disimpan sendiri dalam tabel aplikasi; identitas autentikasi dipetakan ke cadas.app_users melalui auth_provider dan auth_subject. Backend tetap menjadi satu-satunya pemilik otorisasi domain CADAS.

## 23.2 Deployment topology

Untuk MVLA, frontend dan API dapat berada dalam satu proyek Vercel tetapi tetap dipisahkan:
- React static build untuk aplikasi.
- `/api/*` untuk backend serverless.
- NeonDB sebagai database terkelola.
- Environment variables hanya pada server: `DATABASE_URL`, secret autentikasi, dan secret integrasi.
- Environment Development/Preview/Production harus dipisahkan. Jangan mengarahkan pengujian ke data produksi.
- Migrasi database disimpan sebagai SQL versioned di repository dan dijalankan secara eksplisit.

## 23.3 Database domain awal

Skema awal mencakup domain minimum berikut:
1. Identity mapping dan profil pengguna: user, student, teacher, guardian.
2. Struktur akademik: subject, program, academic level/term, competency.
3. Operasional kelas: class, membership, schedule.
4. Konten: learning package, immutable package version, competency mapping.
5. Penugasan: assignment dan target siswa.
6. Runtime: learning session, append-only learning event, answer submission.
7. Evaluasi: assessment result, teacher review/decision, student progress.
8. Governance: audit log.

Semua tabel harus memiliki primary key, foreign key, timestamps, constraint, dan index yang sesuai. Identitas login berasal dari provider autentikasi dan dipetakan ke user internal; tabel aplikasi tidak menyimpan password. Data siswa bersifat pribadi: minimalkan pengumpulan, batasi akses per role/kelas, catat akses/perubahan penting, dan jangan memasukkan data identitas ke prompt AI tanpa dasar dan perlindungan yang disetujui.

## 23.4 API boundary

Endpoint awal (nama final mengikuti implementasi dan kontrak versi):
- `GET /api/health` — health check tanpa membocorkan konfigurasi.
- `GET /api/me` — identitas dan role pengguna terautentikasi.
- `GET /api/student/assignments` — penugasan siswa yang berhak diakses.
- `GET /api/packages/:packageVersionId` — metadata paket yang dipublikasikan.
- `POST /api/learning-sessions` — mulai/lanjut sesi.
- `POST /api/learning-events` — menerima event tervalidasi dengan idempotency key.
- `POST /api/submissions` — menyimpan jawaban; backend menentukan status dan penilaian deterministik.
- `GET /api/learning-sessions/:id` — memulihkan progres.
- `GET /api/teacher/classes/:classId/learning-summary` — ringkasan hanya untuk guru yang berwenang.
- `POST /api/teacher-reviews` — keputusan/koreksi guru dengan audit trail.

Semua endpoint selain health check memerlukan autentikasi dan otorisasi server-side. Validasi ownership dan relasi kelas harus dilakukan pada setiap request; menyembunyikan tombol di frontend bukan kontrol akses.

## 23.5 Event and persistence rules

- Event memiliki `event_id` unik, `event_type`, `occurred_at`, `session_id`, `package_version_id`, dan payload tervalidasi.
- Event mentah bersifat append-only; koreksi dibuat sebagai event/record baru, bukan menimpa bukti lama.
- Submission memakai idempotency key dan unique constraint untuk mencegah duplikasi saat retry.
- Progress adalah proyeksi yang dapat direkonstruksi dari event/submission; bukan pengganti bukti mentah.
- Jawaban dan event disimpan di backend. Client cache hanya membantu pemulihan saat offline.
- Paket yang sudah dipublikasikan immutable. Perubahan konten menghasilkan package version baru.

## 23.6 MVLA delivery sequence

1. Repository scaffold dan CI: React/TypeScript, API Node.js, shared contracts, lint/typecheck/test.
2. Neon migration baseline dan schema verification.
3. Authentication adapter dan role-based authorization.
4. Academic/class/assignment read path.
5. Learning Player sandbox dan package manifest loader.
6. Session, event, answer submission, idempotency, resume.
7. Teacher summary dan manual teacher review.
8. Pilot package Misi Kurir Angka dan satu game HTML5 native.
9. End-to-end, security, mobile, reconnect, and regression tests.

MVLA tidak dianggap selesai sebelum satu siswa dapat menyelesaikan satu alur belajar dan guru dapat memeriksa bukti serta hasilnya.

## 23.7 Game technology decision

HTML5 native (HTML/CSS/TypeScript/JavaScript, SVG/Canvas bila perlu) adalah standar integrasi utama karena event dan lifecycle dapat disesuaikan langsung dengan Learning Player contract. GDevelop bukan fondasi runtime wajib. Game GDevelop hanya diterima jika hasil ekspor HTML5 dapat berjalan dalam sandbox, mengirim event melalui bridge resmi, tidak mengakses database/API rahasia secara langsung, mendukung resume, dan lulus fixture/regression yang sama. Keputusan engine final dapat ditinjau berdasarkan hasil prototipe, bukan asumsi.

## 23.8 Implementation status

Status implementasi terkini:
- Repository aplikasi memiliki scaffold React 18 + TypeScript + Vite, Vercel Node API, Neon driver, login UI, dan Better Auth integration scaffold.
- Neon project `cadas-matematika`: project `dark-silence-00178421`, branch default `main` (`br-misty-snow-bicc290w`), database `neondb`.
- Migration `0001_initial_learning_core` sudah diterapkan dan diverifikasi: 27 tabel di schema `cadas`, termasuk migration ledger.
- Better Auth 1.7.29 dipilih. Schema autentikasi belum di-generate atau diterapkan.
- Student login dirancang menggunakan username/kode siswa; adult login menggunakan email aktif. Email teknis siswa memakai UUID internal di domain `accounts.lescadas.site`, bukan login identifier atau alamat pengiriman.
- Provisioning akun, CADAS role/ownership authorization, Vercel linkage/deployment, serta build dan runtime tests masih belum selesai.
- AI assessment routing: PROVISIONAL / UNDER VALIDATION; tidak menjadi blocker untuk membangun event/evidence dan teacher review contracts.


## 23.9 Execution log — 4 December 2026

The first implementation slice has been created and checked:
- Repository runtime scaffold created: React 18, TypeScript, Vite, Vercel Node API entry point, and Neon serverless driver.
- Initial migration committed at `database/migrations/0001_initial_learning_core.sql`.
- Neon project reused: `cadas-matematika`, project ID `dark-silence-00178421`, default branch `main` (`br-misty-snow-bicc290w`), database `neondb`.
- Migration `0001_initial_learning_core` applied and recorded in `cadas.schema_migrations`.
- Verification returned 27 tables in schema `cadas`, including identity mapping, academic structure, classes, package versions, assignments, learning sessions/events, answer submissions, assessment results, teacher reviews, progress, audit log, and migration ledger.
- Frontend starter screen and `GET /api/health` database connectivity check added.
- Better Auth 1.7.29 selected; server config, username/email React client, Vercel catch-all auth route, student login screen, and non-deliverable student technical-email helper added.
- Student technical email convention: `student.{internal_user_uuid}@accounts.lescadas.site`; it is not a login identifier, recovery address, or mail destination.

Not yet completed or verified:
- Better Auth schema generation/application, student account provisioning, first-login password change, and server-side CADAS role/ownership authorization.
- Local dependency installation, TypeScript/build/test execution, and CI.
- Vercel project linkage, environment variable configuration, and deployment.
- CRUD/API for academic data, classes, assignments, learning sessions, events, submissions, and teacher review.
- Learning Player sandbox and end-to-end student-to-teacher workflow.

Therefore the current status is **FOUNDATION SCAFFOLD + DATABASE BASELINE APPLIED**, not FOUNDATION_FROZEN, VERTICAL_SLICE_PASS, or MVLA complete. Do not claim production readiness until the outstanding tests and gates pass.


## 23.10 Authentication and account identity policy

### Provider and login methods

- **Authentication provider:** Better Auth, self-hosted within the CADAS Vercel application and connected to the existing NeonDB project.
- **Student login:** username or student code + password through the Better Auth username plugin. The student never needs to know or enter an email address.
- **Admin, teacher, and guardian login:** their registered, active email + password.
- Public self-registration is disabled. Accounts are provisioned by authorized CADAS staff.
- Username is immutable after provisioning in the initial release. Student codes and usernames must be unique and must not contain a student's full name or other unnecessary personal information.
- The Better Auth admin plugin is an authentication administration capability only. It does not replace CADAS academic roles, class ownership, or authorization rules.

### Student technical email

Better Auth requires an email field even when the username plugin is used. For student accounts, the email is a technical, non-deliverable identifier only:

`student.{internal_user_uuid}@accounts.lescadas.site`

Rules:
1. Generate it on the server from the immutable internal CADAS user UUID. Do not derive it from a student's name, date of birth, phone number, or student code.
2. Use accounts.lescadas.site as the configured technical email domain. This does not imply that mailboxes or mail delivery are provisioned.
3. Never show this address in the student UI, login form, student export, or parent-facing reports.
4. Never use it as a username, login identifier, recovery destination, or notification destination.
5. Do not enable email verification or email-based password reset for student accounts. Student recovery must go through an authorized guardian/admin process with audit logging.
6. Do not send mail to this domain. Any future email notification must use a separately verified contact address belonging to the guardian or adult account.
7. If the technical domain changes, keep the account UUID and username stable; perform a controlled email-field migration with uniqueness checks.

### Provisioning and authorization

- Admin may create student accounts within the institution.
- A teacher may create a student account only when the teacher is authorized for the target class. The server must verify the teacher-to-class relationship; hiding UI controls is not authorization.
- Student provisioning must be a server-only operation. Never expose the Better Auth admin creation endpoint directly to an untrusted browser or accept arbitrary roles from the client.
- The provisioning workflow must create the Better Auth identity, cadas.app_users mapping, cadas.student_profiles record, and class membership with consistency/compensation handling. Duplicate student codes, usernames, or class memberships must be rejected safely.
- Initial passwords must be generated or set through a controlled process, shown only once to the authorized creator, and changed by the student at first successful login. Never log or persist plaintext passwords.
- Guardian linking requires a verified guardian account and an explicit relationship record. A parent email must never be reused as the student's technical email.

### Security and operational gates

- Configure BETTER_AUTH_SECRET (minimum 32 high-entropy characters), BETTER_AUTH_URL, BETTER_AUTH_TRUSTED_ORIGINS, and DATABASE_URL as server-only environment variables. Never prefix secrets with VITE_.
- Use HTTPS in production, secure HttpOnly cookies, trusted-origin restrictions, rate limiting, and generic login errors that do not disclose whether a username/email exists.
- The Better Auth schema must be generated from the exact installed Better Auth version and committed as a new numbered migration before applying it to Neon. Do not hand-copy a schema from a different version.
- Apply and verify the authentication migration on a non-production/test branch before production.
- Map Better Auth identity IDs to cadas.app_users.auth_subject. CADAS roles and class-scoped permissions remain authoritative in backend tables and checks.
- Before release, test username sign-in, adult email sign-in, public signup rejection, session creation/expiry/revocation, disabled users, duplicate identifiers, student provisioning, teacher class-scope denial, guardian linking, and password recovery.

**Implementation status:** Better Auth package/configuration/client/route and the student technical-email helper are committed as an initial integration slice. The Better Auth database schema has not yet been generated or applied; account provisioning, role authorization, first-login password change, and runtime/build tests remain open. Authentication is therefore not yet production-ready.


## 23.11 Authentication implementation log — 4 December 2026

Committed implementation slice:
- Added Better Auth `1.7.29` dependency (version range pinned to the 1.7 release line).
- Added server configuration with username plugin, admin plugin, disabled public sign-up, trusted origins, and secure cookie attributes.
- Added React client plugin and a login screen with two entry modes: student username/student code, and adult email.
- Added Vercel catch-all route at `/api/auth/*`.
- Added server-side helper and unit tests for the technical student email format. The identity is generated from the immutable internal UUID as `student.{uuid}@accounts.lescadas.site`; it is never shown or used for login or mail delivery.
- Updated environment example and repository setup documentation.

Not yet verified:
- Better Auth schema generation from the exact installed package, SQL migration review, and application to a non-production Neon branch.
- Package installation, TypeScript build, unit test execution, Vercel API runtime, cookie/session behavior, and browser login tests.
- Adult account bootstrap, controlled student provisioning, class-scoped teacher authorization, guardian linking, and first-login password change.
- Vercel project linkage and deployment. The existing Vercel project `cadas-matematika` is currently configured as Next.js and has no Git repository link; do not deploy this Vite app to it until project settings/linkage are deliberately reconciled.

**Current status:** LOGIN UI + BETTER AUTH INTEGRATION SCAFFOLD COMMITTED; AUTH DATABASE AND RUNTIME NOT YET VERIFIED. This is not a working production login or a deployable release until the above gates pass.


## 23.12 MVLA implementation progress — 4 December 2026

### Implemented and committed
- Better Auth 1.7.29 with Neon PostgreSQL Pool in isolated schema `auth`; student username login and adult email login.
- Public sign-up guarded by a server-only provisioning secret. Login is rejected when the corresponding CADAS account is missing or inactive.
- Student account provisioning with immutable username/student code, UUID-derived non-deliverable technical email, generated one-time password, forced first-login password change, class membership, and audit record.
- Admin provisioning for teacher, guardian, and admin accounts (only super admin may create another admin); staff accounts also require first-login password change.
- Class listing/creation, teacher-to-class assignment, guardian-to-student linking, student/staff listing, academic catalog and competency management.
- Package/version creation with competency mapping, immutable HTML upload to Vercel Blob, and publication gate requiring HTTPS content URI and SHA-256.
- Assignment listing/creation, student session start/resume, answer submission persistence, event persistence, teacher submission inbox, and teacher review workflow.
- Student dashboard, role-aware dashboards, first-login password-change screen, and sandboxed HTML5 Learning Player with a server-validated event/submission bridge.
- SQL migrations 0001–0007 are versioned in the repository. Neon contains 29 tables in `cadas` and 5 tables in `auth`; schema metadata and migration ledgers were inspected.

### Important limits / open gates
- No initial super-admin identity has been created because its email and initial password must be set privately by the owner. Use the one-time bootstrap script; never hardcode credentials in the repository.
- Vercel Blob upload integration is implemented for immutable self-contained HTML files (4 MB request limit), with SHA-256 metadata. The storage token is not configured yet; package upload is unavailable until `BLOB_READ_WRITE_TOKEN` is added to the Vercel environment.
- CI run #186 completed successfully: TypeScript, generated Better Auth schema, clean-database migrations, transactional learning evidence and explicit teacher mastery flow, student username-only/adult email-only authentication, production and full dependency audits, unit tests, and production build all passed.
- Live sign-in, provisioning, cookies, rate limiting, student isolation, teacher class-scope denial, guardian isolation, content iframe bridge, and complete E2E require seeded test accounts and a runtime environment with secrets.
- The student learning player is a bridge shell; real approved chapter HTML and its game/test interactions must still be attached and tested.
- No AI-based mastery decision is implemented. Teacher review remains authoritative; AI assessment policy remains provisional and under validation.

**Status:** APPLICATION VERTICAL SLICE UNDER CONSTRUCTION. Database baseline and main API/UI workflows are committed; not yet a production release.


### Additional vertical-slice safeguards
- Student email sign-in is rejected; students authenticate only by username/student code. Adult roles authenticate only by email.
- First-login password change is enforced for provisioned student and staff accounts through a dedicated server endpoint.
- Student answer and event endpoints use idempotency keys and transaction boundaries; cross-student idempotency collisions are rejected.
- One session per student/assignment is enforced by a database unique constraint; session completion and event persistence are atomic.
- Teacher review can request follow-up, reopening the student's session. Competency evidence is moved back to developing until new evidence is reviewed.
- Teacher final mastery decision is an explicit, auditable action (`teacher_confirmed` or `developing`); no AI or automatic rule can assign teacher_confirmed.
- CI now applies all numbered migrations to a clean PostgreSQL service, generates the Better Auth schema from the pinned version, smoke-tests username-only student and email-only adult login, runs dependency audits, unit tests, TypeScript checks, and production build.


### Backtest result — CI run #186
- Result: **PASS**.
- TypeScript checks: PASS.
- Better Auth schema generation (pinned package): PASS.
- Clean PostgreSQL migration application and schema assertions: PASS.
- Transactional learning flow: PASS (class scoping, package-to-competency mapping, session uniqueness, event/answer idempotency, teacher-review uniqueness, progress readiness, and explicit teacher mastery decision).
- Authentication flow: PASS (public sign-up rejected; student username login accepted; student technical-email login rejected; adult email login accepted; adult username login rejected).
- Production and full dependency audits: PASS.
- Unit tests: PASS.
- Vite production build: PASS.

**Interpretation:** automated CI/backtests are green. This does not certify zero defects or replace live deployment, owner-created super-admin bootstrap, Vercel Blob token setup, and a supervised real-student/teacher pilot.


## 23.13 Preview hardening execution log — 5 December 2026

Work continues only on `plan/hobby-preview-readiness`; no branch is created and `main`, production domain, production deployment, and production database are out of scope.

### Verified current baseline
- PR #1 head commit `ce28fa0343425236ccb2ae413d8c99ec02f57b27` passed the latest observed GitHub Actions run #47458829217.
- The passing run includes typecheck, generated Better Auth schema, clean PostgreSQL migrations, learning/mastery backtest, Better Auth student/adult login tests, dependency audits, unit tests, and production build.
- The Vercel preview was reported READY. This is not equivalent to acceptance of all authenticated browser workflows.
- Deployment layout has one catch-all API function and preserves the 23 named handler paths plus Better Auth wildcard routing (24 logical route entries).

### Remaining acceptance work
- Gate 1: prove route parity for query strings, HTTP methods, request bodies, malformed JSON, 1 MiB default limit, 4 MiB upload limit, Better Auth raw body, and unknown-route 404 behavior against Preview.
- Gate 2: owner-controlled super-admin bootstrap; test staff/student provisioning, first-login password change, duplicate identifiers, class scoping, guardian-child isolation, and role escalation denial using non-sensitive preview data.
- Do not create demo accounts or write preview data until the owner approves the bootstrap procedure and the preview environment is confirmed isolated from production.
- Do not mark `FOUNDATION_FROZEN`, `VERTICAL_SLICE_PASS`, or `MVLA complete` until the acceptance evidence exists.


## 23.14 Runtime isolation finding — 5 December 2026

- Latest CI run #47462005796 completed successfully across all workflow steps: typecheck, Better Auth schema generation, clean PostgreSQL migrations, learning/mastery backtest, Better Auth login flows, dependency audits, unit tests, and production build.
- Latest Preview deployment for commit `a5784d1ba4ca9e84208baef54048103b07a25f87` is READY. This is not evidence that Preview is isolated or safe for writes.
- Metadata-only Vercel environment inspection found `DATABASE_URL` shared by Production and Preview and explicitly described as the production Neon connection. `BLOB_READ_WRITE_TOKEN` is shared by Production, Preview, and Development. `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, and `CADAS_PROVISIONING_SECRET` also target Production and Preview. No branch-specific Preview overrides exist.
- Read-only Neon inventory found only the default `main` branch in project `cadas-matematika`; no pre-existing isolated staging branch was available.
- **Safety hold:** no Preview data writes, super-admin bootstrap, account/class/student creation, package upload/publish, assignment, submission, or progress mutation until an isolated non-production database and Blob target are explicitly approved and configured. Do not read or expose secret values.
- No Neon branch, database, Blob store, Git branch, production alias, or production data was created or modified during this check.
- Gate 2 is **BLOCKED** pending owner decision on an isolated non-production target and Preview-specific environment overrides. Do not mark `FOUNDATION_FROZEN`, `VERTICAL_SLICE_PASS`, or `MVLA complete`.


---

# 24. CURRENT EXECUTION DIRECTION — APPLICATION FIRST

**Decision confirmed by product owner: 5 December 2026**

This section supersedes any interpretation that the existing HTML package is the application architecture baseline.

## 24.1 System-of-record decision

The CADAS application is the system of record. The application architecture, backend contracts, security model, workflow, data model, and HTML Learning Player define how learning content must integrate.

Existing HTML packages are content references only. They may contain useful academic material and interactions, but they must not dictate application behavior, API shape, persistence, assessment workflow, or security boundaries.

The current H01 HTML is considered approximately 90% useful as a content draft. It is not the acceptance baseline for application readiness and must not be treated as the final integration contract.

## 24.2 Required sequence

1. Complete and verify the application foundation: authentication, role-based access, admin/staff/student/guardian accounts, classes, assignments, package lifecycle, learning sessions, progress, submissions, teacher review, mastery decisions, audit trail, and operational controls.
2. Complete end-to-end application tests using synthetic packages and synthetic learner data. Validate every role and cross-role isolation without relying on the legacy H01 HTML.
3. Complete and freeze the official HTML Learning Player integration contract: package manifest, immutable package/version identity, question identity, supported response types, event bridge, submission payload, progress/resume, completion, server validation, and error/retry behavior.
4. Only after the application and contract pass, revise/rebuild H01 HTML using the existing H01 content as the source material and the frozen application contract as the integration target.
5. Run item-level academic backtests and full HTML-to-backend integration backtests on the rebuilt H01 package.
6. Scale content production only after the pilot passes.

## 24.3 Application acceptance before content rebuild

Application acceptance must be demonstrated with synthetic fixtures and include:

- Admin/super-admin sign-in and account administration.
- Teacher, student, and guardian authentication and scoped access.
- Class creation, teacher assignment, guardian-child linking, and student provisioning.
- Package upload, review, approval/publication, immutable version reference, and assignment.
- Student session start, player load, event capture, answer submission, autosave/progress persistence, resume after refresh/interruption, and completion.
- Teacher access to submitted evidence, review/correction, and explicit mastery decision.
- Correct handling of duplicate/replayed requests, unknown question IDs, wrong assignment/session ownership, malformed payloads, and unauthorized cross-class/cross-student access.
- Audit logging and evidence that student practice scores are not conflated with mastery.
- Browser E2E on desktop and mobile-sized viewports.

No test may use production data or production-connected Preview resources.

## 24.4 HTML integration contract requirements

The final contract must make the application authoritative for:
- Package and package-version identity.
- Assignment and learning-session identity.
- Canonical question IDs and allowed question set.
- Supported question/response types and validation rules.
- Event names and payload schema.
- Submission idempotency and retry semantics.
- Progress checkpoints and resume behavior.
- Completion and teacher-review state transitions.
- Server-side scoring/assessment boundaries and teacher override.

The browser/player is an untrusted client. The backend must validate session ownership, assignment/package version, question membership, response shape, idempotency, and permitted state transitions. Client-provided scores or mastery claims must not be authoritative.

## 24.5 Admin access and bootstrap

The first super-admin account must be created through the controlled server-side bootstrap process, never through public signup and never by embedding credentials in source code, browser code, Git, logs, or chat.

The existing `scripts/bootstrap-admin.ts` is the designated initial bootstrap path. It requires owner-controlled `CADAS_BOOTSTRAP_ADMIN_EMAIL`, `CADAS_BOOTSTRAP_ADMIN_NAME`, `CADAS_BOOTSTRAP_ADMIN_PASSWORD`, and `CADAS_PROVISIONING_SECRET`; the password must be at least 12 characters and the provisioning secret at least 32 characters. The owner must use a private, approved non-production target for the first login test. Do not run this script against the current Preview configuration while its database and Blob settings are shared with Production.

After bootstrap, verify:
- The account exists as active `super_admin` in `cadas.app_users`.
- Adult login uses the registered email (not the student username path).
- `/api/me` resolves the active CADAS profile and role.
- The dashboard exposes only the actions authorized for super-admin.
- Password change and sign-out/sign-in work.
- No bootstrap password or provisioning secret is returned to the client or logged.

## 24.6 Gate discipline

A successful typecheck, unit suite, migration smoke test, CI run, or Vercel READY state is necessary but not sufficient. Do not mark application-ready, player-contract-frozen, or pilot-ready until the corresponding runtime and E2E evidence exists.

Current Preview isolation finding remains a hard stop for authenticated write tests. No production database, Blob, domain, or user records may be touched as a workaround.


---

# 25. NON-NEGOTIABLE OPERATING POLICY — SINGLE PRODUCTION DATABASE AND SINGLE REPOSITORY BRANCH

**Decision explicitly approved by the product owner: 5 December 2026. This policy is binding and must not be changed, weakened, bypassed, or reinterpreted by an agent, developer, CI workflow, deployment automation, or future project document. Only a new explicit written decision from the product owner may amend it.**

## 25.1 One database branch only
- CADAS uses exactly one Neon database branch: the existing production branch `main` in project `cadas-matematika`.
- No staging, preview, test, development, temporary, shadow, migration, or experimental Neon branch may be created.
- No second database branch or replacement database may be introduced as a workaround.
- All schema migrations are reviewed and tested against disposable local/CI PostgreSQL environments first, then applied in a controlled maintenance window to the one production branch.
- Do not use tooling that silently creates a temporary Neon branch for migration preparation or query tuning.
- Before each production migration, record the exact migration files, order, checksums, preflight results, expected schema effects, and rollback/forward-recovery plan. Never improvise destructive SQL.
- Production data must not be reset, truncated, or deleted to make tests pass.

## 25.2 One repository branch only
- The repository must have exactly one long-lived branch: `main`.
- Do not create feature, fix, staging, release, preview, hotfix, or experiment branches.
- All future repository changes are committed directly to the single `main` branch after local/CI validation and review.
- Consolidate the current work into `main`; after verifying the consolidation, remove obsolete working branches and close/retire their PRs as appropriate.
- Do not recreate a second branch after consolidation. This rule can only be changed by a new explicit written owner decision.

## 25.3 Production-first operational model
- Production is the only persistent CADAS application environment and the only persistent database target.
- Vercel Preview deployments may be used for build inspection and non-mutating public smoke checks only. They must not perform authenticated writes, bootstrap accounts, provision users, mutate classes, upload/publish packages, assign learning, submit answers, or write progress against the shared production database or Blob store.
- Authenticated workflow and data-write acceptance tests run against the production deployment only after code/CI, migration preflight, backup/recovery, and security gates pass. Use clearly marked synthetic test identities and records, isolate them by reserved naming/metadata, and remove only those exact test records after evidence capture.
- Never use real learner/guardian data for test fixtures. Never delete records unless their test ownership is positively verified.
- Keep Production secrets server-side. Never retrieve, print, commit, or ask the owner to paste passwords or provisioning secrets into chat. Use a private execution channel for bootstrap credentials.

## 25.4 First Super Admin and controlled release
- The first owner-controlled Super Admin is provisioned using the existing server-side `scripts/bootstrap-admin.ts` mechanism after the production schema and auth configuration have passed preflight.
- Bootstrap must be idempotent or guarded against duplicate creation; verify target project/branch/database identity before execution.
- Verify the active `super_admin` profile, email login, `/api/me` role resolution, authorized dashboard actions, password change, sign-out/sign-in, and absence of secrets in responses/logs.
- Do not claim Admin login is operational until the account has been created and the actual production login flow has been verified.
- After the controlled production test, preserve the owner account and remove only explicitly identified synthetic test accounts/data.

## 25.5 Supersession and enforcement
- This section supersedes all earlier statements in this guide that require a separate non-production Neon branch/database, prohibit all production migration/bootstrap after owner approval, or require the first Super Admin to be created in a non-production target.
- In particular, Sections 23.13, 23.14, 24.3, 24.5, and 24.6 must be read subject to this policy. Their historical findings remain factual records, but their former operational restrictions are no longer current.
- The application-first sequence in Section 24 remains in force: finish and test the application foundation first; freeze the Player contract next; rebuild H01 HTML afterward.
- If any script, CI workflow, deployment setting, or tool conflicts with this policy, stop and correct the implementation; do not silently create another branch or database.


## 25.6 Production database inventory — read-only audit, 5 December 2026
- Neon project: `cadas-matematika`; sole branch: `main`; database: `neondb`; PostgreSQL 18.
- Read-only catalog audit: 34 application tables total, comprising 29 in schema `cadas` and 5 in schema `auth`.
- Migration ledger already present: CADAS versions `0001`, `0003`, `0004`, `0005`, `0006`, `0007`; Better Auth version `0002`. Do not replay these as a destructive reset or assume an empty schema.
- Approximate table statistics show existing seed/reference rows in `cadas.academic_levels` (6), `cadas.programs` (1), and `cadas.subjects` (1); user/auth/session, class, assignment, package, learning, submission, and progress tables currently report zero estimated rows. These are PostgreSQL statistics, not exact row counts.
- The current code branch's CI smoke script applies the same migration set to a clean disposable PostgreSQL instance and verifies 29 CADAS tables, 5 auth tables, and the expected migration ledger.
- No production migration was run as part of this inventory. The audit was read-only.


### 25.7 Vercel environment scope enforcement — 5 December 2026
- Vercel environment-variable targets were narrowed to `production` only for `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `BETTER_AUTH_SECRET`, `CADAS_PROVISIONING_SECRET`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, and `CADAS_STUDENT_EMAIL_DOMAIN`.
- Sensitive values were not retrieved or changed; only environment target scope was changed. Production values remain untouched.
- New Preview deployments therefore do not receive the Production database, Blob, auth, or provisioning configuration. Existing Preview deployments may retain their prior deployment-time environment snapshot until superseded; do not use them for authenticated operations.
- Any future Preview deployment is for build/static inspection only. Production is the sole runtime environment with persistent CADAS credentials and storage.

---

# 26. BRAND IDENTITY, DESIGN SYSTEM & GLOBAL UI

**Owner-provided visual identity — 5 December 2026**

The official CADAS Cara Cerdas logo and tagline supplied by the product owner are the visual source of truth for the public website and application shell.

**Official brand name:** CADAS — CARA CERDAS  
**Official tagline:** “Bukan sekadar belajar. Belajar menjadi lebih cerdas.”

The logo communicates a cheerful, energetic, child-friendly learning brand through glossy, rounded, multicolored lettering, a deep navy outline, yellow accents, and a clean white background. The application must translate that identity into a polished, readable, trustworthy education product. It must not reproduce the glossy 3D treatment on every interface element.

## 26.1 Brand principles

1. Friendly and encouraging, never childish to the point of reducing usability.
2. Bright brand accents balanced by calm navy, white, and neutral surfaces.
3. Strong readability and clear hierarchy for students, parents, teachers, and administrators.
4. Consistent across public landing page, authentication, dashboards, learning player chrome, and responsive layouts.
5. Functional status colors must remain distinguishable from decorative brand colors.
6. The official logo artwork must be used as an image asset; do not recreate or approximate the lettering with CSS text.
7. The exact tagline wording and punctuation must be preserved.

## 26.2 Brand color tokens

The following values are the initial digital UI palette derived from the supplied logo. They are design tokens, not a requirement to use every color in every component. The logo image remains the authoritative color reference.

| Token | Hex | Intended use |
|---|---|---|
| Brand navy | #172F70 | Primary text accents, navigation, footer, strong headings |
| Deep navy | #10245A | Hover/pressed primary controls, dark surfaces |
| Brand red | #F23B45 | Small energetic accent, selected highlights |
| Brand yellow | #FFC928 | CTA accent, decorative rays, progress highlights |
| Brand blue | #079FEA | Links, information, primary learning accent |
| Brand green | #54D62F | Positive learning accent and selected success illustration |
| Brand purple | #B52BEA | Secondary accent, category distinction |
| Surface white | #FFFFFF | Main application surface |
| Surface soft | #F6F8FC | Page background and quiet sections |
| Surface blue | #EEF4FF | Selected navigation, learning cards, callouts |
| Text primary | #17233F | Main readable text |
| Text secondary | #667085 | Supporting text |
| Border subtle | #E4E9F2 | Dividers, card outlines |
| Success | #16834A | Success state only |
| Warning | #A86400 | Warning state only |
| Danger | #C62828 | Error/destructive state only |

CSS custom properties are mandatory. Components must consume tokens rather than repeat arbitrary hex values.

## 26.3 Logo asset and usage

The supplied logo must be committed to the repository as:

`public/brand/cadas-cara-cerdas-logo.png`

This is the canonical web asset path. Until the binary asset is committed, UI implementation may reference this path but must not claim the asset is already present in the repository.

Usage rules:
- Preserve the original aspect ratio.
- Use `object-fit: contain`.
- Never stretch, crop, recolor, rotate, or add effects that alter the official artwork.
- Do not place the logo on a busy image or low-contrast surface.
- Prefer a white or very light neutral background.
- On desktop public navigation, use a compact logo lockup with a practical maximum height of approximately 64–76 px.
- On mobile, use a compact version with maximum height approximately 48–56 px.
- In the main hero, the logo may be larger but must not overwhelm the headline and primary action.
- Provide meaningful alt text: `CADAS Cara Cerdas — Bukan sekadar belajar. Belajar menjadi lebih cerdas.`
- If a future transparent or horizontal logo variant is approved, record it as a separate official asset; do not edit the supplied artwork silently.

## 26.4 Typography

Use a modern, highly readable sans-serif family. Preferred stack:

`"Nunito Sans", "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`

A rounded display face may be used for short public headings only if loaded locally or through an approved font provider. Body copy, forms, tables, and learning content must prioritize legibility over decorative style.

Rules:
- Body text: 16 px baseline, line-height 1.55–1.7.
- Main page hero heading: responsive 40–64 px desktop and 32–42 px mobile.
- Dashboard page heading: 28–36 px desktop and 24–30 px mobile.
- Form labels and controls: minimum 14–16 px.
- Avoid all-caps for long text.
- Do not use italic as the default style for the tagline outside the brand lockup.
- Maintain visible keyboard focus and sufficient contrast.

## 26.5 Shape, elevation, and visual language

- Rounded cards: 16–22 px radius.
- Buttons: 12–16 px radius; pill style only for compact chips or selected brand CTA where appropriate.
- Inputs: 12–14 px radius with clear focus border.
- Use subtle shadows; avoid heavy glossy bevels and 3D text outside the official logo.
- Use thin neutral borders to separate content.
- Yellow is an accent, not a large background for long text.
- Use the red, blue, green, and purple logo colors as small, purposeful category accents. Do not color every dashboard card differently without meaning.
- Icons should be consistent in stroke weight and style.
- Motion should be short and purposeful; respect `prefers-reduced-motion`.

---

# 27. GLOBAL CSS FOUNDATION

The implementation must have one global design foundation in `src/styles.css` (or the current designated global stylesheet if the application entry point changes). Avoid competing global style files and avoid per-page resets that drift from the system.

## 27.1 Required CSS layers

1. Design tokens and color variables.
2. Reset and base typography.
3. Global accessibility and focus behavior.
4. Application shell and page containers.
5. Shared buttons, links, inputs, cards, badges, tables, and alerts.
6. Responsive breakpoints.
7. Reduced-motion behavior.
8. Dashboard-specific styles scoped to dashboard components.
9. Public landing-page styles scoped to the landing page.
10. Learning Player host styles scoped separately from untrusted package HTML.

## 27.2 Reference global CSS

The following is the baseline design contract. Developers may refine measurements after implementation, but must preserve token names, semantics, accessibility, and responsive behavior.

```css
:root {
  color-scheme: light;
  font-family: "Nunito Sans", "Inter", ui-sans-serif, system-ui,
    -apple-system, "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;

  --cadas-navy: #172f70;
  --cadas-navy-deep: #10245a;
  --cadas-red: #f23b45;
  --cadas-yellow: #ffc928;
  --cadas-blue: #079fea;
  --cadas-green: #54d62f;
  --cadas-purple: #b52bea;

  --color-bg: #f6f8fc;
  --color-surface: #ffffff;
  --color-surface-soft: #eef4ff;
  --color-text: #17233f;
  --color-text-muted: #667085;
  --color-border: #e4e9f2;
  --color-focus: #087fca;
  --color-success: #16834a;
  --color-warning: #a86400;
  --color-danger: #c62828;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 18px;
  --radius-xl: 24px;
  --radius-pill: 999px;

  --shadow-card: 0 8px 28px rgba(23, 47, 112, 0.08);
  --shadow-floating: 0 16px 48px rgba(16, 36, 90, 0.14);

  --container-wide: 1200px;
  --container-reading: 760px;
  --header-height: 76px;
  --space-page-x: clamp(18px, 4vw, 56px);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  min-width: 320px;
  scroll-behavior: smooth;
  background: var(--color-bg);
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  color: var(--color-text);
  background: var(--color-bg);
  font-size: 16px;
  line-height: 1.6;
}

body,
button,
input,
select,
textarea {
  font-family: inherit;
}

img,
svg,
video {
  display: block;
  max-width: 100%;
}

img {
  height: auto;
}

button,
input,
select,
textarea {
  font-size: inherit;
}

button,
[role="button"],
a {
  -webkit-tap-highlight-color: transparent;
}

a {
  color: var(--cadas-blue);
  text-underline-offset: 3px;
}

a:hover {
  color: var(--cadas-navy);
}

:focus-visible {
  outline: 3px solid var(--color-focus);
  outline-offset: 3px;
}

::selection {
  color: var(--cadas-navy-deep);
  background: rgba(255, 201, 40, 0.45);
}

#root {
  min-height: 100vh;
}

.cadas-container {
  width: min(100% - (2 * var(--space-page-x)), var(--container-wide));
  margin-inline: auto;
}

.cadas-card {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.cadas-button {
  display: inline-flex;
  min-height: 46px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 11px 20px;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-weight: 800;
  text-decoration: none;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease,
    background-color 160ms ease;
}

.cadas-button:hover {
  transform: translateY(-1px);
}

.cadas-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
  transform: none;
}

.cadas-button--primary {
  color: #fff;
  background: var(--cadas-navy);
  box-shadow: 0 6px 16px rgba(23, 47, 112, 0.18);
}

.cadas-button--primary:hover {
  color: #fff;
  background: var(--cadas-navy-deep);
}

.cadas-button--accent {
  color: var(--cadas-navy-deep);
  background: var(--cadas-yellow);
}

.cadas-button--secondary {
  color: var(--cadas-navy);
  border-color: var(--color-border);
  background: var(--color-surface);
}

.cadas-input {
  width: 100%;
  min-height: 46px;
  padding: 10px 13px;
  border: 1px solid #cbd5e1;
  border-radius: var(--radius-md);
  color: var(--color-text);
  background: #fff;
}

.cadas-input:focus {
  border-color: var(--color-focus);
  outline: 3px solid rgba(7, 159, 234, 0.14);
}

@media (max-width: 760px) {
  :root {
    --header-height: 64px;
    --space-page-x: 18px;
  }

  body {
    font-size: 15px;
  }

  .cadas-button {
    min-height: 46px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

The reference CSS is a design contract, not permission to replace existing functional styles blindly. Merge it with the existing application styles after checking component dependencies and remove duplicate/conflicting declarations safely.

## 27.3 CSS isolation

- Public website and authenticated application share design tokens, not necessarily the same page layout.
- Dashboard components use scoped classes or CSS modules; do not style generic `header`, `section`, `button`, or `article` globally beyond safe base rules.
- The untrusted HTML inside the Learning Player iframe must not inherit or override the parent application's global CSS.
- The parent application must not depend on CSS selectors inside a learning package.
- A package may define its own internal theme, but must obey the Player bridge and security contract.
- Do not use inline styles as a substitute for the global design system except for genuinely dynamic values.

---

# 28. MAIN APPLICATION LAYOUT

The main application must distinguish the public marketing website from authenticated role-based workspaces while preserving one brand system.

## 28.1 Public site layout

Desktop:
- Top navigation with official logo at left.
- Main navigation links: Beranda, Program, Cara Belajar, Tentang CADAS.
- Right-side actions: Masuk and primary CTA.
- Main content in a centered max-width container.
- Footer with brand lockup, short description, navigation, and contact channels.

Mobile:
- Compact logo.
- Accessible menu button.
- Navigation opens as a keyboard-accessible panel or drawer.
- Primary CTA remains easy to reach.
- No horizontal page overflow.

## 28.2 Authenticated application shell

Desktop:
- Persistent left sidebar with role-appropriate navigation.
- Top bar with page title/breadcrumb, notifications, and profile menu.
- Main content area with consistent max-width and spacing.
- Sidebar can collapse without hiding the current page context.

Mobile:
- Compact top bar.
- Sidebar becomes an accessible drawer or bottom navigation where appropriate.
- Main content uses full available width.
- Tables become responsive cards or horizontally scrollable with clear labels.
- Forms stack vertically.
- Primary actions remain reachable without horizontal scrolling.

## 28.3 Role-specific navigation

Navigation is generated from the authenticated role and server-authorized capabilities. Hiding a navigation item is not authorization; every API endpoint must still enforce permissions.

Student navigation prioritizes Beranda, Jadwal, Tugas, Materi, Progres, and Profil.

Teacher navigation prioritizes Ringkasan, Kelas Saya, Siswa, Tugas, Review Jawaban, Mastery, Jadwal, and Laporan.

Parent navigation prioritizes Ringkasan Anak, Progres, Hasil Belajar, Jadwal, and Komunikasi Guru.

Academic navigation prioritizes Kurikulum, Kompetensi, Metode CADAS, Paket Materi, QA/Approval, Assessment Quality, and Academic Reports.

Administrator navigation prioritizes Dashboard, Pengguna, Siswa, Guru, Orang Tua, Kelas, Program, Jadwal, Paket, Assignment, Audit Log, and Pengaturan.

---

# 29. PUBLIC MAIN PAGE — BERANDA

The public main page must establish the CADAS brand, explain the learning model, and guide visitors to the correct next action. It must feel like the supplied logo: cheerful, colorful, confident, and welcoming, while retaining a professional education-institution presentation.

The initial copy and section order below are an approved implementation starting point and may be refined without changing the official logo or tagline.

## 29.1 Main page goals

1. Make the CADAS name and tagline immediately recognizable.
2. Explain that CADAS combines guided human teaching with structured digital learning.
3. Communicate the differentiator: learning concepts, mastering methods, and becoming more capable and efficient.
4. Explain the hybrid model in simple language.
5. Direct visitors to program information and account login.
6. Avoid claims about guaranteed scores, guaranteed mastery, or unverified outcomes.

## 29.2 Hero section

Visual direction:
- White or very light background.
- Large official logo centered or left-aligned depending on viewport.
- Exact tagline directly below or beside the logo.
- Deep navy headline and supporting text.
- Yellow accent shapes and restrained use of the logo's red/blue/green/purple colors.
- One strong primary CTA and one secondary CTA.
- Soft decorative shapes may echo the logo's rays, but must not compete with the logo.

Suggested copy:

**Eyebrow:** BELAJAR DENGAN CARA YANG LEBIH CERDAS

**Headline:** Pahami konsepnya. Kuasai metodenya. Tumbuh lebih percaya diri.

**Supporting text:** CADAS menggabungkan pendampingan guru, materi belajar interaktif, latihan terarah, dan pemantauan perkembangan agar setiap siswa belajar dengan tujuan yang jelas.

**Primary CTA:** Kenali Program CADAS

**Secondary CTA:** Masuk ke Aplikasi

Official tagline must remain visible in the hero:
**Bukan sekadar belajar. Belajar menjadi lebih cerdas.**

## 29.3 Section order and initial content

1. **Hero / Brand introduction** — official logo, tagline, headline, short explanation, CTAs.
2. **Learning principles** — Pahami konsep, Kuasai metode, Latihan terarah, Pantau perkembangan.
3. **Program** — CADAS Regular and CADAS TKA Intensive. Do not imply that all subjects/programs are already operational if they are not.
4. **Cara belajar** — Online learning through integrated HTML, practice and assessment, teacher-led offline reinforcement, progress review.
5. **Metode CADAS** — explain that official methods are structured and academically governed; do not invent or expose methods that have not been approved.
6. **Pendampingan guru** — explain teacher role and targeted support.
7. **Perkembangan siswa** — explain evidence-based progress and parent visibility without promising automated mastery.
8. **Call to action** — invite visitors to learn about programs or contact CADAS.
9. **Footer** — official brand, tagline, navigation, contact details when confirmed, and legal links when available.

## 29.4 Suggested copy blocks

**Learning principles**
- Pahami konsep: siswa membangun pemahaman, bukan sekadar menghafal jawaban.
- Kuasai metode: siswa mengenal metode yang dirancang dan disetujui tim akademik CADAS.
- Latihan terarah: aktivitas belajar dan latihan mengikuti tujuan kompetensi.
- Pantau perkembangan: guru menggunakan bukti pengerjaan untuk menentukan tindak lanjut.

**Hybrid learning**
- Belajar online: materi, demonstrasi, video, latihan, dan asesmen dalam satu pengalaman HTML.
- Bertemu guru: waktu tatap muka digunakan untuk penguatan, pembahasan kesulitan, dan pendampingan.
- Evaluasi berkelanjutan: hasil latihan menjadi bahan analisis dan tindak lanjut guru.

**Program**
- CADAS Regular: pembelajaran bertahap untuk membangun pemahaman dan penguasaan kompetensi.
- CADAS TKA Intensive: persiapan terarah melalui diagnosis, penguatan prasyarat, latihan, dan simulasi.

## 29.5 Hero and landing page layout rules

Desktop:
- Hero content uses a balanced two-column layout where appropriate: brand/heading/copy on one side and a visual treatment or learning illustration on the other.
- The official logo may occupy a full-width brand lockup above the headline if the supplied wide logo is used.
- Main content width should not exceed the global container.
- Use generous whitespace and avoid dense text.

Tablet:
- Reduce hero gaps and heading scale.
- Keep CTA controls side by side only when both fit comfortably.

Mobile:
- Stack hero content vertically.
- Logo width must be fluid and preserve aspect ratio.
- Headline and CTA must remain visible without awkward clipping.
- CTAs may become full-width.
- Decorative shapes may be hidden if they cause clutter.
- Avoid placing long text directly over a colorful background.

## 29.6 Main page interaction and accessibility

- Navigation links must work and have meaningful destinations.
- CTA to login must open the actual authentication route.
- Program CTA must scroll to or navigate to the program section.
- Contact CTA must use a verified contact destination; do not invent a WhatsApp number, email, or address.
- All images need alt text or empty alt for purely decorative imagery.
- Maintain WCAG AA contrast for text and controls.
- Keyboard navigation, visible focus, semantic headings, and reduced-motion support are mandatory.
- No autoplay audio or video.
- Avoid carousels for essential program information.

---

# 30. LEARNING SYSTEM EXECUTION PLAN & ACCEPTANCE GATES

This section consolidates the application-first work plan approved by the product owner on 5 December 2026. It expands the implementation sequence without replacing academic policy, existing data contracts, or the single-branch/single-database operating policy in Section 25.

## 30.1 Execution principles

- The application is the system of record; HTML packages integrate with the application, not the reverse.
- The academic source of truth remains the approved curriculum, competency mapping, and official CADAS method repository.
- The backend is authoritative for identity, authorization, assignments, package versions, session state, submissions, assessment records, and teacher decisions.
- The Learning Player is an execution surface for approved HTML, not an editor or an authority for scores/mastery.
- Student progress and learning conclusions must be evidence-based and traceable.
- AI is an assessment and analysis assistant. It does not teach students directly, publish content, change official methods, or make the final teacher mastery decision.
- No numerical threshold, mastery promotion rule, placement cutoff, or AI confidence cutoff may be invented. These require academic approval and benchmark evidence.
- Existing migrations and production data must be preserved. Never reset production to make a test pass.

## 30.2 Workstream A — application foundation

Complete and verify:
1. Better Auth and role-aware identity.
2. Student username/student-code login and adult email login.
3. First-login password change and secure account recovery/provisioning.
4. Admin, teacher, student, guardian, and academic operational access.
5. Student/guardian relationships and class membership.
6. Teacher assignment and class scoping.
7. Subject, program, level, academic catalog, and competency references.
8. Assignment lifecycle and schedule handling.
9. Package registry, review, approval, publication, immutable versioning, and SHA-256 integrity.
10. Learning session lifecycle, event persistence, submissions, progress, and audit evidence.
11. Teacher review, correction, follow-up, and explicit mastery decision.
12. Role-specific dashboards and operational visibility.

Acceptance evidence must include positive and negative authorization tests, not only successful navigation.

## 30.3 Workstream B — learning system

### B1. Curriculum and competency graph
- Maintain stable IDs for subject, level, program, semester, chapter, competency, sub-competency, and learning objective.
- Link each package and assessment item to the relevant competency and objective.
- Support prerequisite relationships where the academic mapping defines them.
- Allow CADAS Regular and TKA Intensive to share competency history without conflicting duplicate profiles.
- Version academic mappings so historical evidence remains interpretable.

### B2. Placement and diagnostic assessment
- Use approved diagnostic instruments mapped to competencies and prerequisites.
- Preserve question/version, response, scoring rubric, evidence, timestamp, and assessment provenance.
- Identify demonstrated strengths, gaps, and competencies not yet assessed.
- Produce a teacher-readable diagnostic report.
- Keep placement recommendations distinct from formal teacher-confirmed mastery.
- Do not set arbitrary cut scores; calibrate against an approved answer benchmark and academic review.

### B3. Learning path and session planning
- Derive recommended next activities from approved curriculum sequence, prerequisite mapping, placement evidence, recent submissions, package availability, and teacher decisions.
- Respect the operating model of three online sessions and one teacher-led offline session per week.
- Support individual recommendations without silently changing the student's enrolled grade/program or bypassing required prerequisites.
- Record why a session or package was recommended.
- Pin every assignment/session to an immutable package version.
- Allow authorized teachers to override the recommendation with an auditable reason.

### B4. Package purpose and learning activity
The package registry must distinguish the approved package purposes:
- Core Learning.
- Game Practice.
- HTML Test.
- Mastery Exercise.
- Reinforcement / Bridge.

The package purpose is not itself a mastery result. Game completion, practice score, test score, and teacher-confirmed mastery remain distinct evidence types.

### B5. Learning evidence and progress
- Capture package, version, assignment, session, student, activity/question, attempt, and event identity.
- Store original responses and event evidence append-only.
- Use idempotency keys for submissions and event retries.
- Validate allowed question IDs and response types on the server.
- Treat local browser storage as recovery cache only; backend persistence is authoritative.
- Keep display progress, saved response, submitted response, assessed response, and teacher decision as separate states.
- Ensure a session can be resumed without duplicating events or submissions.

### B6. Assessment intelligence
Implement the eight assessment layers in Section 7.4:
1. Input processing.
2. Step extraction.
3. Deterministic validation.
4. Method identification.
5. Reasoning evaluation.
6. Rubric scoring.
7. Confidence evaluation.
8. Teacher review routing.

Benchmark all model-assisted scoring against human-labeled examples. Preserve model/provider/version, prompt/rubric version, confidence, evidence, and teacher correction for audit. Low-confidence or ambiguous cases must be routed for review rather than forced into a binary result.

### B7. Mastery and method profile
- Maintain the six dimensions in Section 6.1 separately.
- Distinguish practice completion, assessment evidence, developing evidence, and teacher-confirmed mastery.
- Only an authorized teacher action may set `teacher_confirmed`.
- AI and automatic rules may recommend or flag; they may not set teacher-confirmed mastery.
- Record teacher identity, timestamp, evidence references, decision, and follow-up.
- Alternative valid methods must be recognized without falsely recording official CADAS fast-method mastery.

### B8. Retention and follow-up
- Use later assessment evidence to evaluate retention.
- Do not infer retention from login frequency, page views, or elapsed time alone.
- Keep historical mastery decisions and evidence.
- Recommend reinforcement or re-assessment only under academically approved policy.
- Give teachers a clear view of the reason for the recommendation.

## 30.4 Workstream C — HTML Learning Player and package contract

Freeze a versioned contract covering:
- Package manifest and immutable version identity.
- Canonical question IDs and allowed question set.
- Supported response types and validation.
- Event names and payload schemas.
- Authenticated Player-to-backend bridge.
- Session and assignment identity.
- Progress checkpoints and resume.
- Submission idempotency and retry.
- Completion and review state transitions.
- Server-side scoring boundary.
- Error reporting and recovery.
- Asset references and content security policy.

The Player must be tested against synthetic packages before rebuilding H01. The browser is untrusted; all ownership, state, response, and transition validation occurs on the server.

## 30.5 Workstream D — dashboards and reporting

- Student dashboard: assignments, schedule, learning continuation, permitted results, and progress.
- Teacher dashboard: class scope, student evidence, assessment review, intervention needs, and Teacher Intelligence Briefing.
- Parent dashboard: verified child progress, assessment outcomes, and teacher-approved follow-up.
- Academic dashboard: competency trends, package quality, assessment quality, and method governance.
- Administrator dashboard: accounts, classes, schedules, package operations, configuration, and audit logs.

Reports must be derived from persisted evidence and teacher decisions. Do not present inferred mastery as a confirmed academic result.

## 30.6 Workstream E — application-first backtest

Use synthetic test identities and synthetic packages for automated CI and local integration. Do not use real learner or guardian data.

Mandatory test groups:
1. Authentication and first-login password change.
2. Role and ownership isolation.
3. Class, teacher, student, and guardian relationship integrity.
4. Package upload, validation, review, approval, publication, and version pinning.
5. Assignment creation and lifecycle.
6. Session start, resume, completion, and duplicate prevention.
7. Player sandbox and authenticated bridge.
8. Event and answer persistence.
9. Autosave, retry, offline recovery, and idempotency.
10. Deterministic scoring and partial-credit rules.
11. AI assessment benchmark and low-confidence routing.
12. Teacher correction and explicit mastery decision.
13. Learning profile and report correctness.
14. Audit trail and data retention.
15. Desktop/mobile browser E2E.
16. Error paths: malformed payload, unknown question, wrong package version, wrong session, replay, unauthorized access, and network interruption.

Each result must be recorded as PASS, FAIL, BLOCKED, or NOT_TESTED with reproducible evidence. A green build or CI workflow alone is not application acceptance.

## 30.7 Workstream F — H01 pilot and content-production gate

Follow Section 24:
1. Complete application foundation and synthetic E2E.
2. Freeze the Player/API contract.
3. Use existing H01 as academic/content source only.
4. Rebuild H01 to the frozen manifest and Player contract.
5. Run item-level academic validation and HTML-to-backend integration backtest.
6. Verify teacher review, mastery evidence, and reporting.
7. Scale production only after H01 passes.

Preserve correct source content. Resolve any conflicting source values by checking canonical data and approved references; never guess a correction.

## 30.8 Acceptance gates

**Gate A — Application Foundation Accepted**
- Auth, role, class/guardian isolation, package lifecycle, assignment, session, evidence, progress, teacher review, and explicit mastery workflow pass synthetic E2E.
- Security and audit requirements pass.
- No unresolved critical/high severity defects.

**Gate B — Player Contract Frozen**
- Manifest, question/response schema, event bridge, submission, progress/resume, completion, version pinning, security, and error/retry behavior are documented and tested.
- Contract version is recorded and changes are controlled.

**Gate C — H01 Pilot Accepted**
- Academic source and item-level answer validation pass.
- HTML passes technical and security validation.
- Player-to-backend events, submissions, progress, assessment, teacher review, and reporting pass E2E.
- No critical/high severity defects.

**Gate D — Content Production Scale-up**
- Production team uses the approved manifest, canonical source, QA validator, review/approval process, and versioned package release.
- Every new package passes the same required validation before publication.

**Gate E — Full Learning Intelligence**
- Placement recommendations, learning-path logic, assessment benchmark, retention policy, and teacher briefing are validated against approved academic evidence.
- AI policy remains advisory and teacher-accountable.

## 30.9 Delivery order and change control

The delivery order is:
1. Audit current implementation against Sections 1–25.
2. Close application-foundation gaps.
3. Complete learning-system evidence and teacher decision workflows.
4. Complete dashboard and operational gaps.
5. Backtest the application vertical slice.
6. Freeze the Player contract.
7. Rebuild and backtest H01.
8. Open scaled content production.

The owner-approved single GitHub `main` branch and single Neon `main` branch policy in Section 25 remains binding. Changes are committed directly to `main` only after local/CI validation and review. No additional persistent database or repository branch may be introduced.

---

# 31. BRAND AND APPLICATION ACCEPTANCE CHECKLIST

Before calling the visual foundation complete:
- [ ] Official logo asset is committed at `public/brand/cadas-cara-cerdas-logo.png`.
- [ ] Official tagline is reproduced exactly.
- [ ] CSS design tokens are centralized.
- [ ] Global CSS has one source of truth.
- [ ] Public landing page follows the approved brand direction.
- [ ] Authenticated shell is consistent with the same design tokens.
- [ ] Role-specific navigation is correct.
- [ ] Mobile layout works from 320 px viewport width upward.
- [ ] Keyboard navigation and visible focus work.
- [ ] Text/control contrast meets WCAG AA.
- [ ] Reduced-motion preference is respected.
- [ ] Learning Player iframe CSS is isolated from the parent application.
- [ ] No unverified contact details, unsupported claims, or fabricated program availability appear on the landing page.

Before calling the application ready, all acceptance gates in Sections 24, 25, and 30 must pass with recorded evidence. This brand section does not weaken or replace any application, learning, security, data, or operational acceptance requirement.

---

# 32. EXECUTION SPECIFICATION — LEARNING SYSTEM AND MATERIAL GENERATOR

This section turns Sections 22–30 into an implementation specification. It is additive: it does not silently replace existing academic policy, production workflow, schema, or the operating restrictions in Section 25.

## 32.1 Source-of-truth hierarchy

The implementation must preserve these authority boundaries:

1. Approved curriculum, competency mapping, and official CADAS method repository are the academic authority.
2. The approved package specification defines what a package is intended to teach and assess.
3. Canonical Lesson Data is the content source for all generated artifacts.
4. The package manifest identifies the immutable release and its dependencies.
5. The application backend is authoritative for identity, authorization, assignments, sessions, accepted evidence, assessment records, and teacher decisions.
6. The Learning Player is an untrusted execution surface and must not be authoritative for scores, mastery, identity, or publication.
7. AI analysis is advisory and traceable; formal mastery remains teacher-owned.

Where existing documents disagree, follow the precedence and conflict-resolution rules in the Content Production & Release Workflow, Section 12. Do not resolve an academic conflict by guessing.

## 32.2 Existing database entities to reuse

The initial implementation must first reuse and audit the existing `cadas` schema. Do not create duplicate registries before proving a schema gap.

| Domain | Existing entities | Intended responsibility |
|---|---|---|
| Identity | `app_users`, `student_profiles`, `teacher_profiles`, `guardian_profiles`, `guardian_students` | Identity and role-linked profiles |
| Academic catalog | `subjects`, `programs`, `academic_levels`, `academic_terms`, `competencies` | Academic reference data |
| Class operations | `classes`, `class_members`, `class_teachers`, `class_schedules` | Enrollment, teacher scope, schedule |
| Content registry | `learning_packages`, `package_versions`, `package_competencies` | Package identity, version, type, manifest, approval/publication state |
| Assignment | `assignments`, `assignment_targets` | Package version assigned to class/student |
| Learning runtime | `learning_sessions`, `learning_events` | Session and event evidence |
| Responses | `answer_submissions`, `assessment_results` | Original response and assessment provenance |
| Teacher authority | `teacher_reviews`, `mastery_decisions` | Review and explicit mastery decisions |
| Progress | `student_progress` | Current competency evidence summary |
| Audit | `audit_logs`, `schema_migrations` | Operational audit and migration ledger |

Before adding tables, inspect migrations 0001–0007 and all later migrations on the current main branch, then compare them with production's migration ledger read-only. A missing capability must be described with the exact schema/API gap and proposed additive migration. Never infer production schema solely from repository files.

## 32.3 Existing API boundary to audit and complete

The repository already contains handler areas for authentication, account, classes, catalog, competencies, guardians, learning, packages, progress, staff, students, and teacher review/mastery. The implementation audit must map each handler to the following required operations before adding new endpoints:

- Package: create/upload, validate, submit for review, approve, publish, retire, retrieve immutable version.
- Assignment: create, target students/class, schedule, list by authorized role.
- Session: start or resume, validate assignment ownership and package version, update safe resume state.
- Events: validate event type, session ownership, package version, payload size/schema, event identity, idempotency.
- Submission: validate question ID and response type against the pinned package, enforce attempt/idempotency policy, persist original response.
- Assessment: store deterministic/rubric/AI/teacher results as separate provenance-bearing records.
- Teacher review: authorize assigned teacher, record decision and correction, preserve history.
- Mastery: require authorized teacher action and append an auditable decision; AI must never write teacher-confirmed mastery.
- Progress: derive summaries from evidence and teacher decisions; never accept a client-supplied mastery status as truth.
- Reports: enforce student, guardian, teacher, academic, and administrator scope independently.

No handler is accepted merely because its file exists. Acceptance requires route-level positive and negative tests, DB constraints, and end-to-end evidence.

## 32.4 Learning Player contract — v1 required behavior

The v1 contract is defined by behavior and schema, not by an assumed JavaScript function name.

A package must declare:
- stable package code and immutable version;
- package type from the existing database vocabulary;
- subject, level, and linked competency IDs;
- content entry point and asset references;
- question/activity IDs and response types;
- assessment configuration and rubric references where applicable;
- required contract/SDK version;
- integrity checksum and publication state.

At runtime the host must:
1. authenticate the current user;
2. authorize the assignment and package version server-side;
3. create or resume the matching session;
4. provide only a scoped, short-lived runtime context to the sandbox;
5. validate every message from the sandbox;
6. persist events and responses through authenticated backend routes;
7. restore saved state without duplicating accepted evidence;
8. show authoritative submission/assessment status returned by the backend.

The sandbox must not receive database credentials, API provider keys, unrestricted application tokens, or direct DB access. Do not expose parent application internals through an unrestricted window bridge. Use an origin/source-checked message protocol and a narrowly scoped capability allowlist.

## 32.5 Canonical Lesson Data v1

Every production package must have one canonical source dataset, separate from generated HTML and media. At minimum it contains:

- package identity and academic mapping;
- learning objectives and prerequisite references;
- approved concept explanation and official method reference/version;
- worked examples with explicit ordered steps;
- question bank with stable item IDs;
- question type, prompt, options, correct answer or accepted answer rules;
- solution/explanation and scoring rubric;
- difficulty metadata only where academically defined;
- expected response schema;
- deterministic validation rules where possible;
- human-labeled benchmark cases;
- media/visual references and source attribution;
- change history and academic approval state.

Canonical data must be machine-validated before generation. All numeric values, units, options, answer keys, worked solutions, and media callouts must be cross-checked against the same source. Generated artifacts must carry the canonical source version/hash.

## 32.6 Material Generator outputs and dependency rules

The generator supports the package types already defined by the database:

- `core_learning`
- `game_practice`
- `teacher_test`
- `mastery`
- `reinforcement_bridge`

A package type is selected because of academic intent, not because a generator template happens to exist. Mastery and Reinforcement/Bridge are not mandatory for every chapter.

For each approved package specification, the generator may produce:
- student-facing HTML package;
- teacher-facing test/review material where required;
- question/answer/rubric data;
- narration script, storyboard, subtitle, and media metadata where requested;
- manifest and checksums;
- automated test fixtures and validation report.

All artifacts must reference the same package ID, canonical source version, competency IDs, and relevant question IDs. HTML must not embed secret values or own scoring authority.

## 32.7 Generator pipeline and failure behavior

Required pipeline:

1. Preflight: verify academic source, approval, mapping, method references, and package type.
2. Normalize: validate IDs, schema, units, Unicode, answer formats, and asset references.
3. Canonical build: assemble one normalized canonical dataset.
4. Academic checks: independently verify concept, method, example, question, answer, explanation, and rubric consistency.
5. Generate: render the selected HTML template and requested media artifacts.
6. Integrate: validate manifest, SDK contract, event map, response schema, and sandbox restrictions.
7. Test: run item-level answer tests, HTML/runtime tests, accessibility checks, and student-data round-trip tests.
8. Package: create immutable release candidate with source hash, output hashes, test report, and approval status.
9. Review: route academic and technical evidence to authorized reviewers.
10. Publish: only after required approvals and backend publication transition.

Any critical academic mismatch, missing answer key, duplicate ID, unsupported response type, invalid event, contract mismatch, unsafe HTML, or failed persistence test blocks release. The pipeline must report the exact item/file/rule and must not silently repair source content.

## 32.8 Assessment and mastery state separation

Keep these states distinct in storage and UI:

- activity opened;
- activity started;
- response locally drafted;
- response persisted;
- response submitted;
- deterministic/rubric/AI assessment completed;
- assessment uncertain or queued for review;
- teacher review completed;
- teacher mastery decision recorded.

A correct answer, a completed game, a high practice score, or an AI recommendation is not by itself a formal mastery decision. Teacher-confirmed mastery must reference the teacher, competency, decision, timestamp, and supporting evidence. Corrections append new audit evidence; they do not erase original submissions or assessment history.

## 32.9 Learning path recommendation policy

The learning path engine may recommend the next activity using:
- approved curriculum sequence;
- explicitly mapped prerequisites;
- placement/diagnostic evidence;
- recent submitted responses and assessment records;
- teacher review and mastery decisions;
- available approved package versions;
- class schedule and three-online/one-offline delivery model.

Every recommendation must include a reason code and evidence references. Recommendations must not silently change enrollment, skip an academically required prerequisite, publish a package, or create formal mastery. Teachers may override a recommendation with an auditable reason.

Do not implement fixed numerical cutoffs until academic approval and benchmark evidence exist.

## 32.10 Learning profile and reporting model

Maintain the six dimensions separately: Concept Mastery, Standard Method Mastery, Fast Method Mastery, Independent Problem Solving, Exam Fluency, and Retention.

Each displayed conclusion must expose:
- competency and dimension;
- current state;
- supporting evidence references;
- assessment/rubric version;
- last evidence date;
- teacher decision where applicable;
- uncertainty or insufficient-evidence notice.

Retention requires later evidence after an academically approved interval. Activity counts, page views, and time spent are engagement indicators, not retention evidence.

## 32.11 Required end-to-end vertical slice

The first accepted vertical slice must prove one synthetic student, one synthetic class/assignment, one immutable package version, one Learning Player session, one saved checkpoint, one valid and one invalid response, a retry/idempotency case, deterministic assessment, one uncertain case routed to teacher, one teacher correction or confirmation, one explicit mastery decision, and consistent student/teacher reporting.

The test must include refresh, browser restart, offline/reconnect, duplicate event, duplicate submission, stale package version, unauthorized student, unauthorized teacher, malformed payload, and missing question ID. Use synthetic identities and fixtures; do not mutate production learner data.

## 32.12 Implementation priority and stop/go gates

**Priority 0 — Audit current implementation**
- Read all migrations, handler files, API router, auth/authorization helpers, CI scripts, and tests.
- Build an evidence matrix: requirement, existing implementation, exact file/route/table, test evidence, gap, severity.
- Do not change code until the matrix distinguishes a real gap from an existing implementation.

**Priority 1 — Close contract and data-integrity gaps**
- Confirm package manifest and package-type enum compatibility.
- Confirm question/response/event schemas and server validation.
- Confirm session resume, event idempotency, submission idempotency, and package-version pinning.
- Confirm teacher review and mastery authority.
- Add only the minimum additive migration needed for proven gaps.

**Priority 2 — Complete the vertical slice**
- Wire the existing Player/runtime to the existing authenticated APIs.
- Add synthetic fixtures and route-level tests.
- Prove persistence and teacher decision end-to-end.

**Priority 3 — Material Generator**
- Implement canonical schema validator and package planner.
- Implement reusable templates per package type.
- Generate manifest, answer fixtures, and release report.
- Integrate automated academic and technical backtests.

**Priority 4 — H01 pilot**
- Reconcile the documented H01 source conflict before regeneration.
- Preserve approved academic content; do not guess which conflicting source is correct.
- Generate a candidate using the frozen contract.
- Run all academic, runtime, media, and teacher workflow tests.

**Priority 5 — Scale readiness**
- Freeze the templates, fixtures, prompt library, and release SOP only after H01 acceptance.
- Do not call content production scale-ready while any critical gate is blocked.

## 32.13 Definition of done

A work item is done only when:
- implementation is committed to the sole `main` branch;
- typecheck/build/tests pass;
- relevant route and authorization tests pass;
- migration safety and production impact are documented;
- CI result is green;
- no critical/high severity defect remains in the affected scope;
- acceptance evidence is linked from the execution log.

A document update, code presence, successful build, or visual demo alone is not proof of end-to-end acceptance.

---

# 33. MARATHON EXECUTION LOG

This log records verified work only. Update status after each implementation and test cycle. Never convert planned work into a completed claim.

| Work item | Status | Evidence / next action |
|---|---|---|
| Read application blueprint and production workflow | COMPLETED | Current main branch documents reviewed |
| Confirm existing schema and migration baseline | PARTIAL | Migrations 0001 and 0007 inspected; inspect 0002–0006 and production ledger read-only |
| Audit all learning API handlers and authorization | NOT_TESTED | Build requirement-to-route matrix |
| Audit Learning Player and sandbox implementation | NOT_TESTED | Inspect frontend runtime and bridge |
| Freeze package/response/event contract | DESIGNED | Validate against actual API and database before declaring frozen |
| Implement canonical lesson schema validator | NOT_TESTED | Inspect existing scripts and production guide before adding |
| Implement Material Generator pipeline | NOT_TESTED | Build only after contract compatibility is proven |
| Complete synthetic end-to-end learning slice | NOT_TESTED | Add missing tests after evidence audit |
| Reconcile and rebuild H01 pilot | BLOCKED | Resolve source conflicts documented in production workflow |
| Content scale readiness | BLOCKED | Requires H01 acceptance and reusable production SOP |

## 33.1 Execution guardrails

- Work only in `saintmi/cadas-cara-cerdas`.
- Use the existing `main` branch only.
- Use the existing Neon `main` branch and `neondb` only.
- Do not reset, truncate, reseed, or perform destructive production writes.
- Do not create a persistent alternate database or repository branch.
- Do not alter academic source values to make tests pass.
- Do not claim a test passed unless its output is captured.
- Prefer a small number of evidence-driven changes over repeated speculative rewrites.
- Keep temporary investigation output outside the repository; commit only maintainable product artifacts, tests, and necessary documentation.

## 33.2 Verified implementation audit — 5 December 2026

Audit scope: current `main` source files and migration files inspected through GitHub. This is a repository-source audit, not a claim that production database state was queried or mutated.

### Confirmed existing implementation

- Migrations 0001–0007 define the current repository baseline for identity, Better Auth, roles/onboarding, one session per assignment/student, identity/review uniqueness, and teacher-owned mastery decision history.
- Learning API handlers exist for session start/resume, session retrieval, event persistence, answer submission, teacher review, and teacher mastery decision.
- The schema has package version, assignment, session, event, submission, assessment result, teacher review, progress, mastery decision, and audit entities.
- CI includes schema migration smoke testing, learning-flow evidence/teacher-mastery smoke testing, auth-flow testing, unit tests, and production build.
- H01 release manifest remains explicitly DRAFT/BLOCKED with unresolved academic/media/application integration issues. Do not use it as an accepted runtime package.

### Confirmed gaps requiring closure

1. **Package publication approval bypass (critical governance gap):** the previous publish handler accepted `draft`, `review`, and `approved` states. The dashboard also published immediately after upload/create. This did not enforce the documented review/approval separation.
2. **Submission question binding (data-integrity gap):** the submission handler validated the shape and size of `questionId` and response, but the inspected code did not verify that the question ID and response type belong to the immutable package manifest.
3. **Event contract validation (data-integrity gap):** the event handler used a fixed event-name allowlist and payload size limit, but the inspected code did not validate each event's payload schema against the package/activity contract.
4. **Player bridge acceptance (not yet proven):** frontend contains a sandboxed iframe and event calls, but the complete origin/source-checked message bridge and package SDK contract have not yet been demonstrated by end-to-end tests.
5. **Learning intelligence completeness (not yet proven):** the existing progress and teacher decision flow is a useful foundation, but six separate learning dimensions, placement-based path planning, calibrated AI confidence, and delayed retention evidence are not yet demonstrated by the inspected vertical-slice tests.

### First implementation change — explicit package approval

Changes committed to the sole `main` branch:
- Added `POST /api/packages/review` with draft → review submission and super-admin review → approved transition.
- Publication now accepts only `approved` package versions.
- Dashboard now submits uploaded packages for review and exposes owner approval before publication.
- API route registry and route-count test updated.

Commits:
- `55ecf0c` — add explicit package review endpoint.
- `bd8494c` — require approved status before publication.
- `bb32c30` — register package review route.
- `30025bb` — update route mapping test.
- `0827ff` — change dashboard upload to submit for approval and add owner approval action.

**Verification status at log update:** GitHub CI run #223 is in progress. Vercel Preview check is pending. Do not treat the change as accepted until typecheck, migrations, learning smoke, auth smoke, unit tests, build, and deployment checks finish successfully.

### Next implementation priorities

1. Add route tests for package review role authorization and legal/illegal state transitions.
2. Validate package manifest structure before package creation/publication.
3. Validate submitted question IDs and response types against the pinned package version.
4. Validate event payloads by event type and package contract.
5. Complete and test the iframe message bridge; reject messages from any unexpected origin/source.
6. Add vertical-slice fixtures for refresh/resume, duplicate event/submission, invalid question, malformed response, stale package, unauthorized student/teacher, teacher correction, and mastery audit.
7. Build the canonical lesson schema validator and generator only after the runtime contract is demonstrated.

## 33.3 Implementation cycle — 5 December 2026

### Implemented in main

- Added `src/lib/learning-contract.ts` as the shared v1 package/question/response/event validation contract.
- Student submissions are now checked against the question IDs in the immutable session package manifest.
- Response structures are checked against the declared response type before persistence.
- Learning event payloads are checked by event type; question-linked events must reference a question in the pinned manifest.
- Package review submission now validates the canonical manifest and checks its version/package type against the database package version.
- Added a CLI HTML generator: `npm run material:generate -- <canonical.json> <output.html>`.
- Added `docs/produksi/CANONICAL_LESSON_DATA.template.json` as a synthetic starter fixture.
- Package upload UI reads the embedded `application/cadas+json` manifest and rejects package metadata mismatches before upload.

### Verification

- CI run #240 completed all listed steps successfully: TypeScript typecheck, clean PostgreSQL migration/schema smoke, end-to-end learning evidence/teacher mastery smoke, real Better Auth student/adult login smoke, dependency audits, unit tests, and production build.
- Vercel deployment check for current main commit `798bcde8665a394d09002825360d85bdc2fe7222` reports success.
- CI run #241 for the latest documentation-only commit was queued/in progress at the time this note was written.
- CI #240 was triggered before the last documentation-only template commit; generator and application code were included in the tested commit.

### Still not accepted / blocked

- The generator currently renders a basic generic HTML learning player template; it is not yet a polished, academically specialized template for every package type.
- Deterministic scoring and answer-key evaluation are not implemented. Correct-answer keys must remain private and must not be embedded in student HTML. Existing teacher review and teacher mastery workflows remain the authoritative review path.
- Placement/diagnostic-based adaptive sequencing and six-dimension learning profile (concept, standard method, fast method, independent problem solving, exam fluency, retention) are not yet implemented as a fully evidenced engine.
- Retention requires delayed follow-up evidence and an approved interval; no interval has been invented.
- The runtime bridge persists responses/events, but the complete student-to-teacher vertical slice still needs browser-level test evidence including offline/reconnect, browser restart, malformed message, stale package, and authorization cases.
- H01 remains blocked by source and media conflicts recorded in its release manifest. The synthetic template is not H01 content and does not resolve those blockers.

### Current go/no-go

The canonical schema and first generator path exist and backend package/response/event integrity checks are implemented. This is sufficient for a controlled synthetic package test and generator iteration, but **not yet approval for mass academic content production**. Mass production remains blocked until the full vertical slice, teacher reporting, adaptive learning policy, and H01 source decisions are accepted.


## 33.4 Implementation cycle — 6 December 2026

### Implemented on the sole main branch

- Learning Player now accepts messages only from its exact, HTTPS Vercel Blob content origin and the expected iframe window. Same-origin app URLs and opaque origins are rejected. The iframe sandbox permits the validated external content origin while retaining script/form/navigation restrictions.
- Player messages are serialized. Answer submissions and learning events use UUID idempotency keys; duplicate answer retries remain safe after session submission.
- A local outbox persists unsent events, submissions, and draft checkpoints in the browser. It retries when connectivity returns and preserves the latest checkpoint snapshot.
- Added server-authoritative draft checkpoint persistence through `POST /api/learning/checkpoint`. The Player restores submitted answers and incomplete drafts after refresh. A submitted session reopens read-only; duplicate completion/checkpoint retries are safe.
- The generated HTML Player now supports resume initialization, autosave of incomplete answers, single/multiple choice, numeric, boolean, short/long text, matching, and ordering responses. It blocks copy/cut/paste/context-menu actions in the generated learning page.
- The generator supports optional YouTube privacy-enhanced embeds using a validated 11-character video ID.
- Canonical manifest validation now rejects private answer-key fields. Package upload extracts and validates exactly one embedded canonical manifest server-side; package identity, type, version, competency mapping, and trusted Blob content URL are checked before package persistence.
- Teacher review, session status, progress update, and audit insertion now run in one database transaction.
- Added guardian-scoped assignment and schedule views. Parents can see their linked children's assigned learning, session status, answer count, progress, and class schedule.
- Added class schedule management with role-scoped visibility and admin-only creation.
- Added a read-only Academic Dashboard and an additive migration `0008_academic_dashboard_role.sql`. Academic account provisioning is feature-gated and remains hidden until the migration is applied. The academic role cannot create or publish packages, assign classes, or make teacher mastery decisions.

### Verification evidence

- GitHub Actions run #389 passed on commit `30644bfae2e0bd25f05cc35c7af9d724dfb7487c`.
- CI completed TypeScript typecheck, clean PostgreSQL migration/schema smoke, learning-flow smoke, Better Auth student/adult login smoke, dependency security audits, unit tests, generated HTML player smoke, and production build.
- Clean database smoke verified 30 CADAS tables, 5 Better Auth tables, and migrations 0001 plus 0003–0008.
- Learning-flow smoke verified class scoping, package competency linkage, session uniqueness, event/answer idempotency, draft checkpoint persistence, teacher review/mastery, guardian assignment/schedule scope, academic dashboard aggregation, and schedule persistence.
- Generated HTML smoke verified manifest, video embed, resume initialization, draft checkpoint, all supported response modes, completion handling, and copy/paste restrictions.
- Production Neon was inspected read-only. It has only the existing `main` branch; its ledger currently contains 0001 and 0003–0007. No production database writes or migrations were performed. The production database currently has no app-user or package-version rows, so there are no existing package URLs to invalidate during this audit.

### Still not accepted / requires a separate evidence gate

1. **Production schema migration:** migration 0008 is committed and CI-tested but has not been applied to Neon Production. The Academic Dashboard account option therefore remains intentionally disabled in production.
2. **Browser-level end-to-end acceptance:** CI verifies API/data contracts and generated HTML, but a real authenticated browser run through production login → assignment → Player → autosave/offline recovery → teacher review → parent report has not yet been completed. Do not use the production database for synthetic test users.
3. **Private answer-key lifecycle and deterministic scoring:** student HTML/manifests now reject answer-key fields, but a private answer-key/rubric upload and evaluation service still need to be implemented. Teacher review remains authoritative; no scoring thresholds have been invented.
4. **Placement and adaptive learning:** placement/diagnostic instruments, approved sequencing policy, and adaptive session planning are not yet implemented as an evidenced engine.
5. **Learning intelligence:** the six dimensions (concept, standard method, fast method, independent problem solving, exam fluency, retention), calibrated AI assessment, teacher intelligence briefing, and parent-facing narrative intervention report are not yet complete.
6. **Retention policy:** delayed follow-up evidence is not implemented because the academic owner has not supplied an approved retention interval.
7. **H01 production package:** the existing H01 preview HTML is a preview, not a canonical upload package. It does not contain the required `cadas-manifest` block. The material-production handoff must produce the canonical manifest and final media package; teacher review remains a production-team responsibility, not a blocker for application foundation work.

### Current go/no-go

The application foundation, Player persistence path, schedule flow, guardian view, and generator have materially improved and pass CI. **CADAS is not yet declared fully operational or ready for mass academic production.** Production migration, authenticated browser acceptance, private answer-key/scoring, placement/adaptive planning, AI/retention policy, and H01 package acceptance remain explicit gates.


## 33.5 Final hardening and production activation — 6 December 2026

### Additional integrity and security controls

- PostgreSQL connection strings using legacy `sslmode=prefer`, `require`, or `verify-ca` are normalized to explicit `verify-full`. The health endpoint now uses the same shared connection pool as application APIs.
- Package creation no longer trusts a client-supplied manifest. The server downloads the uploaded public Blob, verifies its SHA-256 against the upload receipt, extracts the canonical manifest from the actual HTML, and validates it again before inserting the package version.
- Manifest competency values may use curriculum competency codes. Package creation resolves those codes against the selected subject and academic level, verifies the selected competency IDs, and stores normalized database IDs.
- The HTML parser rejects missing/duplicate/malformed manifest blocks, private answer-key fields inside the manifest, and common answer-key assignments in other inline scripts.
- Package uploads use immutable unique Blob paths, allowing safe retries without overwriting an already published HTML asset.
- The initial Super Admin bootstrap script now sets `must_change_password=true`; the first owner must change the temporary password after sign-in.

### Latest verification

- GitHub Actions run #415 passed on commit `c0d9f7809e0066129e41f749664835892a6101f5`.
- All CI stages passed: typecheck, clean database migration smoke, learning-flow smoke, Better Auth student/adult authentication smoke, dependency audits, unit tests, generated HTML backtest, and production build.
- The generated HTML backtest includes video, draft autosave, resume hydration, matching/ordering, submission, completion, and copy/paste restrictions.
- The learning-flow smoke includes competency-code resolution and draft checkpoint persistence.

### Production activation status

- Production Neon currently has zero application users, zero package versions, zero assignments, and zero learning sessions. No existing learner data or package content is at risk from the code changes.
- Production schema ledger is still at migrations 0001 and 0003–0007. Migration 0008 remains unapplied; the Academic role is deliberately hidden and server-side provisioning is blocked until that migration is applied.
- Vercel Production has the core database, Blob, Better Auth, provisioning, and domain variables. No `CADAS_BOOTSTRAP_ADMIN_EMAIL`, `CADAS_BOOTSTRAP_ADMIN_PASSWORD`, or `CADAS_BOOTSTRAP_ADMIN_NAME` values are configured. The initial Super Admin account has therefore not been created.
- No Gemini/AI assessment provider key is configured in the CADAS LES production environment. AI assessment and teacher-facing AI analysis are not being represented as working features.
- A successful CI run is not browser acceptance. Authenticated browser E2E still requires the first Super Admin and a safe test dataset; synthetic accounts must not be written into Production without authorization.

**Production activation is pending owner approval:** apply migration 0008 if the Academic role is to be enabled, then bootstrap the first Super Admin with the owner's chosen email and a temporary password. Until those steps and browser acceptance are complete, do not declare CADAS LES operationally launched.

---

# 34. OWNER DECISION — SINGLE SOURCE OF TRUTH & HTML PRODUCTION RELEASE GATE

**Decision date:** 6 December 2026  
**Decision status:** APPROVED — BINDING  
**Authority:** CADAS project owner  
**This section supersedes any earlier or later informal discussion that suggests starting final HTML material production before the application gates below are complete.**

## 34.1 Single authoritative application guide

This file, `docs/aplikasi/PANDUAN_UTAMA_APLIKASI_CADAS.md`, is the **single authoritative guide for CADAS application development, progress, technical priorities, and release gates**.

The separate Library document `/CADAS/CADAS-APPLICATION-HTML-LEARNING-PLATFORM-BLUEPRINT-v1.1.md` is a duplicate working document and must not be used as a competing specification. Its relevant owner decisions are consolidated into this guide. The separate Library copy is to be deleted after the consolidated GitHub document is committed and verified.

No parallel application blueprint, progress tracker, or alternative roadmap may issue conflicting development instructions. Supporting technical specifications, test reports, migration notes, and academic content documents may exist, but this guide controls their application-development ordering and release decisions.

## 34.2 Final HTML material production is on hold

The owner has determined that existing HTML material is not accepted as production-final. Existing HTML/preview/generator outputs must be treated as development fixtures or unaccepted candidates unless separately accepted through the final package acceptance process.

**Mass production and release of final student-facing HTML materials are prohibited until all application gates P0–P4 below are verified as passed.**

This does not prohibit use of synthetic/test HTML fixtures for application development, Player integration, contract testing, AI assessment benchmarks, or end-to-end tests. Such fixtures must be clearly labeled as synthetic/test assets and must not be presented as approved academic production content.

## 34.3 Mandatory work sequence and release gates

| Gate | Scope | Minimum evidence required to close |
|---|---|---|
| P0 — Application stabilization and security | Resolve production build/type errors; remove one-time bootstrap endpoint and temporary provisioning secrets after Super Admin setup; audit authentication, role/permission, endpoint security, migrations and deployment configuration. | Clean typecheck/build; CI green; bootstrap endpoint absent/disabled; temporary secrets removed; Super Admin login and role authorization regression pass; production deployment verified. |
| P1 — Complete student Learning System | Assignment lifecycle; package/version binding; HTML Learning Player; validated sandbox and bridge; YouTube embed/fallback; response contracts; autosave/resume; offline/reconnect and browser restart; retry/idempotency; server-authoritative answer/progress persistence; student/teacher/guardian views and permissions. | Authenticated browser E2E with safe non-production test data; database evidence for saved drafts, submitted answers, events and session states; refresh/restart/offline recovery; authorization and package-version isolation tests. |
| P2 — Complete Assessment Engine | Private answer-key/rubric lifecycle; deterministic scoring where possible; input processing; step extraction; validation; method identification; reasoning evaluation; rubric scoring; confidence/uncertainty handling; teacher review routing; immutable assessment evidence and audit trail. | Benchmark corpus and executable tests covering correct/incorrect answers, correct final answer with invalid steps, partial credit, alternative valid methods, malformed/ambiguous input and low-confidence cases; no answer-key leakage to student HTML; teacher correction traceability. |
| P3 — Complete Student Learning Intelligence and AI Analysis | Six distinct dimensions: Concept Mastery, Standard Method Mastery, Fast Method Mastery, Independent Problem Solving, Exam Fluency, and Retention; accuracy, speed, error patterns/misconceptions, longitudinal profile, evidence-based intervention recommendations, Teacher Intelligence Briefing and Parent Learning Report. | Versioned calculation/assessment policies; evidence-backed profile histories; calibrated confidence benchmarks; delayed retention evidence using an approved academic interval; teacher and parent reports demonstrably grounded in student evidence; no unsupported conclusions. |
| P4 — Full end-to-end acceptance | One complete student-to-teacher/parent operational learning journey using authenticated browser, actual app services, database and AI assessment service, with synthetic or explicitly approved pilot data. | Repeatable E2E evidence from login → assignment → HTML learning → answer/checkpoint → submit → assessment → AI analysis → teacher review/intervention → parent report; regression, security, recovery and deployment checks pass. |

No gate may be marked PASS based solely on code presence, a green deployment state, unit/synthetic tests that do not cover the stated behavior, or an earlier report. Use evidence status language consistently: VERIFIED, IMPLEMENTED, TESTED_PASS, PARTIAL, NOT_IMPLEMENTED, NOT_RUN, BLOCKED, DATA_BLOCKED, or UNKNOWN.

## 34.4 P5 — Final HTML production and acceptance

P5 may begin only after P0, P1, P2, P3 and P4 have all been individually verified as passed.

Before mass HTML production:
1. Freeze the canonical HTML manifest, package identity/version contract, response/event contract, Learning SDK/bridge, publication lifecycle and security policy.
2. Freeze the canonical content and academic method references that the material-production team is authorized to use.
3. Verify that all required question types and answer evidence can be consumed by the Assessment Engine and Learning Intelligence.
4. Establish deterministic validators, AI benchmark hooks, static checks and browser-level runtime tests.
5. Ensure every generated package is versioned, traceable to competencies and assessment configuration, and can be uploaded, reviewed, approved and published without bypass.
6. Keep academic content review and approval within the material-production/academic workflow. Teacher review of live student submissions remains a distinct application workflow and must not be treated as a blocker to unrelated application-foundation work.

Every final HTML package must pass:
- canonical manifest and metadata validation;
- content/question/answer-contract integrity and package-version consistency;
- private answer-key and secret leakage checks;
- responsive visual and accessibility checks;
- video embed and unavailable-video fallback tests;
- all applicable interactive question/response modes;
- save/resume/retry/session completion integration;
- sandbox, origin, CSP and bridge security checks;
- backend assessment and learning-evidence integration;
- regression and package-specific backtests.

Until P5 acceptance is completed, a package remains a draft/candidate and is not production approved.

## 34.5 Non-negotiable product and AI boundaries

- CADAS is human-led learning. Teachers and the academic team own learning design and academic decisions.
- AI is used for assessment, evidence analysis, learning diagnosis and reporting. AI is not the student's direct teacher and must not replace teacher-led instruction.
- AI conclusions must be traceable to submitted work, events, validated assessment results, policy/model versions and confidence.
- A correct final answer does not automatically prove correct reasoning or mastery.
- An incorrect final answer does not automatically invalidate all intermediate reasoning; partial credit must be supported where the rubric allows it.
- Alternative academically valid methods must be accepted as valid. They do not automatically prove mastery of the official CADAS method.
- Low-confidence or unverifiable work must be marked for teacher verification, not silently graded wrong or treated as certain.
- AI cannot autonomously alter official curriculum, CADAS methods, rubrics, or approved content.

## 34.6 Progress reporting and change control

The execution log in this guide must be updated after every material implementation/test/release cycle. Each update must record:
- date and exact commit SHA;
- files/routes/migrations affected;
- requirement and gate IDs addressed;
- exact commands or CI workflow/run references;
- test outcome including PASS/FAIL/SKIP and exit code;
- production versus non-production environment;
- database target and whether it was read-only or mutated;
- remaining gaps, blockers and next action.

A task is not complete merely because it was discussed, planned, coded, deployed, or reported as complete earlier. Re-check current source and evidence whenever status is in doubt. Do not silently move work between gates or start P5 because a prior HTML preview exists.

## 34.7 Current owner decision

**Current sequence is P0 → P1 → P2 → P3 → P4 → P5. Final HTML mass production stays on hold until P0–P4 pass.**

This is a binding release decision and must be preserved in all future handoffs, progress reports, CI/release checklists and application-development sessions.


## 35. IMPLEMENTATION UPDATE — PACKAGE MANIFEST TYPE-SAFETY HARDENING

**Date:** 6 December 2026  
**Branch:** `main`  
**Code commits:** `89a361a8d0165fea5cb907d9191e315f82ea2f7d`, `066b64eca2cf2791960f004c93ac58ab2e0939b5`

### Changes made

- Updated `api-handlers/packages/upload.ts` and `api-handlers/packages/index.ts` to narrow the canonical-manifest extraction result through the explicit error-property discriminator (`"error" in extracted`). This addresses the TypeScript union-property diagnostics previously recorded for access to `extracted.error`.
- No database migration, production data write, deployment configuration change, or HTML material production was performed in this change.

### Verification status

- GitHub commit status for `066b64eca2cf2791960f004c93ac58ab2e0939b5`: **PENDING** at the time of this entry (Vercel check).
- Typecheck, unit tests, production build, deployment completion and runtime verification for these exact commits: **NOT YET VERIFIED**. Do not mark P0 passed on the basis of the source edit alone.

### Remaining application gaps / blockers

1. **P0 — Production security cleanup and verification:** bootstrap endpoint removal/disablement and temporary provisioning-secret cleanup remain unverified; the earlier production endpoint probe returned 405 for GET, which confirms the route still exists and only rejects that method. Production Super Admin login/role regression and clean build/deploy must be rechecked against the latest commit.
2. **P1 — Browser-level Learning System acceptance:** authenticated browser journey, package-version isolation, sandbox/bridge runtime, YouTube failure fallback, autosave/restart/offline recovery, duplicate/retry behavior, and role-isolation regression remain NOT_RUN or not evidenced as complete.
3. **P2 — Assessment Engine:** private answer-key/rubric lifecycle, server-side deterministic scoring, partial-credit rules, method/reasoning evaluation, benchmark corpus and confidence-based teacher routing remain NOT_IMPLEMENTED or PARTIAL.
4. **P3 — Learning Intelligence:** six-dimension mastery, calibrated AI analysis, longitudinal profile, teacher briefing, parent narrative report and approved delayed-retention policy remain NOT_IMPLEMENTED or PARTIAL. No AI provider key/configuration was verified in the earlier production audit.
5. **P4 — End-to-end acceptance:** complete authenticated student → assessment → teacher → parent workflow has not been demonstrated with safe non-production test data.
6. **P5 — Final HTML production:** remains ON HOLD by owner decision in Section 34 until P0–P4 are each independently evidenced as PASS.

**Go/no-go:** NO-GO for operational launch and final HTML mass production. The two package-handler edits are a targeted type-safety correction only; they do not close the broader application gates. Re-run CI and verify the deployed commit before changing any gate status.


## 36. FOLLOW-UP IMPLEMENTATION — P0 BOOTSTRAP ROUTE REMOVAL & PRODUCTION SCHEMA RECHECK

**Date:** 6 December 2026  
**Branch:** `main`  
**Commits:** `43be89e4d09e9e5a8b8321bb5c1a235e43c8be93`, `044282937ee9bb256073f4eca465d412050b3c01`, `802323b32584a3bf7f5aeec3319e3a99444d9306`

### P0 changes

- Removed `/api/internal/bootstrap-admin` from the API route registry.
- Removed the one-time `api-handlers/internal/bootstrap-admin.ts` handler after the initial Super Admin account had already been provisioned.
- Updated the API router contract test to require 28 registered routes and assert that the bootstrap route is absent.
- Confirmed by read-only query on the correct Production Neon project `dark-silence-00178421`, branch `br-misty-snow-bicc290w`, database `neondb`, that migration ledger includes `0008_academic_dashboard_role` applied at `2026-12-06T06:34:46.910Z`. The earlier Section 35 statement that 0008 was unapplied is superseded by this production read-back.

### Current verification

- The prior baseline commit `9d0d7d451ddff1e760b1ed9341df2b406f1fdb15` has CADAS CI run #425: **completed / success**.
- New route-removal commits #426–#428 were pushed and their CI runs were **in progress** at the time of this entry; production deployment and route runtime checks for these exact commits are therefore **NOT YET VERIFIED**.
- Vercel Production environment listing confirms `CADAS_BOOTSTRAP_ADMIN_PASSWORD` remains configured (rotated value is not disclosed). The connector available in this execution does not expose an environment-variable deletion action. Do not claim the variable was removed. `CADAS_PROVISIONING_SECRET` remains required by `src/lib/auth.ts` to restrict Better Auth public sign-up; it must not be removed without replacing the sign-up gate with an equally secure mechanism.

### Further code audit findings

- `api-handlers/learning/submissions.ts` validates response structure, canonical question membership, ownership, session state and idempotency, then persists the answer. It does **not** create a row in `cadas.assessment_results` or evaluate an answer against a private rubric/key.
- The production schema already has `cadas.assessment_results`, but no verified private answer-key/rubric storage lifecycle or scoring service was found in the inspected source. P2 therefore remains a real implementation gap, not just an unconfigured feature.
- `src/lib/auth.ts` still uses `CADAS_PROVISIONING_SECRET` as the server-side gate for `/sign-up/email`; this key is operationally distinct from the removed HTTP bootstrap route.

### Updated gate status

- P0: bootstrap HTTP route and handler **REMOVED IN SOURCE**; route regression test updated; latest CI/deployment still pending. Bootstrap password environment variable removal **BLOCKED BY TOOL CAPABILITY** (no delete-env action exposed); provisioning secret retained because it still protects account registration. P0 is not yet fully PASS.
- P1: **PARTIAL / NOT ACCEPTED** — API persistence contracts exist, but authenticated browser E2E and offline/restart/bridge/security acceptance remain outstanding.
- P2: **NOT IMPLEMENTED / PARTIAL** — private answer-key/rubric lifecycle and assessment execution remain outstanding.
- P3: **NOT IMPLEMENTED / PARTIAL** — six-dimension learning intelligence, calibrated AI analysis, teacher briefing, parent narrative report and approved retention interval remain outstanding.
- P4: **NOT RUN** — complete authenticated student-to-teacher/parent E2E remains outstanding.
- P5: **ON HOLD** — final HTML production remains prohibited until P0–P4 pass.

**Go/no-go:** NO-GO for operational launch and mass final HTML production. Do not treat source deletion as production verification until the new deployment is READY and the public route returns 404 on the deployed build.

---

# 37. AI MACHINE — FULL FREE ESSAY & MATHEMATICAL REASONING EVALUATOR

**Decision/update date:** 8 December 2026  
**Status:** ARCHITECTURE SELECTED — IMPLEMENTATION NOT YET VERIFIED  
**Scope:** AI-assisted assessment of student-authored mathematical essays, including free-form prose and equations.

## 37.1 Product requirement

CADAS must support **Full Free Essay** as the primary mode for assessing mathematical reasoning. Students must be able to compose a complete answer freely, rather than being forced into predefined “step 1 / step 2 / step 3” fields.

The editor must allow students to combine:
- ordinary prose and explanations;
- equations and mathematical expressions;
- multiple lines of working;
- alternative solution methods;
- corrections and revisions within the same response.

Students should be able to insert, edit, and rearrange content naturally. The assessment service must receive the ordered complete essay and the original question context, not merely the final answer.

**Guided Essay** remains available as a teaching/remediation mode. It may scaffold students into smaller prompts or checkpoints, but must not replace the unrestricted Full Free Essay assessment requirement.

## 37.2 Assessment behavior expected

During practice, CADAS should provide feedback that helps students recognize an error and continue learning. At final submission, CADAS should produce a rubric-based assessment and evidence that can be consumed by the existing learning/mastery system.

The evaluator must distinguish at least:
1. correctness of the final answer;
2. mathematical validity of each identifiable transformation or step;
3. conceptual understanding and reasoning;
4. arithmetic or algebraic execution errors;
5. valid alternative methods;
6. partial work and partial credit;
7. use or non-use of the official CADAS method;
8. ambiguity, missing context, or unsupported notation.

A correct final answer must not conceal invalid reasoning. An incorrect final answer must not erase valid reasoning before the error. An academically valid alternative method must not be rejected merely because it differs from the reference solution. A valid alternative does not, by itself, prove mastery of the official CADAS method.

The evaluator must not fabricate missing steps or infer an unstated method as fact. When notation or reasoning is ambiguous, it must ask for clarification or return an unverified/needs-review outcome rather than guess.

## 37.3 Selected open-source components and adaptation policy

No single reviewed open-source project was found to provide a complete, directly reusable, production-ready evaluator for CADAS's unrestricted grade 4–9 mathematical essays. The selected approach is a **composite implementation**, with CADAS-owned orchestration and assessment policy.

| Component / project | Intended use in CADAS | License / adoption note |
|---|---|---|
| MathLive — https://github.com/arnog/mathlive | Browser equation editor; students enter equations in LaTeX-capable math fields and retain a natural prose-plus-equations composition experience. | MIT. Use as the equation-input component, subject to dependency/version and accessibility checks. |
| CortexJS Compute Engine — https://github.com/cortex-js/compute-engine | Parse LaTeX into MathJSON and perform deterministic symbolic/numeric operations where the expression and transformation are supported. | MIT. Use as a deterministic mathematical validation layer, not as a judge of the whole written explanation. |
| Math-Verify — https://github.com/huggingface/Math-Verify | Optional offline benchmark/cross-check utility for extracted mathematical answers, intervals, sets, matrices, units and equivalent forms. | Apache-2.0. Python-oriented and not selected as the primary production runtime. |
| STACK — https://github.com/maths/moodle-qtype_stack | Borrow assessment design principles: answer tests, property-based checking, Potential Response Tree (PRT)-style branching, explicit partial-credit rules and feedback. | GPL-3.0. Do not transplant the whole Moodle/Maxima plugin into the Vercel application. Its free-text proof grading is limited and often manual. |
| RefGrader — https://github.com/ref-grader/ref-grader | Research reference for preparing question-specific reference solutions, milestones, rubrics and cached evaluation context. | No confirmed repository license in the reviewed material. Do not copy its source code; independently implement permitted ideas only. |
| ProofGrader — https://github.com/euclidgame/proofgrader | Research/benchmark reference for fine-grained proof scoring and evaluator consistency. | No confirmed repository license in the reviewed material. Do not copy its source code. Contest-proof results must not be assumed to transfer to school mathematics. |
| RealMath-Eval — https://github.com/RicharMd/RealMath-Eval | External stress-test reference using real student mathematical reasoning, in addition to synthetic answers. | MIT. Use as a benchmark-design warning/reference, not as a substitute for CADAS curriculum-specific gold data. |

Dependency versions, package compatibility, security posture, bundle impact and license notices must be checked at implementation time. Do not copy code from a repository unless its applicable license is explicitly verified and the required notices/obligations are followed.

## 37.4 Proposed CADAS evaluator architecture

The target design is:

1. **Free-form composition layer:** MathLive-powered equation fields integrated with editable prose blocks. The student can author a whole response without fixed step slots.
2. **Canonical response representation:** Preserve the ordered source content and revisions. Store prose as text and equations as their original LaTeX plus parsed MathJSON when parsing succeeds. Retain source text even when parsing fails.
3. **Question assessment context:** A versioned, private question package containing the question, expected learning objectives, reference solution(s), accepted alternative approaches where known, scoring rubric, misconception/error patterns and deterministic test cases.
4. **Expression and step validation:** Use Compute Engine for supported symbolic and numeric checks. Validate adjacent transformations only when the operation can be checked reliably. An unsupported transformation is “unknown/unverified”, not automatically wrong.
5. **Reasoning assessment:** A server-side AI evaluator reads the complete essay and question-specific rubric to assess explanation, conceptual reasoning, method selection, partial progress and likely misconceptions.
6. **Independent conflict check:** Run a second evaluator/critic selectively for low-confidence results, disagreement between deterministic checks and AI interpretation, or high-impact scoring decisions. Do not default to multiple expensive model calls for every answer.
7. **Decision and evidence layer:** Return structured criterion-level outcomes, evidence spans/steps, score and rationale, uncertainty state, evaluator/prompt/model/rubric versions, and a traceable assessment record.
8. **Learning integration:** Only server-validated assessment outcomes can update assessment evidence and the six learning dimensions. Preserve submission idempotency, revision history, actor authorization and auditability.

All model-provider requests and secrets must remain server-side. Never place an API key in HTML, browser JavaScript, a public package manifest, or a student response. Client-supplied score, confidence, evaluator outcome or mastery status must never be authoritative.

## 37.5 Human review policy — calibration, not routine marking

The operational goal is not to ask the owner or teacher to read every student essay. Human involvement should be concentrated in:
- one-time initial gold-set creation and calibration for each curriculum/domain or materially changed rubric;
- sampling/audit of evaluator quality after release;
- exception handling for ambiguous, unsupported, disputed or low-confidence submissions;
- academic approval of reference solutions, official CADAS methods and rubrics.

Routine submissions that meet benchmarked acceptance criteria should be assessed automatically. Cases outside the validated operating envelope must be explicitly routed to an authorized reviewer. The system must expose why a case was routed and what evidence was uncertain.

This policy does not authorize the AI to approve or alter official academic content, methods, curriculum or rubrics.

## 37.6 Backtest and release acceptance plan

Begin with a bounded pilot on Grade 7 Integers (Bilangan Bulat), then extend to other topics only after the pilot meets acceptance criteria.

Initial target corpus:
- 30–50 question/rubric items;
- at least 500 student-answer variants;
- a separate held-out test set that is not used to tune prompts or scoring policies.

The corpus must include:
- correct standard solutions;
- correct alternative methods;
- correct final answer with invalid or unsupported steps;
- wrong final answer after a valid sequence with one arithmetic/algebraic slip;
- partially completed solutions;
- conceptual misconceptions;
- omitted steps;
- mixed prose and equations;
- ambiguous notation and malformed expressions;
- irrelevant/filler content;
- plausible-sounding but mathematically invalid reasoning;
- revisions and repeated submissions.

Use real student work where appropriately authorized and de-identified. Synthetic-only testing is insufficient because model evaluators can perform materially worse on authentic student reasoning than on synthetic answers.

Required metrics:
- false acceptance of invalid reasoning;
- false rejection of valid reasoning and alternative methods;
- weighted agreement / mean absolute error against the approved gold rubric;
- partial-credit accuracy;
- calibration and selective-review quality;
- consistency across repeated runs;
- safe handling of ambiguous/unsupported notation;
- evidence citation/traceability;
- latency and cost per 1,000 submitted answers;
- revision, retry and duplicate-evidence/idempotency correctness.

Thresholds must be approved before the final held-out run and recorded with dataset, rubric, model and evaluator versions. Do not claim “100% correct for every possible essay”; report measured performance and the validated operating envelope. AI assessment must not drive mastery/FastTrack until these acceptance criteria are met.

## 37.7 Current implementation audit — 8 December 2026

The following points were checked against the current source on branch `work/p0-p4-nonprod` and the current repository metadata:

| Item | Verified state |
|---|---|
| `src/lib/assessment-engine.ts` | Has server-side deterministic/rubric assessment for supported canonical response types. `long_text` explicitly returns `needs_review` with reason `long_text_requires_teacher_rubric_review`. |
| `src/lib/assessment-engine.test.ts` | Explicitly tests that `long_text` is sent to teacher review. This confirms free-text AI grading is not implemented by this engine. |
| `api-handlers/learning/submissions.ts` | Validates the response contract and persists the submission with idempotency. Calls the restricted database evaluator function and returns its assessment record. This does not establish that a full free-form essay AI evaluator exists. |
| `package.json` on the reviewed branch | Does not list `mathlive` or `@cortex-js/compute-engine` as dependencies. |
| Full Free Essay editor | NOT IMPLEMENTED / NOT VERIFIED. |
| LaTeX + MathJSON essay storage and step parser | NOT IMPLEMENTED / NOT VERIFIED. |
| AI reasoning evaluator, critic/confidence calibration and provider integration | NOT IMPLEMENTED / NOT VERIFIED. |
| CADAS-specific essay benchmark corpus and repeated held-out backtests | NOT IMPLEMENTED / NOT RUN. |

### Repository / CI context

- The repository default branch is `main`.
- PR #2, titled “P0–P4: harden rubric binding and learning outbox”, is still **OPEN / DRAFT**, targeting `main` from `work/p0-p4-nonprod`.
- The PR description records GitHub Actions CI run #515 as **PASS** on commit `4924224eda0cf0e7ac7ec0b6e1da570aa2773020`, including clean database migrations, learning evidence/mastery, restricted-role RLS, Better Auth login smoke, security audits, unit tests, synthetic HTML5 player backtest and production build.
- This CI pass is evidence for the checks listed in the PR; it is **not** evidence that Full Free Essay AI evaluation has been implemented or backtested.
- The current PR head reported by GitHub is `af048c69521cc52366572ec2ab81fb84eae48714`. The PR description's CI #515 evidence is tied to the earlier commit above; re-check CI for the current head before treating the current PR state as green.
- No MathLive/Compute Engine dependency addition, AI essay evaluator implementation, essay benchmark run, or corresponding passing CI evidence was verified in this audit.

### Next implementation sequence

1. Add the free-form prose/equation composition model and MathLive editor, with accessible keyboard behavior and mobile testing.
2. Add MathJSON parsing/storage and deterministic expression-validation utilities using Compute Engine. Preserve original LaTeX and gracefully handle unsupported syntax.
3. Implement a CADAS-owned server-side essay evaluator contract with private versioned rubric/reference context, structured evidence, uncertainty and exception routing. Do not copy unlicensed RefGrader/ProofGrader code.
4. Add the Grade 7 Integers benchmark corpus, evaluator fixtures, deterministic checks and repeated regression/held-out backtests.
5. Verify evaluator outputs and security boundaries before connecting AI results to assessment_results, mastery, FastTrack or parent/teacher reports.
6. Run browser E2E for free composition, autosave/resume, edits/revisions, submit/retry, offline/reconnect and role/data isolation; then update P2/P3/P4 evidence separately.

**Gate effect:** This work belongs primarily to P2 (Assessment Engine), with editor and submission integration in P1, mastery/report integration in P3, and end-to-end validation in P4. The general P0–P4 release gate and the hold on final HTML production in Section 34 remain unchanged.



## 37.8 LLM PROVIDER DECISION — GEMINI CANDIDATES

**Update date:** 8 December 2026  
**Status:** CANDIDATE SELECTED FOR BENCHMARK — NOT YET CONNECTED OR PRODUCTION-APPROVED

The first provider/model candidate for the CADAS mathematical reasoning evaluator is **Google Gemini 4 Neon with XHIGH thinking**, subject to API availability for the actual CADAS account, region, billing tier and deployment channel.

| Candidate | Proposed role | Decision |
|---|---|---|
| Gemini 4 Neon, model ID `gemini-4-neon`, thinking level `XHIGH` | Primary candidate for full-essay reasoning evaluation, rubric interpretation and alternative-method analysis. | First model to benchmark. |
| Gemini 4 Carbon, model ID `gemini-4-carbon` | Challenger for unusually complex, lengthy or ambiguous reasoning cases; also useful for measuring whether a stronger model materially improves quality. | Benchmark on the same held-out corpus; do not assume it is automatically better or economical. |
| Gemini 3.1 Deep Think | Research/benchmark reference for difficult mathematical reasoning. | Not selected as the default production API path. |

Google's published model guidance describes Neon as a reasoning model for complex analytical work and recommends XHIGH for demanding mathematical/scientific reasoning. Actual access restrictions may apply: model availability in the Gemini API, AI Studio, Vertex AI or enterprise channels can differ. Before implementation, verify the exact model ID, supported thinking configuration, regional eligibility, rate limits, data-processing terms, pricing and service availability using the CADAS-owned account. If Neon is unavailable, do not silently substitute a different model; record the tested fallback and its evidence.

**No model is currently integrated into CADAS.** This is a benchmark candidate, not a claim that CADAS is already using Gemini.

Provider documentation to re-check at implementation time:
- Gemini API models: https://ai.google.dev/gemini-api/docs/models
- Gemini API thinking: https://ai.google.dev/gemini-api/docs/thinking
- Vertex AI generative AI model availability and regional support: https://cloud.google.com/vertex-ai/generative-ai/docs/learn/model-versions

### Model selection rule

Run Neon XHIGH and Carbon against the same versioned CADAS corpus, rubric and evaluation harness. Compare:
- false acceptance of invalid mathematics;
- false rejection of valid reasoning and alternative methods;
- criterion-level weighted agreement and partial-credit accuracy;
- calibration and useful abstention/teacher-review rate;
- repeated-run consistency;
- evidence quality and unsupported-claim rate;
- latency and total cost per 1,000 answers.

Select on measured CADAS performance and operational feasibility, not public benchmark rank alone. The model must return structured evidence; deterministic checks and CADAS rubric policy remain authoritative. A second model/critic is invoked selectively for disagreement, low confidence or high-impact cases, not for every answer by default.

---

# 38. TECHNICAL DESIGN DRAFT — CADAS FREE ESSAY EVALUATOR

**Design version:** 0.1  
**Date:** 8 December 2026  
**Status:** INITIAL TECHNICAL DESIGN — REVIEW AND IMPLEMENTATION PENDING  
**Target:** P1 editor/submission integration, P2 assessment engine, P3 learning intelligence, P4 end-to-end acceptance.

## 38.1 Design objectives and non-goals

The design must let a student write a complete mathematical solution naturally, preserve the exact submitted work, evaluate mathematical validity and reasoning against a private versioned rubric, and produce auditable criterion-level evidence.

The design must not:
- force the student into predefined step slots;
- treat the final answer as the only evidence;
- reject a mathematically valid alternative merely because it differs from the reference;
- allow an LLM to invent missing work or silently repair a student's answer;
- let browser-supplied scores or model output directly modify mastery;
- send student data to an unapproved provider or expose provider credentials in the browser;
- require a teacher to mark every routine answer.

## 38.2 Logical architecture

```text
Student HTML Learning Player
  └─ Free Essay Composer
       ├─ Prose blocks
       ├─ MathLive equation fields (LaTeX)
       └─ Ordered response + revision snapshots
              │ authenticated submission
              ▼
Submission API / authorization / idempotency
              │
              ▼
Canonical Essay Normalizer
  ├─ preserve original ordered content
  ├─ parse LaTeX → MathJSON where supported
  └─ retain parse errors and source text
              │
              ▼
Assessment Orchestrator (server only)
  ├─ load private question + rubric version
  ├─ deterministic checks (Compute Engine)
  ├─ Gemini evaluator (Neon XHIGH candidate)
  ├─ selective critic / Carbon challenger
  └─ CADAS decision policy + confidence/abstention
              │
              ▼
Immutable Assessment Evidence + Result
  ├─ criterion scores and evidence spans
  ├─ final score / partial credit
  ├─ uncertainty and review reason
  ├─ model, prompt, rubric and engine versions
  └─ audit and idempotency identifiers
              │
              ▼
Learning Intelligence Adapter
  ├─ accepted assessment evidence
  ├─ mastery dimensions (only validated outcomes)
  └─ teacher/parent reporting permissions
```

This is a logical boundary diagram, not a claim that these modules or integrations already exist in the repository.

## 38.3 Student authoring and canonical response contract

The composer should support mixed ordered content, for example prose → equation → prose → equation → conclusion. Students may add, edit, delete and reorder content before submission. The interface should be usable on mobile and with a physical keyboard; equation entry must not make ordinary prose cumbersome.

Proposed canonical payload (illustrative contract; final field names must be reconciled with the existing API and database schema before coding):

```json
{
  "schema_version": "cadas.free_essay.v1",
  "question_id": "canonical-question-id",
  "question_version": 1,
  "response_revision": 3,
  "content": [
    { "type": "text", "id": "b1", "text": "First, I compare the two quantities." },
    { "type": "math", "id": "b2", "latex": "3(x+2)=21" },
    { "type": "text", "id": "b3", "text": "Then I divide both sides by 3." },
    { "type": "math", "id": "b4", "latex": "x+2=7" }
  ],
  "final_answer": {
    "text": "x = 5",
    "latex": "x=5"
  }
}
```

The example is a design illustration only. The implementation must preserve stable block IDs, source order, raw LaTeX, timestamps/revision linkage and parse status. A normalized MathJSON representation is additional derived data; it must never overwrite the student's original input. If parsing fails, preserve the response and route the unsupported expression through the evaluator's uncertainty policy.

## 38.4 Private question assessment package

Each assessable question needs a versioned server-owned assessment package. It must not be exposed in the student HTML or public API.

Minimum logical fields:
- canonical question ID and immutable question version;
- subject, grade, topic and competency identifiers;
- question statement and allowed assumptions;
- expected learning objectives;
- one or more reference solutions;
- accepted alternative methods (where known);
- criterion-level rubric and score weights;
- partial-credit rules;
- known misconception/error patterns;
- deterministic expression checks and test vectors;
- official CADAS method reference/version, if applicable;
- ambiguity/unsupported-case policy;
- package author, reviewer, approver and approval timestamp.

Reference solutions are examples, not a closed whitelist of valid reasoning. An unlisted method must be assessed for mathematical validity; it must not be rejected solely because it is absent from the reference package.

## 38.5 Evaluation stages and authority

| Stage | Responsibility | Authoritative output |
|---|---|---|
| Input validation | Verify ownership, question/version, response schema, size limits and submission state. | Accepted/rejected submission envelope. |
| Normalization | Preserve ordered blocks; parse supported expressions; record parse diagnostics. | Canonical representation plus diagnostics. |
| Deterministic checks | Verify supported numeric/symbolic equivalence and explicitly configured transformations. | PASS / FAIL / UNSUPPORTED per check. |
| LLM interpretation | Identify candidate steps, explain reasoning, detect likely methods/errors and map evidence to rubric criteria. | Proposed structured assessment only. |
| Critic/challenger | Independently inspect only selected uncertain/disputed cases. | Agreement/disagreement evidence. |
| CADAS policy | Apply rubric rules, deterministic constraints, confidence/abstention and review thresholds. | Final accepted result or needs-review status. |
| Learning adapter | Convert only accepted assessment evidence into learning-system events. | Versioned learning evidence; never raw model text. |

An LLM may explain why a step appears valid or invalid, but it cannot override a deterministic contradiction without a recorded policy exception. Unsupported symbolic transformations are not automatically failures. If the evaluator cannot establish validity from the available evidence, it must abstain.

## 38.6 Structured evaluator result

The evaluator should return schema-validated JSON with at least:
- assessment status: `assessed`, `needs_review` or `unsupported`;
- criterion ID, score, maximum score and evidence references;
- identified step ranges/blocks, with source block IDs;
- final-answer status;
- reasoning validity status;
- method classification: standard, CADAS, alternative, mixed or unknown;
- error classification, if supported by evidence;
- partial-credit rationale;
- confidence/calibration bucket and review reason;
- deterministic check references;
- evaluator, provider/model, prompt, rubric and engine versions.

The service must reject malformed or out-of-range model output. Scores must be calculated and constrained by the server-side rubric engine, not trusted directly from free-form model prose. Every assertion about a student's work must point to one or more source blocks or a deterministic check.

## 38.7 Initial rubric dimensions

The initial pilot rubric should be question-specific and configurable, but should test these distinct dimensions:

1. Final result — correctness and equivalence to accepted answer forms.
2. Mathematical steps — validity of transformations and calculations.
3. Conceptual reasoning — explanation of why the approach works.
4. Method selection — suitability and consistency of the chosen method.
5. Error localization — whether an error is identified at the earliest unsupported/invalid step.
6. Communication — mathematical clarity, notation and sufficient explanation.

Official CADAS method mastery is a separate learning attribute. A correct alternative method may receive full mathematical correctness credit while not being counted as evidence of CADAS-method mastery. Rubric weights and thresholds must be approved for each pilot question set before the held-out test.

## 38.8 Selective model routing

Initial routing policy:
- Run the primary candidate once for eligible essay submissions after deterministic preprocessing.
- Do not invoke the challenger for clear, supported cases that satisfy the calibrated acceptance envelope.
- Invoke the challenger or critic when the primary model abstains, conflicts with deterministic checks, identifies an unknown alternative method, has low calibrated confidence, or the decision materially affects a high-stakes progression.
- Route unresolved disagreement to teacher review.
- Cache only where the full key includes question version, rubric version, prompt version, model configuration and normalized response hash. Never reuse an assessment across changed content or rubric versions.

Neon XHIGH is the first candidate. Carbon is a challenger, not an automatic fallback until access, cost and measured benefit are verified. If provider access fails, return a controlled unavailable/retry state; do not silently mark the answer or fabricate an AI assessment.

## 38.9 Security, privacy and operational controls

- All provider calls execute server-side.
- Store API keys only in managed server environment secrets; never in client bundles, HTML packages, logs or database response payloads.
- Minimize provider payloads to the question context and student response needed for evaluation.
- Define retention, deletion, access and provider data-processing controls before sending identifiable student data.
- Do not include names, email addresses or unrelated profile data in model prompts.
- Enforce tenant/class/student authorization before retrieving the essay or private rubric.
- Keep private reference answers and rubric configuration out of student-facing endpoints.
- Log model ID/configuration, prompt version, rubric version, latency, token/cost metadata and outcome; redact raw sensitive content from operational logs.
- Apply rate limits, request-size limits, timeouts, retries with bounded backoff and idempotency.
- Treat provider timeout/unavailability as pending/retry or needs-review, never as zero or full marks.
- Preserve audit history for teacher overrides, including actor, reason, previous result and new result.

## 38.10 Grade 7 Integers pilot — execution plan

**Pilot is not yet run.** The following is the proposed build-and-test sequence:

1. Select 30–50 integer questions with clear learning objectives and question-specific rubrics.
2. Create gold reference solutions and known valid alternative methods; approve them academically.
3. Build at least 500 varied response cases, including real de-identified student work where authorization exists.
4. Have qualified reviewers label criterion-level scores and evidence; resolve disagreements before locking the gold set.
5. Split development/calibration data from a sealed held-out set before prompt or policy tuning.
6. Run deterministic-only baseline, Neon XHIGH, and Carbon challenger on the same data and versioned harness.
7. Evaluate false acceptance/rejection, partial credit, weighted agreement/MAE, abstention, calibration, consistency, evidence traceability, latency and cost.
8. Fix defects and rerun regression on development data; do not tune against the sealed held-out answers.
9. Run the final held-out evaluation once the thresholds and evaluator versions are frozen.
10. Publish a report with exact dataset hash, rubric/prompt/model versions, metrics, limitations and go/no-go decision.

No score-to-mastery/FastTrack integration is permitted until the pilot acceptance thresholds have been approved and met.

## 38.11 Implementation milestones and gates

| Milestone | Deliverable | Acceptance evidence | Gate |
|---|---|---|---|
| D0 — Contract/schema audit | Map this design to current submission API, assessment tables, RLS and runtime-role grants. | Field mapping, migration impact review, authorization and data-flow tests. | P1/P2 |
| D1 — Free Essay Composer | Mixed prose/equation editor, autosave/resume and revision support. | Browser tests desktop/mobile, keyboard and accessibility checks, loss/retry tests. | P1 |
| D2 — Math normalization | LaTeX preservation, MathJSON derivation and supported deterministic checks. | Unit/property tests, malformed/unsupported expression fixtures. | P2 |
| D3 — Assessment package + rubric engine | Private versioned context and server-side criterion scoring. | Access-control tests, rubric fixtures, partial-credit regression. | P2 |
| D4 — Gemini adapter + evaluation harness | Server-side Neon XHIGH integration and Carbon challenger path behind configuration/feature flag. | Provider contract tests, structured-output validation, timeout/security tests, cost/latency capture. | P2 |
| D5 — Benchmark and calibration | Locked Grade 7 Integers gold corpus and held-out report. | Approved thresholds met; independent review of failure cases. | P2 |
| D6 — Learning integration | Accepted evidence mapped to learning dimensions without trusting raw model output. | Evidence-to-mastery tests, idempotency, replay and audit checks. | P3 |
| D7 — Full browser acceptance | Student → evaluator → teacher exception review → parent/teacher report. | E2E and UI-to-database reconciliation with authorized test identities. | P4 |

Do not create a new Neon branch or Git branch solely for this design. Before any schema change, inspect the current schema, migrations, RLS policies and restricted runtime-role grants. Preserve the repository's existing branch/PR workflow and do not alter production data without an explicit approved migration plan.

## 38.12 Immediate next engineering task

Start with **D0 — Contract/schema audit**, not with adding a model SDK. Inspect the current API submission contract, assessment result schema, restricted database evaluator function, RLS policies and runtime role. Produce a field-by-field mapping for the proposed essay payload and assessment evidence. Only then implement the editor and backend contract in the existing approved work branch. This avoids building a front end that cannot be securely persisted or reconciled with the current database design.

**Current status:** This section is a design proposal. No MathLive or Compute Engine package has been installed, no Gemini API key has been configured, no model call has been made, no evaluator code has been implemented, and no essay benchmark/backtest has been executed.


## 38.13 D0 — READ-ONLY CONTRACT / SCHEMA AUDIT

**Audit date:** 8 December 2026  
**Source reviewed:** `work/p0-p4-nonprod`  
**Status:** SOURCE REVIEW COMPLETE — NO CODE OR DATABASE CHANGES

### Verified current contracts

1. `api-handlers/learning/submissions.ts` accepts a POST envelope containing `sessionId`, `questionId`, `idempotencyKey` and `response`. The response is currently a generic JSON object capped at 20 KB. The handler authenticates a student, locks and validates the student's in-progress session, resolves the canonical question from the immutable package manifest, validates the response shape, stores `answer_submissions`, and invokes `cadas.evaluate_and_record_submission(submission_id)` in the same actor-scoped transaction.
2. Duplicate idempotency keys are checked against student, session, question and stable response JSON. The duplicate path returns the existing assessment row if one exists.
3. `src/lib/learning-contract.ts` currently defines `long_text` as `{ text: string }` with a 20,000-character maximum. It does not yet define ordered mixed prose/equation blocks, LaTeX, MathJSON, block IDs or response revision metadata.
4. `src/lib/assessment-engine.ts` and SQL function `cadas.evaluate_and_record_submission(uuid)` both explicitly route `long_text` to `needs_review` with reason `long_text_requires_teacher_rubric_review`. The SQL function is deterministic PL/pgSQL and does not call an LLM.
5. Migration `0009_private_assessment_rubrics.sql` stores private rubric JSON by package version, question and rubric version. It adds `max_score` and `rubric_version` to `assessment_results`.
6. Migration `0011_private_assessment_executor.sql` creates a NOLOGIN/NOBYPASSRLS executor role. The SECURITY DEFINER evaluation function is owned by this role; the runtime role can execute the function but cannot directly INSERT assessment results after the later restricted-role migration.
7. Migrations `0010` and `0012` enforce RLS on submissions, results and rubrics. Student result insertion is restricted to the isolated assessment executor. Private rubric SELECT is limited by actor role/assignment policy; the student runtime must not be given unrestricted rubric access.
8. `src/lib/app-db.ts` uses `CADAS_RUNTIME_DATABASE_URL` and a transaction-local actor context through `withActor()`. This is the required application DB boundary for any new request-scoped database work.
9. `src/lib/learning-intelligence.ts` consumes persisted score, max score, outcome and learning events to build the six current dimensions. It filters to accepted outcome values and valid score bounds; it does not currently consume criterion-level essay evidence or an AI evaluator's raw output.

### Consequences for implementation

- Do **not** replace the existing submission API with a parallel essay endpoint without a demonstrated need. Extend the current canonical response contract in a backward-compatible, versioned way, and keep the existing session ownership, package-version binding, transaction, and idempotency checks.
- Keep the full original essay response in `answer_submissions.response` (or a versioned child representation if payload-size/revision requirements demand it). Preserve original LaTeX; MathJSON is derived, nullable data.
- The existing database evaluator must not be treated as an AI service. A new server-side orchestration boundary is required for LLM evaluation.
- The application runtime currently cannot simply SELECT all private rubric data for a student essay evaluation. Design a narrowly scoped, audited server-side context retrieval operation or a dedicated service boundary. It must return only the rubric for the already-authorized submission and must never expose it to student-facing HTML/API responses.
- Do not let the browser provide the final score, outcome, confidence or criterion assessment. The server must validate the model's structured proposal against rubric bounds and evidence references before recording a result.
- Preserve the isolated assessment-result write boundary. Any new result-recording operation must retain the existing executor/RLS guarantees, student ownership binding, package/rubric version binding, append-only audit semantics and idempotency.
- Avoid holding a database transaction open during a slow external Gemini request. The likely implementation should persist/claim a submission, run the provider call outside the transaction under a server-only service boundary, then write the validated result in a short transaction. The exact pending/retry/job state must be designed against the existing schema before implementation.
- Existing `assessment_results.rationale` is a JSONB field that can carry limited rationale metadata, but it is not by itself a substitute for normalized criterion-level evidence, source block references, model/prompt versioning, disagreement records and review workflow. Decide whether to add versioned evidence tables or a strictly validated versioned JSONB contract after schema and query-pattern review.
- Learning Intelligence currently accepts `correct`, `partially_correct` and `incorrect` outcomes with valid numeric scores. An essay result marked `needs_review` or `unsupported` must remain excluded from mastery evidence until a validated result is finalized.

### D0 acceptance

<badge>PASS — READ-ONLY SOURCE MAPPING</badge>

The key integration contracts and security boundaries have been identified from the reviewed branch source. This does not mean D0 schema migration review, implementation, provider connectivity, live database verification or browser acceptance has passed. No branch, database, migration, dependency, application code or production data was changed during this audit.

### Next engineering action

Prepare the versioned response schema and assessment lifecycle against the existing tables/functions, including pending/retry/idempotency behavior and a narrowly scoped private-rubric retrieval path. Review migration impact and RLS/executor grants before changing any schema. Then implement the editor and orchestration in the existing approved work branch; do not create another branch or Neon branch for this work.

## 38.14 Mobile math-input and composer UX

**Status:** DESIGN DECISION RECORDED — NOT YET IMPLEMENTED OR DEVICE-TESTED

### Keputusan utama

Siswa **tidak perlu memasang aplikasi keyboard matematika tambahan**. CADAS harus menyediakan pengalaman input matematika langsung di dalam HTML Learning Player / Free Essay Composer.

Composer menggunakan pola campuran (mixed-content) dalam satu jawaban berurutan: paragraf teks biasa, blok/inline persamaan, paragraf berikutnya, dan seterusnya. Siswa dapat menulis penjelasan dengan keyboard standar perangkat, lalu menyisipkan persamaan melalui editor matematika tertanam. Jangan memaksa seluruh jawaban ditulis dalam satu bidang rumus atau meminta siswa mengetik sintaks LaTeX secara manual.

### Perilaku berdasarkan perangkat

- **Ponsel dan tablet:** keyboard bawaan Android/iOS digunakan untuk teks biasa. Ketika siswa memilih atau membuat area persamaan, CADAS menampilkan virtual math keyboard dari komponen MathLive yang tertanam. Keyboard matematika hanya muncul saat konteks input matematika aktif dan harus dapat ditutup/dibuka kembali dengan mudah.
- **Laptop dan desktop:** keyboard fisik menjadi cara utama memasukkan teks dan ekspresi matematika. Virtual math keyboard tetap tersedia sebagai opsi, bukan keharusan.
- Tidak boleh ada prasyarat instalasi keyboard pihak ketiga atau aplikasi tambahan bagi siswa.

### Kontrol matematika yang kontekstual

Tampilkan kontrol yang relevan dengan jenjang dan tipe soal, bukan seluruh simbol sekaligus. Contoh kontrol awal: angka, operasi dasar (+, −, ×, ÷), tanda kurung, pecahan, pangkat, akar, sama dengan, pertidaksamaan, dan simbol yang memang diperlukan oleh soal. Kontrol ini merupakan contoh kebutuhan desain, bukan daftar final yang sudah diimplementasikan.

MathLive menjadi kandidat komponen editor matematika tertanam. Persamaan ditampilkan secara visual; LaTeX mentah dipertahankan sebagai sumber asli, sedangkan MathJSON dapat dibuat sebagai representasi turunan untuk pemeriksaan deterministik. Kegagalan parsing tidak boleh menghapus atau mengubah input asli siswa; kasus yang tidak didukung harus mengikuti kebijakan abstention/needs-review evaluator.

### Persyaratan UX dan aksesibilitas

- Siswa dapat berpindah secara alami antara teks dan persamaan tanpa kehilangan urutan jawaban.
- Mendukung tambah, edit, hapus, dan pengurutan ulang blok; identitas blok dan revisi jawaban tetap stabil.
- Mendukung pecahan bertingkat, superscript/subscript, akar, tanda kurung, persamaan/pertidaksamaan, serta ekspresi multiline sesuai kebutuhan kurikulum.
- Sediakan undo/redo, autosave, pemulihan setelah reload/koneksi terputus, dan indikator status penyimpanan.
- Perhatikan fokus input, ukuran area sentuh, scroll dan perubahan tinggi viewport ketika keyboard perangkat atau virtual keyboard muncul.
- Hindari konflik tata letak ketika keyboard sistem dan virtual math keyboard tampil bersamaan; perilaku aktual harus diverifikasi pada perangkat nyata.
- Sediakan label/aksesibilitas kontrol dan navigasi keyboard yang layak.

### Pengujian wajib sebelum dinyatakan selesai

1. Android Chrome pada beberapa ukuran layar dan keyboard bawaan yang umum.
2. iOS Safari pada iPhone/iPad dengan keyboard sistem.
3. Desktop Chrome/Edge dengan keyboard fisik dan virtual keyboard opsional.
4. Perpindahan fokus teks ↔ persamaan, paste, undo/redo, scroll, resize/orientation, serta formula panjang/multiline.
5. Autosave, reload, offline/reconnect, submit ulang, dan pemulihan draft tanpa kehilangan urutan atau isi blok.
6. Aksesibilitas dasar, termasuk pembacaan label kontrol dan navigasi keyboard.
7. Round-trip kontrak data: teks dan LaTeX asli tetap utuh; MathJSON hanya data turunan; parse error tetap tersimpan sebagai diagnostik.

### Batas status

Keputusan ini menambah persyaratan desain untuk milestone D1 (Free Essay Composer) dan D2 (Math normalization). Ini **bukan** bukti bahwa MathLive telah dipasang, UI telah dibuat, atau pengujian perangkat telah lulus. Implementasi tetap harus mengikuti hasil audit kontrak/schema D0 pada bagian 38.13, menggunakan alur branch/PR CADAS yang sudah ada, tanpa membuat branch Git atau Neon baru dan tanpa perubahan database produksi yang tidak disetujui.

## 38.15 Execution plan — Free Essay Composer and mobile math input

**Planning status:** PLAN RECORDED — IMPLEMENTATION NOT STARTED

**Target:** Build a student answer composer that works on mobile, tablet and desktop, supports ordinary prose and mathematical expressions in one ordered response, and persists through the existing HTML Learning Player bridge. Automated AI grading is a separate release gate; a working editor must not be represented as an operational AI evaluator.

### 38.15.1 Verified starting point

The current work branch `work/p0-p4-nonprod` already provides these integration points:

- The student Learning Player is rendered inside an iframe. `src/App.tsx` receives messages from the trusted learning-content origin and handles `CADAS_CHECKPOINT` and `CADAS_SUBMISSION`.
- Checkpoints are stored in `learning_sessions.client_resume_state.drafts`; the API accepts up to 100 KB of draft data and the browser maintains a local outbox for offline/retry behavior.
- The submission endpoint accepts a response JSON object, validates it against the canonical question's response type, enforces a 20 KB response limit, and stores it in `answer_submissions`.
- The current `long_text` contract is `{ text: string }` with a 20,000-character limit. The deterministic database evaluator currently returns `needs_review` for `long_text`.
- Learning content is served from an approved content origin and embedded in a sandboxed iframe. Any editor dependency and asset-loading approach must be compatible with this trust boundary and Content Security Policy.

These existing contracts should be extended rather than bypassed with an unrelated submission service.

### 38.15.2 Product scope for the first release

**Included in Composer v1**
- One answer composer per long-text/essay question.
- Ordered content made of text paragraphs and math-expression blocks, with stable block IDs.
- Insert, edit, delete and reorder blocks.
- Math expressions rendered visually; students do not need to type LaTeX syntax.
- Standard device keyboard for prose; embedded MathLive virtual keyboard for equation entry on touch devices.
- Physical keyboard as the primary desktop input, with an optional virtual math keyboard.
- Autosave to the existing checkpoint flow, local pending outbox, resume after reload and reconnect.
- Submission through the existing `CADAS_SUBMISSION` bridge and API.
- Preserve original text and raw LaTeX. MathJSON, if needed, is derived data and must not replace the student's source input.

**Not included in Composer v1**
- Handwriting recognition or camera/OCR math input.
- Audio/oral answers.
- A full word-processor feature set.
- Automatic mastery/FastTrack promotion from unvalidated essay scores.
- Student-visible access to private rubrics, answer keys, model prompts or provider credentials.
- Claiming that AI marking is operational before the evaluator and benchmark gates pass.

### 38.15.3 Architecture and data contract

The preferred flow is:

```text
HTML Learning Player (sandboxed iframe)
  └─ Free Essay Composer
      ├─ prose blocks
      └─ MathLive expression fields
           │
           ├─ CADAS_CHECKPOINT → existing local outbox → checkpoint API
           └─ CADAS_SUBMISSION → existing local outbox → submissions API
                                      │
                                      └─ canonical response validation
                                           └─ immutable answer submission
```

Proposed versioned response shape (illustrative; finalize against current SQL validation before implementation):

```json
{
  "schema_version": "cadas.free_essay.v1",
  "revision": 1,
  "content": [
    { "id": "b1", "type": "text", "text": "I group the terms first." },
    { "id": "b2", "type": "math", "latex": "3(x+2)=21", "display": "block" },
    { "id": "b3", "type": "text", "text": "Then I divide both sides by 3." }
  ]
}
```

Contract rules:
- Keep the current `{text:string}` legacy response readable during a compatibility period; do not silently reinterpret or discard existing stored submissions.
- Require unique, stable block IDs and preserve content order.
- Validate block count, text length, expression length, allowed block types and total serialized byte size on the server.
- Do not trust browser-supplied score, correctness, confidence, MathJSON or outcome.
- Prefer deriving MathJSON on the server in a controlled normalization stage; if a client-side preview is later needed, treat it as untrusted and re-derive/verify it server-side.
- Define the final size limits after measuring representative responses against both the current 20 KB submission cap and 100 KB checkpoint cap.
- Version the schema and define explicit behavior for unsupported/malformed expressions: preserve source input and return a controlled `unsupported`/`needs_review` state rather than deleting or falsely marking the answer.

### 38.15.4 Execution phases and deliverables

| Phase | Work | Deliverable | Exit criteria |
|---|---|---|---|
| P0 — Integration feasibility | Inspect iframe sandbox/CSP, HTML packaging, trusted origin, bridge protocol and mobile viewport behavior. | Short technical decision record for MathLive asset delivery and bridge compatibility. | No reliance on an unapproved CDN or unsafe iframe permissions; the existing bridge remains the persistence path. |
| P1 — MathLive spike | Build a disposable local proof of concept using the current React/Vite/browser baseline; test touch and physical keyboard behavior. | Small isolated demo and dependency decision (version, bundle strategy, license, browser support). | Android Chrome, iOS Safari and desktop behavior is viable; no production package or deployment change during the spike. |
| P2 — Contract and validation | Finalize versioned mixed-content response schema; add backward-compatible Zod validation and server-side size/shape checks. Review SQL evaluator compatibility and migration need. | Contract spec, validators, fixtures and migration decision. | Legacy responses still pass; valid mixed responses persist; malformed, oversized and unknown block payloads are rejected safely. |
| P3 — Composer implementation | Implement accessible text/math block editing, contextual math controls, responsive layout and focus/keyboard management in the HTML learning-content runtime. | Student Composer v1. | Students can write, insert/edit/reorder equations, resume drafts and submit without losing content. |
| P4 — Persistence and resilience | Integrate debounced checkpoint messages, existing local outbox, idempotent submission, retry/reconnect and resume-state restoration. | End-to-end save/resume flow. | Reload, offline/reconnect and duplicate delivery do not lose or duplicate a student's final answer. |
| P5 — Normalization | Preserve LaTeX; add server-side parse diagnostics and optional MathJSON derivation for supported expressions. | Versioned normalized response representation. | Property/fixture tests cover supported, malformed and unsupported expressions without mutating source input. |
| P6 — Device and security acceptance | Test mobile/tablet/desktop, sandbox/CSP, keyboard collision, viewport resizing, accessibility and bridge-origin checks. | Browser/device acceptance report. | All mandatory device scenarios pass; no unauthorized cross-origin messages or rubric leakage. |
| P7 — Evaluator integration (separate gate) | Build private rubric retrieval, server-side evaluator orchestration, bounded retry/pending lifecycle, evidence validation and teacher exception workflow. | Essay evaluator service and audit evidence. | No raw model output is trusted; validated results alone may enter Learning Intelligence. |
| P8 — Benchmark and release | Build the Grade 7 Integers gold set and held-out benchmark; compare deterministic baseline and approved model candidates. | Benchmark report and go/no-go decision. | Approved accuracy, partial-credit, calibration, abstention, traceability, latency and cost thresholds are met before mastery integration. |

### 38.15.5 Test matrix

- **Composer unit tests:** block reducer, stable IDs, ordering, empty blocks, delete/reorder, serialization and schema-version compatibility.
- **Math input tests:** fractions, superscript/subscript, roots, brackets, equations, inequalities, multiline expressions, paste and undo/redo.
- **Contract/API tests:** valid mixed response, legacy `long_text`, malformed block, duplicate ID, wrong question type, unknown question, oversized payload and idempotency conflict.
- **Persistence tests:** debounced checkpoint, reload/resume, outbox replay, offline/reconnect, duplicate message and submitted/read-only session.
- **Security tests:** only trusted iframe origin can send bridge messages; student cannot read private rubric or set assessment fields; untrusted HTML cannot access parent secrets.
- **Device tests:** Android Chrome, iOS Safari, tablet viewport, desktop Chrome/Edge; system keyboard plus MathLive keyboard; orientation and viewport resize.
- **Regression tests:** existing multiple-choice, numeric, matching, ordering and short-text question types continue to behave unchanged.

### 38.15.6 Decisions and risks to resolve before coding

1. **Content packaging:** decide whether MathLive is bundled into each HTML package or delivered as a versioned first-party asset. Prefer a pinned, controlled asset over a public CDN; verify CSP, cache and offline behavior before choosing.
2. **Editor interaction:** confirm whether v1 needs inline math inside prose or whether ordered paragraph + equation blocks are sufficient for the first acceptance release. Do not let this decision delay a usable block-based composer.
3. **Mobile keyboard coexistence:** validate focus transitions and viewport resizing on actual Android/iOS devices; browser emulation alone is insufficient.
4. **Payload budget:** test realistic long answers and nested formulas against the current limits before adjusting limits or schema.
5. **Normalization:** MathJSON is derived and versioned; raw LaTeX remains the source of truth.
6. **Assessment lifecycle:** the existing deterministic evaluator routes long-text to `needs_review`. Composer completion does not equal automatic grading completion.
7. **Database changes:** prefer no migration if the versioned response can safely fit existing JSONB and validation boundaries. If evidence/job lifecycle requires schema changes, prepare a migration impact/RLS/executor review first and obtain explicit approval before production application.

### 38.15.7 Work controls

- Continue on the existing approved CADAS work branch/PR; do not create another Git branch or Neon branch.
- Do not merge the existing Draft P0–P4 PR merely to start this feature.
- Do not modify production data or apply a new production migration as part of planning or the MathLive spike.
- Keep spike files disposable and out of the production repository unless they become approved tests or implementation assets.
- Do not claim implementation, device acceptance, AI grading or mastery integration until the corresponding evidence exists.
- Keep human teacher review focused on calibration, exceptions and samples; do not design the evaluator as a workflow that requires teachers to manually mark every essay.

### 38.15.8 Immediate next action

Run P0/P1 as a bounded technical spike: inspect the exact iframe sandbox and HTML asset pipeline, then test a pinned MathLive build in a local isolated HTML fixture against Android/iOS/desktop keyboard behavior. In parallel, draft the final response schema and fixtures without changing the production database. Only after those results are recorded should implementation begin on the existing approved work branch.

**Planning snapshot:** The original plan was recorded before implementation. The current implementation and verification status is maintained in Section 40; do not treat this historical planning snapshot as the current runtime state.

# 39. OWNER DIRECTIVE — LEGACY HTML PROHIBITION & CURRENT P0–P4 EXECUTION STATUS

**Tanggal pembaruan:** 6 Desember 2026  
**Status:** MENGIKAT — menggantikan setiap ketentuan terdahulu yang bertentangan  
**Repository:** `saintmi/cadas-cara-cerdas`  
**Branch perubahan dokumen:** `work/p0-p4-nonprod`  
**Baseline kode yang diperiksa:** `e9b257792b07765f7bfee6059f81493f4fe7f09a`  
**CI pada baseline:** CADAS CI run #452, workflow run `47662160098`, completed / success.

> **Catatan status:** Bagian 39 adalah snapshot historis per 6 Desember 2026. Status branch, RLS, migrasi produksi, CI, dan deployment di bagian tersebut telah diperbarui dan sebagian digantikan oleh **Bagian 41**. Larangan HTML lama dan aturan sumber kebenaran tetap berlaku.

## 39.1 Larangan mutlak penggunaan HTML lama

**SELURUH HTML CADAS LAMA DILARANG DIGUNAKAN KEMBALI DAN DILARANG DIJADIKAN REFERENSI DALAM BENTUK APA PUN.**

Larangan ini mencakup HTML materi, preview, hasil generator, template, contoh, paket, dan artefak HTML yang pernah dibuat sebelum standar aplikasi dan proses produksi baru dinyatakan final.

HTML lama tidak boleh:
- dipakai untuk mengajar siswa, uji coba siswa, pilot, demo produk, atau publikasi;
- dijadikan acuan desain, layout, warna, tipografi, navigasi, interaksi, struktur DOM, komponen, atau pengalaman belajar;
- disalin, dimodifikasi, dikonversi, dipecah, digabung, atau dijadikan dasar regenerasi;
- dijadikan sumber materi, pertanyaan, opsi jawaban, kunci, rubrik, penjelasan, metode, aset, atau pola pedagogis;
- dipakai sebagai benchmark visual/fungsional atau sebagai pembanding untuk menyatakan HTML baru sudah benar;
- diimpor, diunggah, dipublikasikan, atau dihubungkan ke assignment CADAS.

Larangan berlaku walaupun file lama tampak berfungsi, pernah lolos pemeriksaan, atau pernah dipakai dalam aplikasi lain. Status lolos historis tidak memberikan izin penggunaan kembali.

### Perlakuan terhadap artefak lama
1. Tandai seluruh artefak HTML lama sebagai **LEGACY — PROHIBITED — DO NOT USE / DO NOT REFERENCE**.
2. Keluarkan artefak tersebut dari alur aplikasi, katalog paket aktif, proses generator, upload, publish, assignment, dan seluruh test fixture aktif.
3. Jangan membuka atau membaca konten HTML lama untuk menyalin atau mengambil inspirasi. Jika diperlukan inventarisasi file, cukup identifikasi nama/path/metadata tanpa menggunakan kontennya.
4. Jangan menghapus file historis secara massal sebelum inventarisasi dan konfirmasi bahwa tidak ada ketergantungan operasional; tetapi file tersebut wajib tidak dapat dipilih atau dipublikasikan sebagai materi.
5. Tidak boleh ada migrasi otomatis yang mengubah HTML lama menjadi materi baru.

### Pengecualian yang sangat terbatas
HTML sintetis yang **dibuat baru dari nol** khusus untuk pengujian teknis aplikasi boleh digunakan sebagai test fixture. Fixture tersebut:
- tidak boleh berasal dari, menyalin, atau merujuk HTML lama;
- hanya berisi konten sintetis yang dibuat untuk menguji kontrak aplikasi;
- diberi label jelas `SYNTHETIC TEST ONLY — NOT ACADEMIC CONTENT`;
- tidak boleh dipakai sebagai materi belajar, demo akademik, atau contoh desain;
- wajib dihapus setelah seluruh backtest yang memerlukannya selesai PASS, termasuk file sementara, upload test, dan record fixture yang dibuat khusus untuk pengujian bila aman dihapus.

Materi HTML baru untuk siswa hanya boleh dibuat setelah P0–P4 lulus, dengan spesifikasi aplikasi final dan sumber kurikulum/akademik canonical yang disetujui. Tidak ada HTML lama yang menjadi input, contoh, atau referensi proses tersebut.

## 39.2 Sumber kebenaran dan urutan keputusan

- Dokumen ini adalah satu-satunya panduan induk aplikasi CADAS.
- Dokumen eksekusi sementara P0–P4 merupakan log acceptance teknis yang tunduk pada keputusan dan batasan dalam panduan ini.
- Dokumen akademik canonical yang baru disetujui boleh menjadi sumber isi akademik. HTML lama bukan sumber akademik canonical.
- Tidak boleh membuat blueprint aplikasi paralel atau menghidupkan kembali keputusan yang sudah digantikan oleh bagian ini.
- Jika ada konflik, direktif owner di Bagian 34 dan Bagian 39 berlaku; Bagian 39 secara khusus memperketat larangan HTML lama.

## 39.3 Kondisi teknis terkini — dibedakan antara bukti dan gap

### Bukti yang sudah tersedia
- PR #2 pada branch `work/p0-p4-nonprod` memiliki head SHA `e9b257792b07765f7bfee6059f81493f4fe7f09a` pada pemeriksaan terakhir.
- CADAS CI run #452 pada SHA tersebut **SUCCESS**. Job validate menyelesaikan typecheck, generate Better Auth schema, migrasi dan smoke PostgreSQL bersih, learning evidence/teacher mastery smoke, Better Auth student/adult login smoke, dependency audits, unit tests, synthetic HTML player generation/backtest, dan production build.
- CI tersebut bukan bukti authenticated browser E2E dan tidak menutup seluruh acceptance P0–P4.
- Kode assessment saat ini menghubungkan submission ke evaluator dan menyimpan assessment result dalam transaksi. Rubric yang tidak tersedia diarahkan ke `needs_review`. Evaluator deterministic mendukung response type yang telah diimplementasikan; long text diarahkan ke teacher review.
- Learning Player dan outbox/bridge tersedia dalam source, tetapi keberadaan kode bukan bukti runtime browser sudah lulus.
- Branch NeonDB disposable yang diperiksa, project `long-wave-91783789`, hanya memiliki satu branch: `br-blue-mouse-bi9nvrlb` (default `main`). Tidak ada branch NeonDB baru yang dibuat dalam pembaruan ini.

### Gap yang masih nyata
- **P0:** integrasi runtime RLS belum selesai dibuktikan. `api-handlers/learning/submissions.ts` masih menggunakan shared `pool`; transaksi belum menetapkan actor context untuk policy RLS. Pemisahan koneksi auth/privileged dari koneksi aplikasi ber-role terbatas, transaction-local actor context, dan policy tulis least-privilege harus diselesaikan serta diuji. Role membership/inheritance pada koneksi runtime juga harus dibuktikan dengan query sebagai role aktual, bukan diasumsikan.
- **P1:** authenticated browser journey login → assignment → HTML Player → answer/checkpoint → submit → resume, sandbox/CSP/origin, package version isolation, offline/reconnect/restart, retry/idempotency, video fallback, responsive, dan kecocokan database belum seluruhnya dibuktikan.
- **P2:** evaluator dan rubric binding sudah ada pada jalur submission, tetapi benchmark menyeluruh untuk semua response type, partial credit, malformed/boundary input, concurrency/idempotency, alternate valid methods, rubric version/privacy, teacher correction/audit, dan reasoning/step evidence belum lulus menyeluruh. Confidence tidak boleh dibuat-buat atau dianggap terkalibrasi tanpa benchmark.
- **P3:** enam dimensi learning intelligence harus dihitung terpisah dengan evidence, aturan versi, status insufficient evidence, longitudinal history, dan delayed assessment untuk retention. Kesesuaian Teacher Intelligence Briefing serta Parent Learning Report dengan sumber data dan permission belum dibuktikan secara menyeluruh.
- **P4:** full operational E2E antar-role dari admin/guru, siswa, evaluator, guru reviewer sampai orang tua belum lulus dengan browser dan database non-production yang sama.
- **P5:** tetap HOLD. Tidak ada produksi massal HTML siswa sebelum P0–P4 PASS.

## 39.4 Rencana penyelesaian berbasis loop eksekusi — bukan rencana investigasi berulang

Setiap temuan wajib langsung masuk siklus berikut tanpa meminta owner mengulang instruksi:

1. Ambil satu blocker dengan bukti yang dapat direproduksi: file/route/schema/test/log dan expected behavior.
2. Tentukan akar penyebab; hindari audit ulang yang tidak mengubah keputusan.
3. Pilih perbaikan paling kecil yang menyelesaikan akar masalah tanpa melemahkan keamanan atau mengubah batas Production.
4. Implementasikan pada branch kerja non-production yang sudah ada.
5. Tambahkan regression test untuk bug dan skenario negatif/positif yang terkait.
6. Jalankan test terdekat, lalu full CI pada commit kandidat.
7. Untuk behavior browser, jalankan Playwright/browser E2E di runner CI yang mendukung browser; jangan mengganti browser acceptance dengan unit test atau smoke test.
8. Jika gagal, gunakan log aktual untuk memperbaiki penyebabnya dan ulangi langkah 4–7. Jangan berhenti hanya dengan membuat daftar blocker baru.
9. Setelah satu gate lulus, lanjutkan gate berikutnya dan jalankan regresi lintas gate.
10. Ulangi sampai P0, P1, P2, P3, P4 semuanya PASS pada SHA final yang sama. Setelah itu hapus fixture HTML sintetis sementara, verifikasi kebersihan, dan baru pertimbangkan P5.

### Urutan prioritas implementasi
1. P0 — selesaikan RLS runtime integration dan route/role/ownership security; buktikan dengan runtime role non-BYPASSRLS dan tes cross-user.
2. P1 — selesaikan serta jalankan authenticated browser E2E, recovery, package binding, sandbox dan bridge.
3. P2 — tutup rubric lifecycle/privacy, seluruh benchmark evaluator, concurrency, idempotency, teacher review dan audit trail.
4. P3 — implementasikan dan backtest enam dimensi, longitudinal profile, retention evidence, teacher briefing dan parent report.
5. P4 — jalankan satu journey operasional penuh antar-role dan cocokkan seluruh hasil dengan database serta audit log.
6. Full regression — jalankan CI, browser tests, security tests, build dan migration smoke pada SHA final yang sama.

## 39.5 Batas database, branch, dan deployment

- Dilarang membuat branch NeonDB baru. Jumlah branch harus tetap satu pada project/branch kerja yang telah ditentukan.
- Jangan membuat branch database sementara untuk migration atau backtest.
- Semua mutasi database untuk pengembangan dan pengujian hanya boleh pada target non-production yang telah ditentukan secara eksplisit.
- Production DB tidak boleh dimutasi, di-reset, di-seed dengan akun sintetis, atau menerima fixture backtest.
- Jangan merge ke `main` atau deploy Production sebelum acceptance dan otorisasi rilis yang sesuai.
- Jika target NeonDB yang akan digunakan tidak jelas, hentikan mutasi dan verifikasi project/branch yang benar terlebih dahulu. Jangan menebak.
- Jangan menampilkan password, token, connection string, atau secret dalam dokumentasi, log, atau chat.

## 39.6 Kriteria selesai

Pekerjaan P0–P4 dinyatakan selesai hanya bila:
- P0, P1, P2, P3, dan P4 masing-masing PASS berdasarkan bukti yang bisa diulang.
- Semua bukti menunjuk ke satu SHA final dan environment non-production yang sama, kecuali pemeriksaan konfigurasi production yang bersifat read-only dan memang diperlukan.
- Tidak ada blocker teknis High/Critical, acceptance test yang belum dijalankan, atau test yang diam-diam di-skip.
- Semua journey antar-role dan hasil database cocok.
- Tidak ada HTML lama digunakan atau dijadikan referensi.
- Semua HTML sintetis sementara yang diwajibkan untuk dihapus sudah dibersihkan.
- Tidak ada branch NeonDB tambahan dan tidak ada perubahan Production DB yang tidak diotorisasi.

**Status saat pembaruan ini: P0–P4 BELUM SELESAI / NO-GO. CI #452 PASS adalah bukti validasi source pada satu commit, bukan kelulusan keseluruhan gate. HTML lama: DILARANG DIGUNAKAN DAN DILARANG DIJADIKAN REFERENSI. P5: HOLD.**


# 40. EXECUTION LOG — FREE ESSAY COMPOSER & MATHLIVE V1

**Tanggal:** 8 Desember 2026  
**Status:** IMPLEMENTED — CI PASS — PRODUCTION DEPLOYED — REAL-DEVICE ACCEPTANCE OPEN

## 40.1 MathLive packaging

- MathLive is pinned to `0.111.4` (MIT).
- Production build copies the versioned UMD runtime, fonts, sounds and license to `public/mathlive/0.111.4/`.
- Long-text package uploads are augmented with two first-party, version-pinned script references. No public CDN is used.
- Versioned MathLive assets receive immutable cache headers and cross-origin font access headers so Blob-hosted lesson HTML can load the app-hosted fonts. Runtime injection uses `CADAS_PUBLIC_APP_URL`, falling back to `BETTER_AUTH_URL`; the configured value must be the exact public application origin students use.
- The uploaded HTML hash is calculated after controlled runtime injection; the published package hash therefore covers the actual delivered HTML.

## 40.2 Essay response contract

- Existing legacy `{text:string}` submissions remain accepted.
- New responses use `schema_version: "cadas.free_essay.v1"`, revision, ordered text/math blocks and stable unique block IDs.
- The server rejects unknown block properties, duplicate IDs, empty essays, invalid block types and excessive field lengths.
- The existing 20 KB submission budget is enforced in UTF-8 bytes. No score, correctness, confidence, rubric or evaluator outcome is accepted from the browser.
- Checkpoints continue through the existing `CADAS_CHECKPOINT` outbox and submission through `CADAS_SUBMISSION`; no new persistence endpoint or database migration is introduced.

## 40.3 Learning Player integration

- The canonical material generator emits an explicit `data-cadas-essay-composer` mount for `long_text` questions.
- The legacy generator runtime skips long-text draft/answer serialization so it cannot overwrite the block-based Composer draft.
- Composer controls support paragraph and math blocks, reordering, deletion, keyboard-accessible buttons, autosave, resume, and final submission.
- MathLive uses the sandboxed virtual keyboard policy and a keyboard container inside the iframe. Touch input explicitly opens the local virtual keyboard on mathfield focus; a visible “Papan rumus” control also allows manual opening/closing on desktop.

## 40.4 Verification and remaining acceptance

- GitHub Actions run [#48059251687](https://github.com/saintmi/cadas-cara-cerdas/actions/runs/48059251687): **PASS**. All four jobs passed, including TypeScript, unit tests, clean PostgreSQL migrations, RLS restricted-role proof, Better Auth flows, learning/API/browser regressions, production build, and the MathLive iframe Composer smoke.
- Production commit: `641f44c817dde0372f33515516869cee82a4604f`.
- Vercel production deployment: **READY** — [open deployment](https://cadas-cara-cerdas-72d52d99r-appmi.vercel.app).
- Live asset checks on `https://lescadas.site`: Composer runtime JavaScript, MathLive UMD runtime, and a MathLive WOFF2 font returned HTTP 200. Font responses include `Access-Control-Allow-Origin: *`, `Cross-Origin-Resource-Policy: cross-origin`, and immutable caching.
- The browser fixture verified sandboxed iframe keyboard opening/closing, text/math checkpoint, and mixed-content submission. No production lesson package was uploaded as part of this verification; the upload-time HTML injection path is typechecked and deployed but still needs a real newly generated `long_text` package acceptance.
- Real Android Chrome and iOS Safari keyboard/viewport acceptance remains open; desktop Chromium CI is not a substitute.
- This implementation does not add an AI essay evaluator. Long-text evaluation remains under the existing `needs_review` lifecycle until a separately benchmarked evaluator is approved.
- No production database migration, Neon branch, Git branch, or production data write was performed. The application code was deployed after CI passed.

> **Catatan status:** Bagian 40 mencatat implementasi Composer/MathLive sebelum penerapan migrasi produksi 0013–0018 dan sebelum CI #678. Pernyataan lama bahwa belum ada migrasi produksi merupakan catatan historis, bukan status terkini. Gunakan Bagian 41 untuk kondisi terbaru.


# 41. CURRENT APPLICATION STATUS, PRODUCTION HARDENING & NEXT EXECUTION PLAN

**Tanggal pembaruan:** 8 Desember 2026  
**Status dokumen:** CURRENT — menggantikan status eksekusi lama pada Bagian 39–40 jika terjadi perbedaan  
**Repository:** `saintmi/cadas-cara-cerdas`  
**Branch resmi:** `main` saja  
**Commit aplikasi yang diverifikasi:** `a3f87f1b846033197ece36b7fdab42a81878d2ee` (perubahan aplikasi)  
**CI aplikasi:** CADAS CI run #678 — SUCCESS, 4/4 jobs  
**CI terbaru:** CADAS CI run #680 — SUCCESS, 4/4 jobs pada commit `c687a42285fdc82d15a7c217450fbfd86d824e5e` (pembaruan dokumentasi); CI #679 juga SUCCESS, 4/4 jobs.  
**Production terbaru:** Vercel deployment READY pada commit dokumentasi `a0087ed690b1bf8e6d0786a367a068263664cfe6`; domain aplikasi `https://lescadas.site`

## 41.1 Aturan pembacaan status

Bagian 39 dan 40 tetap dipertahankan sebagai catatan keputusan dan riwayat implementasi. Informasi branch, commit, migrasi database, status RLS, CI, dan deployment di dalamnya adalah snapshot pada tanggal masing-masing. Jika bertentangan dengan Bagian 41, gunakan bukti bertanggal dan SHA pada Bagian 41.

Tidak ada perubahan pada keputusan produk berikut:
- CADAS Les tetap menjadi satu-satunya fokus produk aktif.
- HTML merupakan pengalaman belajar tunggal bagi siswa melalui HTML Learning Player.
- Guru dan tim akademik tetap memegang keputusan akademik; AI membantu asesmen dan analisis.
- Seluruh HTML lama tetap **LEGACY — PROHIBITED — DO NOT USE / DO NOT REFERENCE**.
- HTML sintetis hanya untuk pengujian teknis, bukan materi atau demo akademik, dan harus dibersihkan setelah pengujian yang memerlukannya selesai.
- Jangan membuat branch Git atau Neon tambahan. Repository saat verifikasi hanya memiliki branch `main`.
- Jangan membuat Neon project/branch baru, jangan melakukan reset/seed data produksi, dan jangan menampilkan secret.

## 41.2 Kondisi implementasi dan bukti terkini

### A. Repository, build, dan deployment

| Komponen | Kondisi terverifikasi |
|---|---|
| Repository | `saintmi/cadas-cara-cerdas` |
| Branch GitHub | Hanya `main` |
| Commit | `a3f87f1b846033197ece36b7fdab42a81878d2ee` |
| Unit tests | 68/68 PASS, 8 test files |
| CI run #678 | 4/4 jobs SUCCESS |
| Production deployment | Vercel READY pada commit tersebut |
| Domain utama | `https://lescadas.site` |

Rincian job CI:
- `validate`: typecheck, seluruh migrasi pada PostgreSQL bersih, backtest learning evidence/mastery, restricted-role RLS proof, Better Auth login flows, dependency audit, synthetic HTML player, browser smoke, production build, dan MathLive/Composer integration smoke.
- `learning-intelligence`: backtest aturan evidence Learning Intelligence.
- `learning-http-api`: API, concurrency, assessment lifecycle, evaluator, teacher review/correction, mastery, intelligence report, dan rekonsiliasi PostgreSQL.
- `learning-browser-e2e`: browser journey multi-role menggunakan Chromium.

Tautan bukti:
- CI #678: https://github.com/saintmi/cadas-cara-cerdas/actions/runs/48068384492
- Commit: https://github.com/saintmi/cadas-cara-cerdas/commit/a3f87f1b846033197ece36b7fdab42a81878d2ee
- CI #679 (pembaruan terbaru, 4/4 jobs): https://github.com/saintmi/cadas-cara-cerdas/actions/runs/48075424710
- Commit dokumentasi terbaru: https://github.com/saintmi/cadas-cara-cerdas/commit/a0087ed690b1bf8e6d0786a367a068263664cfe6
- Aplikasi: https://lescadas.site

### B. Produksi database dan RLS

Migrasi produksi `0013–0018` telah diterapkan berurutan pada project Neon produksi yang sudah ada, setelah snapshot pemulihan dibuat. Snapshot yang tersedia adalah `pre-cadas-migrations-0013-0018-2026-12-08`. Tidak dibuat Neon branch baru.

| Pemeriksaan produksi | Hasil |
|---|---|
| Ledger migrasi | 0013 sampai 0018 tercatat |
| Tabel schema `cadas` | 31 |
| RLS aktif | 31/31 |
| FORCE RLS | 31/31 |
| Fungsi helper keamanan yang diaudit | 6 |
| Owner fungsi helper | `cadas_rls_guard` |
| `row_security` fungsi | `on` |
| EXECUTE oleh PUBLIC | Dicabut |
| Guard role | NOLOGIN, bukan superuser, tanpa BYPASSRLS |
| Hak CREATE guard role pada schema | Tidak ada |
| Runtime tanpa actor context | Tidak melihat baris tabel pengguna, profil siswa, dan review |

Fungsi helper yang diperiksa meliputi `resolve_auth_actor`, `can_assign_student_to_class`, `can_manage_student_competency`, `is_valid_canonical_response`, `can_access_student`, dan `can_access_class`.

Makna hasil ini harus dibatasi dengan tepat: hardening katalog database dan pembuktian restricted role sudah dilakukan. Uji tanpa actor context membuktikan perilaku fail-closed; ia bukan pengganti pengujian seluruh endpoint dengan aktor sah, aktor lintas tenant, dan aktor tanpa hubungan kelas. Pengujian endpoint tersebut tetap menjadi bagian acceptance API/browser pada rencana di Bagian 41.5.

**Pembaruan verifikasi 8 Desember 2026:** source `src/lib/app-db.ts` sudah menyediakan `withActor(actor, fn)`. Helper ini membuka transaksi pada pool yang memakai `CADAS_RUNTIME_DATABASE_URL`, memasang `cadas.user_id` dan `cadas.user_role` dengan `set_config(..., true)`, menjalankan callback pada client/transaksi yang sama, lalu COMMIT/ROLLBACK sebelum koneksi dikembalikan ke pool. `src/lib/server-auth.ts` memperoleh aktor dari sesi Better Auth dan resolver server-side, bukan dari body/query/header. `api-handlers/learning/submissions.ts` telah menggunakan `withActor()` untuk seluruh rangkaian baca sesi, validasi jawaban, insert submission, evaluasi, dan update aktivitas dalam satu transaksi. Vercel production environment memiliki konfigurasi `CADAS_RUNTIME_DATABASE_URL` (nilai rahasia tidak dibaca atau ditampilkan). CI #679 menjalankan `test:rls`, `test:auth`, HTTP API dan browser multi-role menggunakan restricted runtime role. Ini menutup blocker implementasi dasar actor context yang tertulis pada snapshot Bagian 39; inventaris dan bukti cakupan setiap route sensitif tetap menjadi acceptance akhir, bukan alasan mengulang implementasi helper. **Audit inventaris route pada source `main` setelah CI #680:** seluruh 27 handler yang mengakses data aplikasi `cadas.*` mengimpor dan menjalankan `withActor()`; tidak ditemukan pemakaian langsung `pool.query()`/`pool.connect()` pada handler-handler tersebut. Tiga handler lain memiliki batas berbeda dan tidak mengakses tabel aplikasi secara langsung: `/api/auth/*` diteruskan ke Better Auth untuk schema autentikasi, `/api/health` hanya menjalankan `SELECT 1` melalui restricted runtime pool, dan `/api/packages/upload` memvalidasi sesi/role admin lalu menulis HTML ke Vercel Blob tanpa query tabel `cadas.*`. Dengan demikian inventaris source untuk akses data aplikasi telah tertutup; pembuktian lintas-tenant pada semua variasi data tetap mengikuti test API/browser dan tidak boleh disimpulkan hanya dari pola import.

### C. Teacher review

Migrasi 0017–0018 telah memperbarui struktur riwayat review:
- Kolom `review_sequence` tersedia sebagai identity.
- Indeks unik sequence dan indeks riwayat review tersedia.
- Constraint lama satu review per submission per guru sudah dilepas.
- Pada pemeriksaan migrasi, tabel review tidak memiliki baris lama yang perlu dipindahkan.

CI #678 menjalankan pengujian API yang mencakup teacher review/correction dan rekonsiliasi PostgreSQL. Penerimaan produksi tetap perlu memastikan UI guru menampilkan urutan riwayat dan perubahan status secara benar, dengan audit trail yang cocok dengan database.

### D. HTML Learning Player, Free Essay Composer, dan MathLive

Implementasi yang sudah masuk ke commit terverifikasi:
- MathLive dipatok pada versi `0.111.4` dan disajikan sebagai aset first-party, bukan CDN publik.
- Package upload untuk pertanyaan `long_text` menyisipkan runtime Composer dan MathLive yang dipatok versinya.
- Hash HTML paket dihitung setelah injeksi runtime.
- Composer mendukung blok teks dan matematika, pengurutan, penghapusan, autosave, resume, checkpoint, dan submit.
- Kontrak jawaban versi `cadas.free_essay.v1` menyimpan blok berurutan dengan ID stabil; payload dibatasi 20 KB UTF-8.
- Jawaban lama berbentuk `{text:string}` tetap diterima.
- Server menolak properti tak dikenal, ID duplikat, jawaban kosong, tipe blok invalid, dan ukuran berlebih.
- Skor, correctness, confidence, rubric, dan hasil evaluator tidak diterima dari browser.

Batas penting:
- **AI free-essay evaluator belum diimplementasikan.**
- Long-text tetap mengikuti status `needs_review` dan alur review guru.
- CI membuktikan fixture browser dan tes upload terotomasi, bukan upload paket pelajaran produksi dengan akun admin riil.
- Uji keyboard dan viewport pada perangkat Android Chrome dan iOS Safari belum digantikan oleh Chromium desktop CI.

## 41.3 Status gate P0–P5

Status di bawah membedakan bukti yang sudah lulus dari penerimaan yang masih tersisa. PASS pada satu lapisan tidak otomatis menutup lapisan lain.

| Gate | Status saat ini | Bukti dan batas |
|---|---|---|
| P0 — Security, database, RLS | **PASS untuk hardening database, transaction-local actor context, dan inventaris source seluruh route data aplikasi; hasil negatif/positif lintas-tenant tetap dibuktikan oleh test API/browser** | Migrasi 0013–0018, 31/31 FORCE RLS, guard ownership, PUBLIC revoke, 27/27 handler data aplikasi menggunakan `withActor()` dan `cadas_app_runtime`; CI #680 menjalankan restricted-role proof dan HTTP/browser regression. |
| P1 — Learning Player dan persistence | **PASS untuk generator/player/Composer browser regression dan upload contract tests; real Blob upload serta device acceptance terbuka** | CI #680 menjalankan synthetic HTML player, iframe smoke, Composer/MathLive, dan build; `upload.test.ts` mem-mock Blob sehingga upload paket produksi dengan sesi admin nyata belum dibuktikan. |
| P2 — Assessment dan teacher review | **PASS untuk HTTP/API assessment lifecycle, concurrency, idempotency, dan review yang tercakup CI; AI essay evaluator belum ada** | Job `learning-http-api` pada CI #680 PASS; long-text tetap `needs_review` dan tidak boleh diberi skor AI sebelum evaluator terpisah melewati benchmark. |
| P3 — Learning Intelligence | **PASS untuk backtest enam dimensi dan evidence rules yang diimplementasikan; validasi longitudinal/report permissions tetap perlu acceptance terarah** | Job `learning-intelligence` pada CI #680 PASS; test mencakup insufficient evidence, latest attempt, assisted solving, timed tests, dan retention ≥7 hari. |
| P4 — Operational multi-role | **PASS untuk browser/API multi-role journeys yang tercakup CI; penerimaan operasional dengan akun dan paket riil terbuka** | Job `learning-browser-e2e` dan `learning-http-api` pada CI #680 PASS; belum membuktikan seluruh variasi akun dan paket produksi. |
| P5 — Produksi materi siswa | **HOLD sampai acceptance CADAS Les ditutup** | Tidak boleh mulai produksi massal menggunakan HTML lama atau sebelum kontrak aplikasi dan sumber akademik canonical siap. |

**Status keseluruhan:** fondasi produksi, hardening database, Composer/MathLive, dan regresi CI telah maju secara substansial. Jangan menyebut seluruh penerimaan produk P0–P4 selesai hanya dari satu CI run. Sisa pekerjaan yang nyata adalah acceptance terarah yang disebutkan di atas, bukan mengulang audit umum dari awal.

## 41.4 Rencana kerja berikutnya — urutan eksekusi

Prinsip pelaksanaan:
1. Lanjutkan pada branch `main` yang sudah ada; jangan membuat branch tambahan.
2. Gunakan bukti CI #678 dan hasil migrasi sebagai baseline, bukan mengulang pemeriksaan yang sudah PASS.
3. Setiap kegagalan harus langsung diperbaiki dengan regression test; jalankan test terdekat lalu full CI.
4. Tidak boleh memasukkan fixture atau akun sintetis ke database produksi.
5. Jangan menahan engineering karena review konten akademik oleh guru; itu merupakan tanggung jawab tim produksi materi.
6. Pisahkan acceptance engineering otomatis dari post-handoff check yang memerlukan perangkat atau akun owner.
7. Pertahankan satu dokumen induk ini sebagai sumber status aplikasi; jangan membuat blueprint duplikat.

### Tahap 1 — Tutup acceptance P0 pada jalur request aplikasi

**Tujuan:** membuktikan bahwa seluruh endpoint menggunakan identitas aktor yang benar dan RLS melindungi data lintas siswa/kelas.

Pekerjaan:
- Inventarisasi semua handler yang membaca/menulis data tenant-scoped dan petakan ke role runtime.
- Pastikan actor context dipasang transaction-locally pada transaksi yang sama dengan query data; tidak boleh bocor antar request melalui pool.
- Uji aktor sah, aktor tanpa hubungan, aktor dari kelas lain, siswa lain, guru lain, dan request tanpa autentikasi.
- Uji SELECT, INSERT, UPDATE, DELETE, serta fungsi SECURITY DEFINER sesuai hak masing-masing role.
- Pastikan error, log, dan respons API tidak membocorkan data atau detail secret.
- Jalankan test terhadap PostgreSQL nyata di CI menggunakan role restricted yang sama dengan runtime, bukan owner/superuser.

Kriteria PASS:
- Seluruh endpoint sensitif menggunakan koneksi dan role yang dibatasi.
- Cross-tenant read/write ditolak oleh database dan/atau authorization layer.
- Tidak ada actor context yang tertinggal pada koneksi pooled setelah transaksi selesai.
- Tes positif dan negatif lulus pada commit yang sama dengan full CI.

### Tahap 2 — Tutup acceptance P1 untuk paket HTML dan Composer

**Tujuan:** membuktikan paket baru yang diunggah benar-benar berjalan pada Learning Player.

Pekerjaan:
- Buat satu paket uji teknis baru dari nol, dengan satu atau lebih pertanyaan `long_text`; jangan menggunakan atau membaca HTML legacy.
- Upload melalui endpoint dan sesi admin yang sah; verifikasi injeksi runtime, versi aset, CSP/origin, dan hash HTML hasil publikasi.
- Jalankan browser journey siswa: buka assignment, tulis paragraf, sisipkan rumus, edit/reorder, autosave, reload/resume, submit, dan buka ulang hasil.
- Uji checkpoint/outbox, offline/reconnect, pengiriman ulang, idempotency, dan kondisi koneksi terputus.
- Pastikan paket yang sudah dipublikasikan tidak berubah ketika versi generator atau materi berikutnya diperbarui.

Kriteria PASS:
- Paket yang diunduh/ditayangkan sama dengan paket yang hash-nya disimpan.
- Draft dan urutan blok tidak hilang setelah reload/reconnect.
- Submission tersimpan satu kali dan terikat pada assignment serta versi paket yang benar.
- Konten HTML tidak dapat membaca secret atau mengakses parent application di luar bridge yang diizinkan.

### Tahap 3 — Tutup acceptance P2 untuk evaluator dan review guru

**Tujuan:** memastikan setiap jenis jawaban mempunyai keputusan yang benar, dapat dijelaskan, dan memiliki jejak koreksi.

Pekerjaan:
- Jalankan matriks benchmark seluruh response type yang didukung: valid, invalid, kosong, malformed, boundary tolerance, partial credit, duplikat, dan request paralel.
- Uji alternatif metode yang benar agar tidak ditolak hanya karena berbeda dari metode CADAS.
- Uji jawaban yang tidak dapat diverifikasi agar abstain/needs_review, bukan dipaksa benar atau salah.
- Uji review guru berurutan: needs_review → corrected/needs_follow_up → confirmed, termasuk beberapa review pada submission yang sama.
- Pastikan `review_sequence` monoton, idempotency bekerja, dan setiap perubahan menyimpan reviewer, waktu, alasan, nilai sebelum/sesudah, serta referensi evidence.
- Audit privasi rubric: siswa tidak dapat membaca rubric privat atau mengirim skor/confidence sendiri.

Kriteria PASS:
- Benchmark deterministik dan API lulus pada seluruh kasus yang dinyatakan didukung.
- Long-text tidak diberi nilai otomatis sebelum evaluator AI terpisah memiliki benchmark dan persetujuan.
- Riwayat review dapat direkonstruksi dan hasilnya cocok dengan database.

### Tahap 4 — Implementasikan AI Free Essay Evaluator secara terpisah

**Tujuan:** menambah penilaian esai/penalaran matematika tanpa mengganti kewenangan guru atau melemahkan evaluator deterministik.

Urutan:
1. Tetapkan kontrak output evaluator dan pemetaan rubrik privat berversi.
2. Bangun dataset benchmark CADAS, termasuk jawaban benar/salah, proses parsial, miskonsepsi, notasi berbeda, metode alternatif, dan kasus ambigu.
3. Implementasikan deterministic math checks terlebih dahulu; LaTeX asli tetap sumber kebenaran dan representasi turunan harus berversi.
4. Benchmark kandidat model yang tercatat di Bagian 37.8 dengan corpus, rubric, dan harness yang sama. Verifikasi ketersediaan API, model ID, konfigurasi, wilayah, biaya, dan ketentuan data pada saat implementasi; jangan menganggap kandidat sudah terhubung.
5. Ukur false acceptance, false rejection, partial-credit agreement, calibration, abstention, konsistensi antar-run, latency, dan biaya.
6. Gunakan model kedua/critic hanya untuk kasus disagreement, low-confidence, atau high-impact; jangan otomatis memanggil dua model untuk semua jawaban.
7. Simpan output terstruktur beserta bukti per kriteria, versi rubric/model, dan alasan abstention.
8. Hubungkan ke assessment result dan mastery hanya setelah benchmark melewati ambang penerimaan yang ditetapkan.

Kriteria PASS:
- Benchmark held-out dan regresi berulang lulus ambang yang disetujui.
- Evaluator tidak menerima instruksi/score dari payload siswa sebagai otoritas.
- Ketidakpastian diarahkan ke review guru.
- Guru tetap pemilik keputusan akademik; review manual dipakai untuk exception dan kalibrasi, bukan diwajibkan untuk setiap esai.

### Tahap 5 — Tutup P3 Learning Intelligence dan pelaporan

**Tujuan:** memastikan profil siswa dibangun dari evidence, bukan dari jumlah halaman atau penyelesaian tugas semata.

Pekerjaan:
- Verifikasi enam dimensi secara terpisah: Concept Mastery, Standard Method Mastery, Fast Method Mastery, Independent Problem Solving, Exam Fluency, dan Retention.
- Uji status insufficient evidence/unknown, invalid event, perubahan versi rubric, dan riwayat longitudinal.
- Pastikan Retention hanya berubah berdasarkan bukti asesmen tertunda yang memenuhi aturan.
- Cocokkan rekomendasi intervensi dengan bukti kesalahan dan kompetensi.
- Audit Teacher Intelligence Briefing dan Parent Learning Report terhadap izin akses dan sumber data.

Kriteria PASS:
- Setiap dimensi memiliki evidence dan aturan versi yang dapat ditelusuri.
- Data yang tidak cukup tidak diubah menjadi mastery positif/negatif.
- Guru dan orang tua hanya melihat informasi yang diizinkan bagi perannya.

### Tahap 6 — Tutup P4 operational E2E

**Tujuan:** membuktikan satu perjalanan operasional utuh dari konfigurasi sampai laporan.

Skenario tunggal lintas-peran:
1. Admin membuat/menyiapkan kelas, pengguna, dan assignment.
2. Paket HTML yang disetujui diikat ke versi assignment.
3. Siswa login, mengerjakan, menyimpan progres, dan submit.
4. Backend mengevaluasi jawaban dan menyimpan evidence.
5. Guru meninjau kasus yang perlu verifikasi dan menyimpan koreksi.
6. Sistem memperbarui mastery/intelligence sesuai aturan.
7. Orang tua melihat laporan yang sesuai hak akses.
8. Cocokkan UI, API, tabel database, audit trail, dan event sequence.

Kriteria PASS:
- Semua perubahan status dan hasil dapat ditelusuri.
- Tidak ada kebocoran lintas peran/kelas.
- UI, API, dan database konsisten.
- Journey dapat diulang pada environment pengujian yang sama.

### Tahap 7 — Full regression, release gate, dan H01 pilot

- Jalankan seluruh empat job CI pada SHA final yang sama.
- Jalankan seluruh browser/API/security tests tanpa skip tersembunyi.
- Pastikan migrasi bersih dapat diterapkan pada PostgreSQL kosong dan schema produksi tetap sesuai ledger.
- Hapus seluruh fixture HTML sintetis sementara dan data uji yang aman dihapus; verifikasi tidak ada fixture yang dapat dipilih sebagai materi.
- Perbarui status P0–P4 dan evidence di Bagian 41, bukan membuat dokumen status paralel.
- Setelah P0–P4 memenuhi acceptance, mulai H01 pilot dengan materi baru yang dibuat dari sumber akademik canonical yang disetujui. Tidak ada HTML legacy sebagai input atau referensi.

## 41.5 Post-handoff checks — bukan alasan mengulang engineering

Hal berikut membutuhkan perangkat atau akun nyata dan harus dicatat terpisah dari CI:
- Android Chrome dengan keyboard bawaan perangkat dan virtual keyboard MathLive.
- iOS Safari dengan keyboard bawaan dan perubahan viewport/orientasi.
- Pengujian visual pada ponsel/tablet dan desktop.
- Pengujian upload paket produksi oleh admin yang berwenang.
- Pemeriksaan alur siswa dan guru dengan akun nyata yang telah disiapkan pemilik.

Engineering tetap wajib menyediakan fixture, browser test, API test, dan instruksi uji yang dapat diulang. Ketiadaan akun atau perangkat owner bukan alasan untuk mengulang audit umum atau menyatakan tes otomatis yang sudah PASS sebagai gagal.

## 41.6 Keputusan dan batas perubahan berikutnya

- Jangan mengubah versi MathLive, kontrak `cadas.free_essay.v1`, batas payload 20 KB, atau mekanisme hash tanpa regression test dan alasan teknis.
- Jangan mengaktifkan AI grading untuk long-text hanya karena Composer sudah tersedia.
- Jangan membuat migrasi database baru sebelum kebutuhan schema dibuktikan melalui audit kontrak dan RLS; perubahan produksi memerlukan snapshot, pemeriksaan kompatibilitas, dan persetujuan yang sesuai.
- Jangan membuat akun bootstrap atau akun test permanen. Jika akun sementara dibutuhkan pada environment non-production, hapus setelah acceptance selesai dan buktikan penghapusannya.
- Jangan mengubah scope CADAS Free Resource; CADAS Les tetap prioritas.
- Jangan memulai produksi massal HTML siswa sebelum release gate P0–P4 dan H01 pilot dipenuhi.

**Arahan kerja selanjutnya:** lihat pembaruan verifikasi dan pembagian tanggung jawab pada Bagian 41.7. CI #678–#681 dan migrasi produksi 0013–0018 adalah baseline yang sudah selesai; jangan mengulang pekerjaan tersebut tanpa bukti regresi.


## 41.7 Pembaruan finalisasi dan pembagian tanggung jawab — 8 Desember 2026

### Verifikasi terbaru pada repository dan produksi

- GitHub Actions **CADAS CI #681 — SUCCESS, 4/4 jobs** pada run [48079286879](https://github.com/saintmi/cadas-cara-cerdas/actions/runs/48079286879).
- Keempat job yang lulus: `validate`, `learning-intelligence`, `learning-http-api`, dan `learning-browser-e2e`.
- Dalam job `validate`, langkah yang lulus mencakup typecheck, migrasi pada PostgreSQL bersih, restricted-role RLS proof, Better Auth login flows, dependency audit, synthetic HTML player, Chromium smoke, production build, serta Free Essay Composer/MathLive iframe integration smoke.
- Job `learning-http-api` lulus untuk HTTP API, concurrency, dan assessment lifecycle.
- Job `learning-browser-e2e` lulus untuk multi-role browser journeys.
- Job `learning-intelligence` lulus untuk evidence rules.
- Repository GitHub hanya memiliki branch `main`. Project Neon produksi hanya memiliki branch `main`; tidak ada branch tambahan yang dibuat.
- Deployment Vercel production untuk commit dokumentasi `d13be5da192c5182cd86cb326ef9c89f21773800` berstatus **READY**, dengan alias `https://lescadas.site`.
- Pemeriksaan Vercel runtime errors pada rentang 24 jam terakhir: **tidak ditemukan runtime errors**.
- Hasil tersebut memperbarui snapshot CI #680 di atas; tidak mengubah bukti historis pada bagian sebelumnya.

### Pembagian pekerjaan setelah finalisasi engineering

| Area | Tanggung jawab engineering (ChatGPT) — wajib diselesaikan sebelum serah terima | Tanggung jawab pemilik (Anda) — post-handoff, bukan blocker engineering |
|---|---|---|
| P0 Security/RLS | Menjaga migrasi, role runtime, actor context, inventaris route, test restricted-role, dan regression CI. CI #681 lulus. | Tidak ada tindakan teknis rutin yang perlu Anda lakukan untuk mengulang audit ini. |
| P1 Learning Player/Composer | Menjaga generator, runtime injection, hash, persistence contract, test browser/API, dan dokumentasi. CI #681 lulus. | Menguji keyboard/viewport pada Android Chrome dan iOS Safari; melakukan upload paket uji/produksi menggunakan sesi admin milik Anda untuk membuktikan alur akun nyata. |
| P2 Assessment/review | Menjaga kontrak jawaban, validasi server, lifecycle assessment, concurrency/idempotency, teacher review, dan test API. CI #681 lulus. | Menyetujui rubrik dan ambang mutu akademik bila fitur AI essay evaluator akan diaktifkan. |
| P3 Learning Intelligence | Menjaga evidence rules, backtest enam dimensi, konsistensi perhitungan, dan test regresi. CI #681 lulus untuk job intelligence. | Menilai apakah briefing guru dan laporan orang tua memenuhi kebutuhan operasional/akademik sebelum dipakai secara resmi. |
| P4 Multi-role journey | Menjaga test otomatis lintas role, API/browser journey, konsistensi data, dan regression CI. CI #681 lulus. | Menjalankan penerimaan akhir menggunakan akun admin/guru/siswa/orang tua nyata yang telah Anda siapkan. |
| P5 Materi | Menyediakan pipeline teknis, player, dan validasi paket; tidak memakai HTML legacy. | Persetujuan akademik dan produksi materi merupakan tanggung jawab tim materi/guru/pemilik produk. |

### Batas fitur AI Free Essay Evaluator

AI Free Essay Evaluator **belum diimplementasikan**. Ini bukan kegagalan CI dan bukan alasan menahan penyerahan fondasi CADAS Les yang sudah lulus tes otomatis. Sampai rubrik, benchmark, dan ambang false-acceptance/false-rejection disetujui, jawaban `long_text` tetap `needs_review` dan ditangani melalui review guru. Implementasi evaluator AI merupakan pengembangan fitur tersendiri yang memerlukan keputusan rubrik/ambang akademik dari pemilik produk; jangan mengaktifkan penilaian AI dengan rubrik rekaan atau memberi skor otomatis tanpa benchmark.

### Status penyerahan engineering

Pada commit ini, seluruh empat job CI #681 telah lulus, deployment produksi berstatus READY, inventaris branch sesuai kebijakan satu branch, dan tidak ada runtime error terdeteksi pada jendela pemeriksaan 24 jam. Dengan demikian, **paket engineering yang dapat diverifikasi secara otomatis sudah siap untuk penerimaan pemilik**. Tes perangkat fisik, upload dengan sesi admin nyata, dan persetujuan akademik dicatat sebagai penerimaan pasca-serah-terima, bukan blocker pekerjaan engineering. Jika penerimaan pemilik menemukan defect yang dapat direproduksi, defect tersebut kembali menjadi pekerjaan engineering dan harus diperbaiki dengan regression test.


## 41. IMPLEMENTASI AI FREE ESSAY EVALUATOR — 8 DESEMBER 2026

### Status

Implementasi engineering telah masuk ke `main`, tetapi **fitur belum diaktifkan dan belum dinyatakan lulus acceptance akademik**. Seluruh perubahan tetap menunggu persetujuan deployment.

### Komponen yang sudah diimplementasikan

1. Kontrak rubrik uraian `cadas.essay.rubric.v1` dengan enam dimensi:
   - `final_result`
   - `mathematical_steps`
   - `conceptual_reasoning`
   - `method_selection`
   - `error_localization`
   - `communication`
2. Input evaluator mendukung `cadas.free_essay.v1` (blok teks dan LaTeX berurutan) maupun jawaban teks biasa. Keyboard standar HP tetap dapat digunakan; MathLive bukan prasyarat untuk mengirim jawaban uraian.
3. Adapter Gemini Enterprise Vertex AI: Gemini 4 Neon sebagai model utama dengan `XHIGH`; Gemini 4 Carbon hanya sebagai challenger benchmark dengan `HIGH` (batas tertinggi yang didukung Carbon).
4. Penilaian server-side menghitung skor berbobot dari enam dimensi, memverifikasi kutipan evidence terhadap blok jawaban asli, tidak memakai confidence buatan model, dan mengalihkan jawaban ambigu, evidence tidak valid, reasoning invalid, atau critical error ke `needs_review`.
5. API submission telah dihubungkan dengan evaluator di luar transaksi database. Hasil AI dicatat sebagai assessment result baru (append-only), terikat ke pemilik submission dan versi rubrik.
6. Migration `0019_free_essay_ai_evaluator` menambahkan fungsi database terbatas untuk mengambil konteks rubrik privat dan mencatat hasil AI. Kedua fungsi dimiliki role `cadas_assessment_executor`; akses PUBLIC dicabut.
7. Composer siswa dapat menampilkan feedback penilaian awal. Antarmuka guru dapat melihat feedback, skor dimensi, dan kutipan evidence.
8. Benchmark harness tersedia melalui `npm run benchmark:essay`, termasuk pembandingan Neon dan sampel Carbon. Harness menolak dataset yang belum mencapai 500 variasi jawaban dan 30 soal unik serta memerlukan konfirmasi eksplisit sebelum membuat panggilan model berbayar.

### Gerbang aktivasi — tetap nonaktif

Environment berikut harus tetap `false`:
- `CADAS_AI_ESSAY_EVALUATION_ENABLED`
- `CADAS_AI_ESSAY_BENCHMARK_APPROVED`

Belum ada kredensial `GEMINI_API_KEY` atau `GOOGLE_CLOUD_PROJECT` pada environment Vercel proyek saat audit. Gemini 4 Neon/Carbon juga memerlukan akses Gemini Enterprise yang telah diverifikasi pada project dan region yang didukung. Tidak ada pemanggilan model nyata yang dilakukan dalam tahap ini.

### Pekerjaan lanjutan sebelum acceptance

1. Pemilik Google Cloud menyediakan project, API key/credential, billing, dan akses model Gemini 4 Enterprise.
2. Tim akademik menyediakan serta mengesahkan rubrik per soal dan gold labels untuk minimal 500 variasi dari minimal 30 soal.
3. Jalankan benchmark; target engineering awal adalah kesepakatan skor Neon minimal 95% dalam toleransi ±5% dari skor maksimum dan nol critical false acceptance. Hasil Carbon dan seluruh abstention harus ditinjau.
4. Guard aritmetika deterministik di sisi server sudah memeriksa persamaan numerik yang didukung (bilangan bulat/desimal, operasi dasar, tanda negatif, tanda kurung, perkalian implisit, dan pecahan LaTeX). Persamaan yang terbukti tidak setara memaksa status `needs_review` walaupun model mengusulkan skor. Ekspresi simbolik dengan variabel atau notasi di luar parser diberi status `unsupported`; parser ini belum menggantikan verifikasi aljabar simbolik penuh/Compute Engine.
5. Setelah hasil benchmark dan persetujuan akademik diterima, pemilik produk memberi persetujuan eksplisit untuk mengaktifkan dua environment gate dan melakukan deployment.

### Batas operasional

- Auto-deployment Git Vercel dijeda melalui `git.deploymentEnabled=false` pada `vercel.json`; durasi fungsi API dibatasi 60 detik untuk kebutuhan evaluasi sinkron.
- Tidak ada deployment Vercel baru sejak jeda diberlakukan.
- Branch GitHub tetap hanya `main`; tidak dibuat branch baru.
- Migration 0019 hanya ada di repository dan diuji pada PostgreSQL CI bersih. Neon production tidak disentuh.
- Fitur tidak boleh dianggap siap untuk siswa nyata sampai seluruh gerbang di atas lulus.


## 42. PRODUKSI MASSAL HTML5 — CADAS HTML5 PRODUCTION ENGINE

**Keputusan produk dan engineering — 9 Desember 2026**

### 42.1 Keputusan utama

CADAS menggunakan **generator HTML5 internal sebagai mesin produksi utama**. Jangan memindahkan seluruh produksi ke Lumi, H5P, eXeLearning, Adapt, atau authoring platform lain. Alat authoring eksternal boleh dipakai secara terbatas untuk prototipe/aktivitas khusus, tetapi hasilnya hanya boleh masuk CADAS setelah dikonversi ke kontrak canonical, melewati validator, dan lulus browser acceptance.

Alasan:
- CADAS sudah memiliki Learning Player, kontrak komunikasi iframe, penyimpanan progres, assessment API, dan generator yang harus tetap menjadi satu sistem terpadu.
- Format authoring eksternal tidak otomatis memenuhi kontrak CADAS, terutama feedback langsung setiap jawaban, koreksi pada soal yang sama, penyimpanan progres, submission idempotent, dan evidence learning.
- Mengganti mesin utama dengan platform authoring lain akan menambah pekerjaan integrasi, ketergantungan format, dan risiko ketidakcocokan.
- Bottleneck yang harus diselesaikan adalah kemampuan produksi batch, validasi otomatis, dan laporan kegagalan — bukan kebutuhan menulis HTML dari awal untuk setiap sesi.

### 42.2 Baseline repository yang sudah terverifikasi

Pada pemeriksaan repository `saintmi/cadas-cara-cerdas` branch `main`, ditemukan:
- Script `npm run material:generate` yang menjalankan `scripts/generate-material.ts`.
- Input menggunakan `docs/produksi/CANONICAL_LESSON_DATA.template.json` dan divalidasi melalui `validateCanonicalManifest` dari learning contract.
- Generator sudah menghasilkan HTML mandiri, menyematkan manifest JSON, menangani beberapa response type, mengirim event melalui `parent.postMessage()`, serta mendukung checkpoint/resume melalui bridge.
- Workflow `.github/workflows/ci.yml` sudah membuat paket sintetis, menjalankan generator, memeriksa signature/elemen HTML, menjalankan HTML di Chromium dalam iframe, dan melakukan build.
- `package.json` sudah menyediakan perintah `material:generate`.

**Batas baseline yang wajib diakui:** generator yang ada adalah fondasi, belum terbukti sebagai mass-production engine yang siap memproduksi seluruh kurikulum. Kode generator saat pemeriksaan menghasilkan kontrol jawaban dan mengirim submission ke parent; ia belum dengan sendirinya membuktikan seluruh pengalaman feedback langsung, evaluasi jawaban, koreksi pada item yang sama, penahanan navigasi, dan 100% corrected completion yang diwajibkan Bagian 42 sebelumnya. CI sintetis juga bukan bukti seluruh jenis materi akademik telah lulus. Jangan mengubah status menjadi PASS tanpa tes khusus untuk kontrak tersebut.

### 42.3 Arsitektur target produksi

Alur baku:

1. **Canonical lesson data** — sumber terstruktur per paket/sesi: identitas paket dan versi, kelas/level, kompetensi/tujuan, instruksi, materi/bacaan, soal, opsi, jawaban benar atau rubrik privat, pembahasan, misconception tags, tingkat kesulitan, dan metadata sumber.
2. **Schema and content validator** — memeriksa tipe data, field wajib, ID stabil/unik, relasi kompetensi, jumlah item, referensi aset, response type, kelengkapan kunci/rubrik, konsistensi instruksi, dan larangan memasukkan kunci privat ke HTML siswa.
3. **Template renderer** — satu renderer deterministik dengan komponen/tema terversi. Data berbeda menghasilkan konten berbeda tanpa menyalin atau mengedit HTML manual.
4. **Runtime integration** — menggunakan kontrak CADAS Player dan bridge yang sudah ada; tidak boleh membuat protokol kedua.
5. **Static package validation** — HTML parse, manifest, CSP/security checks, asset references, ukuran file, link/media, accessibility dasar, dan pemeriksaan bahwa jawaban/rubrik privat tidak terekspos.
6. **Browser acceptance** — Chromium headless menjalankan skenario tiap response type dan alur siswa, termasuk viewport ponsel, reload/resume, submit, retry, feedback, koreksi, serta pencegahan lanjut sebelum syarat item terpenuhi.
7. **Batch report** — menghasilkan ringkasan jumlah input, sukses, gagal, kategori error, versi generator/template/schema, SHA/hash output, dan daftar item untuk diperbaiki. Satu paket gagal tidak boleh menggagalkan publikasi paket lain yang lulus, tetapi batch tidak boleh dinyatakan seluruhnya PASS jika ada paket gagal.
8. **Release/publish gate** — hanya paket dengan seluruh pemeriksaan wajib PASS yang boleh dipublikasikan; versi yang sudah diterbitkan immutable dan dapat ditelusuri kembali ke input dan versi generator.

### 42.4 Bentuk batch dan operasi

- Satu input canonical per paket/sesi atau satu batch index yang menunjuk ke sejumlah file canonical.
- CLI mendukung mode `single`, `batch`, `validate-only`, dan `report`; opsi aktual harus terdokumentasi dan dites.
- Batch bersifat reproducible: input dan versi toolchain yang sama harus menghasilkan output/hash yang sama, kecuali field build metadata yang secara eksplisit dikecualikan.
- Kegagalan dicatat per paket dengan exit code batch non-zero jika ada paket gagal.
- Batch dapat dilanjutkan tanpa mengulang paket yang sudah lulus dan hash input/output-nya tidak berubah.
- Produksi awal harus dibatasi ke satu pilot H01 yang representatif, mencakup semua response type yang benar-benar digunakan; setelah pilot lulus, barulah produksi per batch kurikulum.
- Jangan mengarang atau mengisi otomatis konten akademik, kunci, rubrik, atau pembahasan yang belum disetujui. Generator mengemas konten canonical; generator bukan otoritas kebenaran akademik.

### 42.5 Quality gates minimum per paket

Setiap paket wajib melewati:

| Gate | Pemeriksaan | Kriteria |
|---|---|---|
| G1 — Schema | Canonical manifest | Schema valid, field wajib lengkap, ID unik/stabil, versi dikenali |
| G2 — Academic integrity | Soal, kunci, rubrik, pembahasan | Konsisten; sumber dan persetujuan akademik tercatat; kunci privat tidak masuk HTML siswa |
| G3 — HTML integrity | Struktur dan aset | HTML valid, aset tersedia, tidak ada script/error yang tidak diizinkan |
| G4 — CADAS bridge | Init, checkpoint, submission, completion | Pesan valid, origin/source tervalidasi parent, idempotency dan persistence terjaga |
| G5 — Immediate feedback | Setiap jawaban | Status jawaban tampil langsung; tidak menunggu akhir sesi |
| G6 — Same-item correction | Jawaban salah/tidak lengkap | Siswa tetap pada soal yang sama, menerima intervensi, mencoba ulang, dan tidak bisa melewati item wajib sebelum state memenuhi aturan |
| G7 — Completion | Semua item wajib | Corrected completion tercapai sesuai kontrak; first-attempt score tetap disimpan terpisah |
| G8 — Resume/reliability | Reload, reconnect, retry | Draft dan state pulih; submission tidak ganda; tidak ada jawaban hilang |
| G9 — Responsive/browser | Ponsel dan desktop | Layout/interaction berfungsi pada viewport target; Chromium CI dan post-handoff device test dibedakan |
| G10 — Security/privacy | Payload dan runtime | Tidak ada secret/kunci privat, unsafe HTML injection, bridge liar, atau akses lintas sesi |

Gate G5–G7 wajib menjadi regression test khusus. Pemeriksaan keberadaan string/DOM saja tidak cukup untuk menyatakan perilaku belajar telah lulus.

### 42.6 Pembagian peran aplikasi dan alat

- **CADAS generator internal:** mesin utama untuk batch, versioning, rendering, validasi, dan pelaporan.
- **GitHub + GitHub Actions:** version control, reproducible build, automated tests, artifact/report, dan release gate.
- **Chromium/Playwright:** browser automation untuk seluruh paket dan skenario yang didefinisikan.
- **ChatGPT/Codex:** membantu mengembangkan generator, membuat test, meninjau kegagalan, dan memperbaiki kode dalam repository yang terhubung. Akses konektor GitHub biasa tidak boleh disamakan dengan kemampuan menjalankan seluruh browser lokal atau perangkat fisik.
- **Lumi/H5P atau eXeLearning:** alat opsional untuk authoring/prototipe tertentu, bukan dependensi runtime dan bukan jalur produksi wajib. Hasilnya harus diadaptasi ke canonical schema; jika tidak bisa memenuhi bridge dan feedback contract CADAS, jangan dipakai untuk paket siswa.
- **Guru/tim akademik:** menyetujui kebenaran materi, sumber, kunci, rubrik, dan kualitas pembahasan. Ini bukan pekerjaan yang dapat digantikan oleh HTML validator.

### 42.7 Acceptance untuk menyatakan mass-production engine siap

Mass-production engine baru dinyatakan siap setelah:
1. Batch fixture sintetis mencakup semua response type yang didukung.
2. Batch dapat menghasilkan banyak paket dalam satu invocation dan menghasilkan report yang dapat dibaca.
3. Paket invalid ditolak dengan alasan per paket; paket valid lain tetap diproses.
4. Re-run atas input yang sama reproducible dan tidak menggandakan output publikasi.
5. Browser tests membuktikan immediate feedback, same-item correction, resume, submission, dan corrected completion.
6. Kunci/rubrik privat tidak ditemukan dalam HTML final maupun asset publik.
7. Full CI lulus pada commit yang sama.
8. Satu batch H01 materi akademik yang disetujui melewati semua gate dan diverifikasi guru sebelum batch kurikulum berikutnya.

Tidak ada target jumlah file per menit yang boleh ditetapkan sebelum pengukuran benchmark nyata. Ukur throughput, durasi per paket, tingkat kegagalan, dan biaya operasional dari batch fixture, lalu tentukan kapasitas produksi berdasarkan hasil tersebut.

---

## 43. FINAL EXECUTION PLAN — CADAS HTML5 MASS PRODUCTION

**Status rencana:** siap dieksekusi bertahap pada branch `main`; bukan klaim bahwa implementasi mass-production telah selesai.

### 43.1 Prinsip eksekusi

- Satu branch saja: `main`. Jangan membuat branch Git atau branch Neon tambahan.
- Kerjakan berurutan dalam satu rangkaian maraton; paralelkan hanya pekerjaan yang tidak mengubah file atau kontrak yang sama.
- Jangan mengulang fitur yang sudah terbukti lulus CI. Mulai dari baseline source dan test yang ada.
- Setiap defect harus diperbaiki bersama regression test.
- Jangan deploy ke production atau mengubah database production untuk pekerjaan generator ini tanpa persetujuan eksplisit dan kebutuhan yang terbukti.
- Jangan memulai produksi massal konten siswa sebelum H01 pilot lulus.
- Pekerjaan owner berupa persetujuan akademik dan uji perangkat nyata dicatat sebagai post-handoff, bukan blocker engineering. Namun materi yang memerlukan keputusan akademik tidak boleh dipublikasikan tanpa persetujuan tersebut.

### 43.2 Urutan kerja engineering

| Urutan | Pekerjaan engineering | Output / acceptance |
|---|---|---|
| E0 | Audit source generator, learning contract, Player bridge, template, dan seluruh CI test saat ini | Gap matrix berbasis file/test; tandai reuse, defect, dan belum diuji |
| E1 | Tetapkan/rapikan canonical lesson schema dan batch manifest | Schema berversi, contoh fixture, validasi kunci privat |
| E2 | Tingkatkan CLI generator dari single-file ke batch | Single/batch/validate-only/report, error isolation, deterministic output |
| E3 | Buat template/component contract terversi | Renderer konsisten; konten tidak ditulis sebagai HTML manual |
| E4 | Tutup integrasi runtime | Immediate feedback, same-item correction, persistence, retry, completion; tetap satu bridge |
| E5 | Buat paket test matrix per response type | Fixture valid/invalid, boundary, malformed, missing key/rubric, media, long text |
| E6 | Otomasi HTML/static/security validation | Report per paket dan batch; tidak ada kebocoran jawaban/rubrik |
| E7 | Otomasi Chromium/Playwright untuk batch | Uji viewport, item interaction, correction loop, resume, offline/reconnect bila didukung, dan submission |
| E8 | CI release gate dan artifact | CI memproduksi paket/report; fail jika ada gate wajib gagal |
| E9 | H01 technical + academic pilot | Satu batch representatif disetujui, browser pass, diperiksa guru |
| E10 | Benchmark throughput dan produksi bertahap | Ukur kapasitas nyata; lanjutkan batch berikut setelah pilot diterima |

### 43.3 Pembagian tanggung jawab

**Engineering (ChatGPT/Codex) — dikerjakan sebelum meminta tindakan owner:**
- Audit dan perubahan source generator serta schema.
- CLI batch, template renderer, validator, browser tests, CI workflow.
- Perbaikan seluruh test failure yang dapat direproduksi.
- Dokumentasi penggunaan dan report batch di repository.
- Menyediakan contoh batch sintetis dan hasil benchmark.
- Menyiapkan H01 package pipeline tanpa mengarang konten akademik.

**Owner/tim akademik — setelah paket teknis siap:**
- Menyediakan atau menyetujui sumber, tujuan kompetensi, soal, kunci, rubrik, dan pembahasan H01.
- Memeriksa kualitas akademik hasil H01 dan memberi keputusan terima/revisi.
- Melakukan post-handoff check Android Chrome/iOS Safari dan upload menggunakan akun admin riil.
- Memberi persetujuan eksplisit sebelum publikasi materi produksi atau deployment yang berdampak ke siswa.

Tidak meminta owner melakukan audit source, menulis validator, atau memperbaiki kegagalan CI yang dapat dikerjakan engineering.

### 43.4 Definition of Done untuk sesi engineering ini

Sesi engineering dianggap selesai untuk diserahkan jika:
- Generator batch bekerja dan dapat diulang.
- Static/schema/security/browser gates terhubung dalam CI.
- Immediate feedback dan same-item correction benar-benar dibuktikan dengan test interaksi, bukan sekadar klaim dokumentasi.
- Semua response type yang didukung memiliki fixture.
- Output memiliki manifest, version/hash, dan report yang dapat diaudit.
- Paket gagal tidak dapat dipublikasikan.
- Full CI lulus pada SHA final.
- Dokumen utama dan instruksi batch diperbarui.
- Daftar tindakan owner hanya berisi keputusan akademik dan pemeriksaan perangkat/akun riil.

**Batas klaim:** lulusnya engineering pipeline tidak berarti seluruh materi akademik sudah dibuat, disetujui, atau dipublikasikan. Itu tahap produksi konten setelah mesin siap.

### 43.5 Keputusan yang mengikat

- Generator internal CADAS adalah pilihan utama; authoring tool eksternal bersifat opsional.
- Tidak ada migrasi total ke H5P/Lumi/Adapt.
- Tidak ada HTML manual per sesi sebagai jalur produksi reguler.
- Tidak ada produksi massal sebelum H01 pilot lulus.
- Tidak ada branch tambahan, Neon branch tambahan, atau perubahan production DB untuk kebutuhan ini.
- Satu dokumen ini tetap menjadi sumber kebenaran; README hanya indeks dan governance.



## 44. EXECUTION LOG — HTML5 MASS PRODUCTION (9 DECEMBER 2026)

### 44.1 Delivered in repository

Implemented on `main`:
- `scripts/generate-material-batch.ts`: concurrent batch runner with configurable concurrency 1–8, canonical validation before generation, per-package error isolation, SHA-256 input/output fingerprints, temporary output followed by atomic rename, report JSON, and unchanged-output skip on rerun.
- `package.json`: `material:generate:batch` command.
- `.github/workflows/ci.yml`: synthetic batch acceptance with two valid packages and one intentionally invalid package; verifies successful packages survive an invalid neighbor, failed package is not emitted, per-package report totals are correct, and rerun identifies unchanged outputs.

### 44.2 CI evidence

Workflow run **#748** completed with conclusion **SUCCESS** on commit `e5a317265e3db489e36207511949dd549a060a96`.
All four jobs passed:
- `validate` — PASS, including typecheck, security audit, single-package generation, batch generation acceptance, Chromium player smoke, and production build.
- `learning-intelligence` — PASS.
- `learning-http-api` — PASS.
- `learning-browser-e2e` — PASS.

Earlier runs #745–#747 also passed on their respective intermediate commits; release evidence for the batch CI addition is run #748 on the exact commit above.

### 44.3 Remaining engineering gaps — do not mark complete

The batch runner is implemented, but the full mass-production engine is **not yet complete**:
1. The generator's current HTML runtime sends submissions to the parent but does not yet consume and render deterministic/AI assessment results as item-level feedback.
2. The React Learning Player currently forwards `aiEvaluation` only; deterministic assessment results are not yet consistently forwarded to the iframe.
3. The `session.completed` event handler currently changes session status to `submitted` without checking that every required question's latest assessment outcome is `correct`. The server-side completion gate is therefore not yet enforcing corrected completion.
4. Browser acceptance currently proves bridge initialization, submission payload, checkpoint/resume, and completion messaging; it does not yet prove the full immediate-feedback and same-item correction loop.
5. H01 preview QA still records the artifact as a standalone preview, not a connected production learning package. The canonical H01 academic source is a foundation/blueprint and explicitly requires final material, answer key/rubric in private storage, and academic review.
6. H01's production origin/hosting decision and real-device acceptance remain separate from synthetic CI. Do not weaken origin validation to bypass this.

### 44.4 Next execution sequence

Continue in this order:
- E4a: forward every persisted assessment result (deterministic and AI) from React parent to the trusted iframe origin.
- E4b: render immediate item-level result in generated HTML; allow same-item correction/retry; preserve append-only attempts.
- E4c: persist assessment state in session resume data and restore it on reload.
- E4d: enforce required-item corrected completion on the server before accepting `session.completed`; add HTTP/API regression tests for incomplete, incorrect, needs-review, and all-correct cases.
- E4e: browser-test the entire feedback/correction/next-item lifecycle for all supported response types.
- E5–E8: expand batch fixtures, static/security validation, reports, and CI release gates.
- E9: H01 academic pilot after approved content and private rubrics are supplied; verify real content origin and device behavior.
- E10: benchmark throughput only after the above gates pass.

The batch runner is a completed engineering increment, not permission to publish student content. Continue to use the latest main commit and do not create another branch.



### 44.5 Runtime feedback and completion gate — implementation added, CI pending

Changes committed to the single `main` branch after the #748 baseline:

- `src/App.tsx`: the trusted iframe now receives both deterministic `assessment` and optional `aiEvaluation` for each persisted submission, rather than forwarding only AI evaluation.
- `scripts/generate-material.ts`: generated question cards include an accessible per-item feedback region. Assessment outcomes are rendered immediately; incorrect, partially correct, unverified, and needs-review outcomes remain retryable on the same item. Correct outcomes are retained as corrected item state. Resume initialization restores each answer's latest assessment result.
- `api-handlers/learning/session.ts`: resume payload now includes the latest assessment record for each submission.
- `api-handlers/learning/events.ts`: `session.completed` is rejected with HTTP 409 and the list of unresolved required question IDs unless every required item has a latest correct assessment or an explicit teacher confirmation/correction. The completion event may finalize a session in `assessed` state after teacher adjudication; ordinary events remain restricted to `in_progress`.
- `scripts/ci-player-browser-smoke.mjs`: adds Chromium checks for immediate feedback, a same-item retry, and corrected feedback.
- `scripts/ci-http-api-smoke.ts`: adds HTTP checks that partial and needs-review required items block completion, and that teacher-adjudicated required items allow completion.

**Important verification status:** these changes are committed, but the GitHub Actions run lookup for the latest commit returned no workflow run and no status checks. Therefore this increment is **not yet CI-verified** and must not be described as PASS. The previous #748 result applies only to its recorded code SHA. No production deployment or production database change was made.

**Remaining before engineering handoff:** obtain a full CI run on the current `main` SHA; fix any failures; expand the browser matrix across all supported response types and actual offline/reconnect behavior; complete static/security/package gates and batch reports; then run the H01 technical pilot after academic content and private rubrics are approved. H01 real-device checks remain owner-side acceptance after engineering passes.


### 44.6 CI follow-up — Chromium retry test locator corrected

- Run #760 on commit `bde74ed`: database migration and RLS checks, HTTP API tests, browser E2E job, Learning Intelligence, batch generator, and typecheck passed. The `validate` job failed only at the new generated-player Chromium retry step.
- Log diagnosis: the test stored a locator already narrowed to the first radio input, then attempted `.nth(1)` on that single-element locator. The synthetic single-choice question correctly has two options (A and B); the test locator, not the player fixture, was wrong.
- Commit `337b3ab516fc266aa3f552dc871fbd526cc4509d` corrects the locator to cover all radio inputs, uses `.first()` for the initial answer and `.nth(1)` for the alternate retry answer.
- CI run #761 was created for this correction. At documentation time it was still running; no PASS claim is made until all jobs finish successfully.
- Branch audit still shows only `main`. No production deployment or production database migration was performed.


### 44.7 Standard response-type browser matrix — added, CI pending

After run #761 passed, the browser acceptance suite was expanded to exercise each standard response type through a real iframe and verify the exact submission payload: single choice, multiple choice, short text, numeric, boolean, matching, and ordering. The Free Essay Composer/long-text path remains covered by its separate integration smoke because it has a distinct composer protocol.

The new matrix is synthetic and verifies renderer/control-to-bridge serialization, not academic correctness or AI scoring. The next CI run must pass on the exact resulting commit before this increment is accepted. Offline/reconnect, generated-HTML security scanning, batch release gating, and H01 pilot remain outstanding. No production deployment or production database change is authorized by this work.

- Follow-up correction before acceptance: the ordering fixture's textarea input was changed to contain an actual newline, matching the generator's line-based ordering parser. The first matrix CI run is still in progress; its result must be checked separately from the corrected commit's run.

### 44.8 Hash-based CSP for generated HTML — implementation added, CI pending

The HTML5 generator now emits a restrictive Content Security Policy using SHA-256 hashes calculated from the exact trusted inline runtime and stylesheet bytes. The generated policy sets `default-src 'none'`, allows only the hashed inline runtime and stylesheet, restricts `frame-src` to the privacy-enhanced YouTube origin, and disables object sources, base URI changes, and form submissions. No unsafe-inline or unsafe-eval exception is introduced.

The static HTML validator now requires the CSP meta policy and independently recomputes both hashes from the generated HTML. A mismatch fails validation. This is a meta-delivered policy for the generated document; it does not replace response-header controls such as `frame-ancestors`, nor does it prove hosting-origin isolation or production HTTP security headers.

CI #773 and #774 exposed a validator parsing defect: the CSP meta content was truncated at the single quotes used inside CSP directives. Commit 2ed1d717346625b4108f2c7ae228340abc524cba changed the parser to read the complete double-quoted attribute and validate directive tokens independently. CI #775 passed all four jobs on that exact SHA. The generated player browser smoke and separate MathLive integration smoke passed there; the full policy still requires deployed-origin header verification before release.

Offline/reconnect has now been tested for an already-open, authorized session: CI #785 takes Chromium offline, queues a checkpoint from the learning iframe, restores connectivity, and verifies that the queue drains and the authoritative session API returns the persisted draft. This proves best-effort checkpoint replay for that path only. Offline reload/resume, storage quota failure, browser/device eviction, and multi-device conflict resolution remain unproven; do not describe the platform as fully offline-capable.


### 44.9 Offline/reconnect browser acceptance — PASS for loaded-session checkpoint replay

A real application-level browser journey is now part of the authenticated P4 browser harness. It opens the assigned learning player, sends a checkpoint from the cross-origin learning iframe while Chromium is offline, verifies the session-scoped localStorage outbox, restores connectivity, waits for the queue to drain, and reads the authoritative session API to prove the draft was persisted. The test uses disposable CI PostgreSQL fixtures and does not touch production data. CI #785 passed all four jobs on SHA 21faa5c3310a530fe67f864ac000c07426f5e3e9.

The first attempts found and corrected test-harness issues:
- The Playwright test file is TypeScript-checked under the server tsconfig, so browser-side expressions are passed as Playwright string expressions and inferred callback parameters are explicitly typed.
- The synthetic iframe now posts the actual CADAS_CHECKPOINT message to its parent; a previous fixture version listened for a parent message that the test never sent.
- The offline API route abort is scoped to /api/learning/*; assignment creation and authentication remain online.

The tested loaded-session checkpoint replay is PASS on the SHA above. This does not prove offline reload/resume, browser storage eviction recovery, quota exhaustion recovery, offline login, or multi-device conflict resolution. Those remain distinct acceptance cases.

### 44.10 Vercel security configuration regression test — PASS in CI

A repository test now checks the committed vercel.json security-header configuration for CSP restrictions, frame-ancestors none, MIME sniffing protection, referrer policy, clickjacking protection, camera/microphone/geolocation restrictions, MathLive static-asset cross-origin loading policy, and the authenticated API dispatcher rewrite. It passed in the validate job of CI #785 on SHA 21faa5c3310a530fe67f864ac000c07426f5e3e9.

This is a configuration regression test, not proof of headers on the live domain. The current Vercel production deployment inspected during this pass still points to an older commit (d13be5da192c5182cd86cb326ef9c89f21773800), while the current source candidate is newer. Do not claim the current security headers are live until an authorized deployment and deployed-response verification are completed.

### 44.11 H01 source audit and release boundary

The Library copy of CADAS_Kelas4_Semester1_Bab1_H01_Misi_Kurir_Angka.html was reopened and inspected. It is a 7-screen standalone prototype; its script stores progress under cadas-h01-prototype-v1 in browser localStorage and explicitly states that it does not send student data to the CADAS backend. Its exit check uses 5.608.

The production handoff inventory identifies a Canva candidate containing a 5.074 practice slide while the supplied HTML/script/video materials use 5.608. This source-version/content discrepancy must be resolved before freezing canonical lesson data. The existing video master is silent; the muxed MP4 is only a candidate until full narration listening and academic/technical review are complete. No YouTube URL or release approval exists.

Engineering may prepare the backend integration contract and test harness, but must not silently convert the prototype into an approved production package or invent the missing approval. Owner/academic acceptance after engineering handoff is not an engineering CI blocker.


### 44.12 CADAS production database and migration ledger — read-only verification

The CADAS production Neon project is cadas-matematika (project ID dark-silence-00178421), branch main (br-misty-snow-bicc290w). The project currently has exactly one branch. This is distinct from the FRTS Neon project super-dew-05104749; do not use the FRTS project when inspecting or changing CADAS.

Read-only inspection of the CADAS production branch on 9 December 2026 confirmed:
- Schema cadas exists with 31 base tables.
- All 31 cadas tables have both ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY.
- The restricted cadas_app_runtime role exists and is NOSUPERUSER/NOBYPASSRLS with login enabled.
- The CADAS migration ledger currently ends at 0018_monotonic_teacher_review_sequence.
- Migrations 0019_free_essay_ai_evaluator and 0020_teacher_adjudicated_session_completion are present in the repository and pass clean-PostgreSQL CI migration tests, but are not yet applied to production.

No production migration, role change, or data mutation was performed in this audit. Apply migrations 0019–0020 only after the release decision, backup/compatibility checks, and explicit production-migration approval. The repository branch audit also confirms GitHub has only main.

### 44.13 Current CI candidate and deployment separation

CI #785 completed SUCCESS with all four jobs PASS on SHA 21faa5c3310a530fe67f864ac000c07426f5e3e9:
- validate
- learning-intelligence
- learning-http-api
- learning-browser-e2e

This run includes typecheck, clean-PostgreSQL migrations and RLS proofs, dependency audits, generator/static HTML/CSP validation, Vercel security-config regression checks, batch generator isolation, standard response-type matrix, generated player Chromium checks, MathLive integration smoke, HTTP assessment lifecycle, multi-role browser journeys, and loaded-session offline checkpoint replay.

The Vercel production deployment still points to commit d13be5da192c5182cd86cb326ef9c89f21773800, not this CI candidate. The Vercel project has Git deployments disabled. Therefore a green CI run does not mean the new code or security headers are live. No production deployment was made.


### 44.14 Parallel production-readiness pass — 9 December 2026

Read-only production verification and safe configuration cleanup completed:

- GitHub repository `saintmi/cadas-cara-cerdas` has only the `main` branch. The current main head is `7614afbe8d0f4e5bf0545ce14de360896b72b67e`; CI #786 completed successfully with all four jobs (`validate`, `learning-intelligence`, `learning-http-api`, `learning-browser-e2e`) passing.
- Production Neon project `dark-silence-00178421`, branch `br-misty-snow-bicc290w`, still has only `main`. All 31 `cadas` base tables have ENABLE and FORCE ROW LEVEL SECURITY. A direct read-only connection as `cadas_app_runtime` confirmed NOSUPERUSER/NOBYPASSRLS, zero visible `app_users` rows without actor context, no DELETE privilege, and no membership in the assessment-executor or RLS-guard roles.
- Application API handlers were inspected for privileged database-pool use. Auth uses the owner pool only for Better Auth's `auth` schema; actor resolution and application data routes use the restricted runtime connection / `withActor`. Package upload performs role validation and Blob storage without writing `cadas.*` rows.
- The production migration ledger remains at `0018_monotonic_teacher_review_sequence`. Migrations `0019_free_essay_ai_evaluator` and `0020_teacher_adjudicated_session_completion` exist in the repository and are included in clean-PostgreSQL CI tests, but are not applied to production.
- Neon lists one manual snapshot, `pre-cadas-migrations-0013-0018-2026-12-08`, and no automatic snapshot schedule. Creating a current pre-migration snapshot was rejected with `snapshots limit exceeded`. The existing snapshot was not deleted; no production migration was run.
- Vercel's latest production deployment is READY but still points to `d13be5da192c5182cd86cb326ef9c89f21773800`, not the current main/CI candidate. Git deployments are disabled. No production deployment was made; live-origin security-header verification remains outstanding because the domain response was not accessible to the audit client.
- The evaluator provider was subsequently changed from Vertex AI to Gemini Developer API, which does **not** require a shared `GOOGLE_CLOUD_PROJECT` or `GOOGLE_CLOUD_LOCATION`. Vercel environment metadata showed numbered key variable names `GOOGLE_API_KEY_1` through `_50` targeting production; this metadata does not prove that secret values are populated, valid, or usable. No live provider preflight has been completed. The two essay-evaluation gates remain `false` pending provider verification, a held-out benchmark, and academic approval. The one-time `CADAS_BOOTSTRAP_ADMIN_PASSWORD` value was blanked after verifying one active `super_admin` account. These environment changes take effect on the next deployment.
- Offline browser acceptance proves checkpoint queue/replay for an already-open authorized session only. Offline reload/resume, storage quota/eviction recovery, and multi-device conflict resolution remain separate acceptance gaps.

No production data was modified. The only production-side change in this pass was safe Vercel environment cleanup/feature-gate hardening. Next required owner action: resolve Neon snapshot capacity (or approve a separately verified backup mechanism) and provide the correct Google Cloud project ID before any evaluator activation.

---

# 27. GEMINI PROVIDER CONFIGURATION — FREE ESSAY EVALUATOR

## 27.1 Provider selection

Free Essay Evaluator menggunakan **Gemini Developer API** melalui endpoint:

`https://generativelanguage.googleapis.com/v1beta/models/{MODEL_ID}:generateContent`

Provider ini dipilih agar setiap API key dapat membawa identitas project Google Cloud asalnya sendiri. Request tidak dipasangkan ke satu `GOOGLE_CLOUD_PROJECT` atau `GOOGLE_CLOUD_LOCATION` bersama seperti pola Vertex AI resource URL. Kuota, billing, akses model, dan pembatasan tetap mengikuti project serta jenis key yang digunakan.

Jangan mencampur key Gemini Developer API dengan endpoint Vertex AI. Jika kelak CADAS menggunakan Vertex AI, implementasikan provider terpisah dengan konfigurasi project/location dan autentikasi Vertex AI yang eksplisit.

## 27.2 Multi-project key pool

Konfigurasi mendukung sampai 50 key bernomor:

- `GOOGLE_API_KEY_1` sampai `GOOGLE_API_KEY_50`, atau
- `GEMINI_API_KEY_1` sampai `GEMINI_API_KEY_50`.

Untuk kompatibilitas, satu key tunggal juga dapat menggunakan `GEMINI_API_KEY` atau `GOOGLE_API_KEY`. Jika pool bernomor tersedia, pool tersebut diprioritaskan. Jangan menyimpan secret dalam repository, log, laporan benchmark, atau data jawaban siswa.

Setiap key dapat berasal dari project berbeda. Key pool merotasi key saat menerima penolakan autentikasi/otorisasi atau rate limit (HTTP 401, 403, 429). Rotasi tidak menjamin kuota tak terbatas: setiap project tetap tunduk pada limit, billing, kebijakan, dan ketersediaan modelnya sendiri. Pastikan key dibuat untuk Gemini API dan restriction-nya mengizinkan Generative Language API.

## 27.3 Model selection

- Primary evaluator: `gemini-4-neon`.
- Benchmark challenger: `gemini-4-carbon`, hanya melalui entry point benchmark eksplisit; tidak dipanggil otomatis untuk setiap siswa.
- `gemini-4-hydrogen` dapat dievaluasi sebagai kandidat efisiensi melalui benchmark terpisah, bukan diganti otomatis tanpa hasil uji.

Model dan ketersediaannya harus diverifikasi ulang terhadap dokumentasi Google sebelum perubahan konfigurasi produksi. Nama model yang tersedia tidak otomatis membuktikan kualitas akademik atau kelayakan penilaian CADAS.

## 27.4 Production safety

`CADAS_AI_ESSAY_EVALUATION_ENABLED` dan `CADAS_AI_ESSAY_BENCHMARK_APPROVED` harus tetap `false` sampai:
1. Key pool diuji tanpa menampilkan atau mengekspor secret.
2. Endpoint dan model berhasil dipanggil dari lingkungan server.
3. Benchmark held-out memenuhi ambang penerimaan yang ditetapkan.
4. False acceptance untuk jawaban kritis memenuhi batas nol.
5. Tim akademik menyetujui hasil dan rubrik.
6. Guru tetap menjadi pemutus akhir untuk kasus yang memerlukan review.

Perubahan provider ini tidak mengaktifkan evaluator di produksi dan tidak mengubah keputusan akademik atau rubrik.


### 44.15 Free Essay Evaluator provider and benchmark status — 9 December 2026

- The active implementation uses the Gemini Developer API `generateContent` endpoint with a numbered multi-project key pool. A shared `GOOGLE_CLOUD_PROJECT` / `GOOGLE_CLOUD_LOCATION` is not part of this provider configuration.
- Model configuration documented in the benchmark plan: `gemini-4-neon` is the primary candidate at thinking level `XHIGH`; `gemini-4-carbon` is the challenger at `HIGH`. Do not configure Carbon with `XHIGH`, and do not use the legacy `thinkingBudget` parameter for Gemini 4.
- CI #791 passed all four jobs on commit `586f2514f15fb38351c050fb00cbe6933317af6e`. The Gemini Developer API benchmark documentation update is commit `c4dd6d33aebb9e384b355ba88304a50715a5d5f3`; CI #792 completed SUCCESS with all four jobs passing: `validate`, `learning-intelligence`, `learning-browser-e2e`, and `learning-http-api`.
- CI validates repository code and test fixtures; it does not establish that production API key secret values are valid, that Gemini requests succeed, or that model outputs meet academic standards. No live key/model preflight was performed in this pass.
- The required held-out gold dataset and approved labels/rubrics are not present in the repository. The benchmark specification requires a pilot corpus of at least 30–50 questions and 500 student-answer variants, with held-out evaluation; the Carbon challenger sample has its own minimum of 100. Synthetic-only fixtures cannot substitute for authentic/de-identified student work and academic gold labels.
- Therefore `CADAS_AI_ESSAY_EVALUATION_ENABLED=false` and `CADAS_AI_ESSAY_BENCHMARK_APPROVED=false` must remain in force. No production deployment, evaluator activation, or production database migration is authorized by this status update.
- Next engineering-safe step: provide a server-side, secret-redacting preflight runner that reports only key slot, model, HTTP status/category, and latency; then execute it in an authorized environment. Benchmark scoring and release approval remain contingent on the approved dataset and academic review.


# ADDENDUM RELEASE 2026-12-09 — LARANGAN HTML LEGACY

## Keputusan wajib sebelum publikasi

1. **HTML lama dilarang digunakan kembali.** File HTML yang dibuat oleh generator/template versi terdahulu tidak boleh dipakai sebagai materi siswa, fallback, salinan deploy, atau sumber paket baru.
2. Semua paket siswa untuk release baru wajib dibuat ulang dari sumber materi kanonis menggunakan generator dan template yang ditetapkan pada commit release final.
3. Paket hasil regenerasi wajib memiliki identitas versi, manifest kanonis, metadata paket, serta status review/approval yang dapat ditelusuri. Paket tidak boleh dipublikasikan hanya karena file HTML berhasil dibuat.
4. Setiap HTML baru wajib melewati validasi statis dan keamanan, termasuk tidak membocorkan answer key, validitas CSP hash, larangan script eksternal/event handler inline, serta batas iframe yang diizinkan.
5. Uji browser wajib membuktikan penyimpanan dan pemulihan progres, pengumpulan jawaban, feedback, completion, serta ekspor hasil yang menjadi bagian dari spesifikasi paket.
6. HTML lama harus dikarantina dari jalur publikasi. Jika paket lama belum mempunyai sumber kanonis yang dapat diregenerasi dan divalidasi, paket tersebut **tidak boleh dipublikasikan** sampai sumbernya dipulihkan dan HTML baru dibuat.
7. Release artifact harus mencatat commit generator, versi template, package/version ID, hash file HTML, hasil validator, dan persetujuan akademik. Hash HTML yang dipublikasikan harus cocok dengan artifact yang lulus pengujian.

## Gate larangan HTML lama

Release dinyatakan gagal apabila salah satu kondisi berikut terjadi:
- artifact publikasi berasal dari HTML lama;
- paket tidak dapat ditautkan ke sumber kanonis dan versi generator/template;
- validator atau browser acceptance belum lulus pada artifact yang sama dengan artifact publikasi;
- terdapat fallback diam-diam ke HTML lama saat generator, storage, atau jaringan gagal.

Jika paket baru belum tersedia, sistem harus menampilkan status belum tersedia/menunggu regenerasi; jangan menyajikan HTML lama sebagai pengganti.

## Dampak operasional

Larangan ini berlaku untuk seluruh mata pelajaran, kelas, paket reguler, TKA, latihan lanjutan, preview, dan materi yang diunggah guru. HTML historis boleh dipertahankan hanya sebagai arsip non-publik untuk audit; tidak boleh dijalankan oleh siswa atau diikutkan ke deployment produksi.
