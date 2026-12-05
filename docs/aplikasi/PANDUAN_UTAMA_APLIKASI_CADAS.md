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
