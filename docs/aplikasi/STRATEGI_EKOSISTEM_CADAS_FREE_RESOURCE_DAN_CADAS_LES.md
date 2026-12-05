# Strategi Ekosistem CADAS Free Resource dan CADAS Les

**Status:** Dokumen strategi dan arah pengembangan masa depan  
**Tanggal:** 6 Desember 2026  
**Repositori:** `saintmi/cadas-cara-cerdas`  
**Kategori:** Dokumentasi aplikasi dan strategi produk

---

## 1. Tujuan dokumen

Dokumen ini merangkum gagasan pengembangan ekosistem CADAS yang terdiri atas dua produk:

1. **CADAS Free Resource** — platform sumber daya pendidikan gratis bagi guru.
2. **CADAS Les** — platform dan layanan les CADAS untuk siswa dan orang tua.

Dokumen ini berfungsi sebagai catatan strategi agar gagasan pengembangan ekosistem tidak hilang atau tercampur dengan pekerjaan aplikasi yang sedang berlangsung.

**Dokumen ini TIDAK mengubah prioritas pengembangan saat ini. Fokus pelaksanaan tetap membangun dan menyelesaikan CADAS Les terlebih dahulu.** CADAS Free Resource merupakan rencana produk tahap berikutnya dan tidak boleh menjadi alasan untuk memperluas scope, menunda, atau mengalihkan pekerjaan CADAS Les.

## 2. Keputusan produk

### 2.1 CADAS Les

CADAS Les adalah produk utama yang sedang dibangun dan menjadi prioritas pengembangan saat ini.

Cakupan produk yang telah direncanakan meliputi:
- Program les online, hybrid, dan offline.
- Materi belajar interaktif berbasis HTML.
- Sesi belajar, latihan, penugasan, dan asesmen.
- Pemetaan kemampuan awal dan perkembangan kompetensi.
- Sistem penguasaan materi (mastery) dengan keputusan akademik tetap berada pada guru.
- Dashboard siswa, guru, orang tua, akademik, dan administrator sesuai kewenangan.
- Pemantauan progres, keterlambatan tugas, dan tindak lanjut.
- Analisis jawaban dan perkembangan siswa berbantuan AI, bukan AI sebagai pengganti guru.
- Pengelolaan kelas, jadwal, program, dan layanan les.

Rincian implementasi dan kriteria penerimaan CADAS Les tetap mengikuti dokumen utama aplikasi serta rencana kerja aktif yang berlaku.

### 2.2 CADAS Free Resource

CADAS Free Resource direncanakan sebagai platform gratis yang membantu guru menyiapkan dan menjalankan pembelajaran. Produk ini ditujukan untuk menjangkau guru secara lebih luas, tidak terbatas pada guru yang mengajar di CADAS Les.

Gagasan fitur:
- Registrasi dan profil guru.
- Kalender pendidikan sebagai referensi perencanaan.
- Pengaturan mata pelajaran, kelas, topik, dan materi per pertemuan.
- Perpustakaan sumber daya pembelajaran gratis.
- Materi siap pakai dalam format yang sesuai, seperti HTML, PDF, dan video.
- Generator perangkat pembelajaran seperti RPP dan modul berdasarkan pengaturan guru.
- Pembuatan kelas dan undangan siswa secara gratis.
- Penugasan dasar dan pemantauan progres sederhana.
- Pengelolaan kegiatan pembelajaran kelas.

Prinsip penting: CADAS Free Resource harus tetap memberikan manfaat nyata tanpa mengharuskan guru atau siswanya berlangganan CADAS Les.

## 3. Hubungan kedua produk

Model yang disepakati adalah **dua produk dengan identitas, tujuan, dan pengalaman pengguna yang berbeda, dalam satu ekosistem CADAS**.

- CADAS Free Resource berfokus pada kebutuhan guru dan penyediaan sumber daya pendidikan gratis.
- CADAS Les berfokus pada layanan les, pembelajaran terstruktur, pendampingan, asesmen, dan pemantauan perkembangan siswa.
- Keduanya dapat berbagi fondasi teknologi dan data yang memang relevan, tetapi tidak harus memiliki tampilan, navigasi, atau hak akses yang sama.
- Pengguna tidak boleh dipaksa membuat akun atau membeli layanan CADAS Les hanya untuk menggunakan sumber daya gratis.

Pemisahan produk tidak berarti harus membangun dua sistem backend yang saling menduplikasi. Jika dan ketika CADAS Free Resource mulai dikerjakan, arsitekturnya perlu terlebih dahulu diaudit terhadap fondasi CADAS Les yang sudah ada.

## 4. Strategi promosi CADAS Les di CADAS Free Resource

CADAS Free Resource akan menjadi salah satu kanal pengenalan dan promosi CADAS Les. Promosi diarahkan kepada pengunjung yang memang memiliki kebutuhan terkait layanan les.

### 4.1 Prinsip promosi

1. Promosi harus relevan dengan konteks halaman, mata pelajaran, kelas, dan materi yang sedang diakses.
2. Promosi tidak boleh mengganggu proses guru mengajar atau siswa belajar.
3. Materi gratis tetap dapat digunakan sesuai ketentuan gratisnya; tidak boleh sengaja dibuat tidak lengkap hanya untuk memaksa pembelian.
4. Informasi tentang CADAS Les harus jujur, jelas, dan tidak menjanjikan hasil akademik yang tidak dapat dijamin.
5. Promosi harus dapat diukur agar CADAS mengetahui kanal dan sumber daya mana yang menghasilkan kunjungan atau pendaftaran.
6. Promosi tidak boleh membuka data pribadi siswa atau guru kepada pihak yang tidak berwenang.

### 4.2 Titik promosi yang direncanakan

| Kanal | Bentuk promosi |
|---|---|
| Beranda CADAS Free Resource | Pengenalan CADAS Les dan pilihan program |
| Halaman materi | Rekomendasi program sesuai kelas dan mata pelajaran |
| Materi HTML | Identitas atau tautan CADAS Les yang tidak mengganggu |
| PDF yang diunduh | Footer atau halaman informasi singkat |
| Video pembelajaran | Identitas CADAS secara wajar, bila sesuai |
| Dashboard guru | Informasi program kemitraan guru |
| Dashboard siswa | Informasi layanan belajar lanjutan yang sesuai usia |
| Informasi untuk orang tua | Penjelasan program dan cara mendaftar CADAS Les |

Titik promosi tersebut merupakan rencana, bukan daftar pekerjaan untuk sprint CADAS Les saat ini.

### 4.3 Alur promosi

1. Guru menemukan CADAS Free Resource melalui kebutuhan mengajar.
2. Guru menggunakan materi atau perangkat pembelajaran gratis.
3. Pada titik yang relevan, guru memperoleh informasi tentang CADAS Les.
4. Guru dapat membagikan informasi CADAS Les kepada orang tua atau siswa tanpa kewajiban.
5. Orang tua atau siswa yang berminat membuka informasi program dan mendaftar melalui kanal resmi CADAS Les.
6. Sumber pendaftaran dicatat secara terukur dengan tetap menghormati privasi pengguna.

Promosi kepada guru dapat mengarah pada program kemitraan. Promosi kepada orang tua dan siswa diarahkan pada program les yang sesuai.

## 5. Program kemitraan guru

Gagasan kemitraan guru dapat menjadi bagian dari strategi pertumbuhan CADAS Les.

Konsep awal:
- Guru dapat menggunakan CADAS Free Resource tanpa biaya.
- Guru yang berminat dapat mendaftar sebagai mitra CADAS Les melalui proses verifikasi dan persetujuan.
- Mitra dapat memperoleh kode atau tautan rujukan.
- Komisi hanya dihitung dari transaksi berbayar yang sah dan benar-benar diterima, sesuai perjanjian.
- Ketentuan komisi, periode pembayaran, pembatalan/refund, atribusi rujukan, dan larangan klaim ganda harus ditetapkan sebelum program diluncurkan.
- Peran guru sebagai pengajar atau mentor harus dibedakan dari peran sebagai pemberi rujukan agar tidak terjadi pembayaran ganda untuk pekerjaan yang sama.

Angka pembagian hasil yang pernah dibahas masih berupa opsi awal, bukan keputusan final. Persentase, dasar perhitungan, dan kelayakan unit economics wajib dianalisis sebelum implementasi.

Keikutsertaan guru dalam kemitraan bersifat sukarela. Guru tidak boleh diwajibkan menjual CADAS Les kepada siswa yang menggunakan kelas gratis.

## 6. Program CADAS Berbagi

CADAS Berbagi merupakan gagasan program akses pendidikan bagi siswa yang membutuhkan bantuan biaya.

Konsep awal yang pernah dibahas adalah mengalokasikan sekitar 20% kapasitas kursi kelas untuk beasiswa atau bantuan biaya. Angka dan mekanisme ini belum menjadi kebijakan operasional final.

Hal-hal yang wajib dirancang sebelum pelaksanaan:
- Sumber pendanaan yang berkelanjutan.
- Kriteria dan proses pengajuan bantuan.
- Verifikasi dan peninjauan secara proporsional.
- Aturan pembulatan alokasi kursi pada kelas dengan kapasitas kecil.
- Perlindungan kerahasiaan identitas penerima bantuan.
- Pemisahan kursi bantuan dari dasar perhitungan komisi rujukan.
- Pelaporan penggunaan dana dan jumlah penerima manfaat.

Status bantuan tidak boleh ditampilkan secara terbuka kepada siswa lain atau menjadi label dalam dashboard kelas.

## 7. Prinsip kalender pendidikan dan pemetaan materi

Jika CADAS Free Resource dikembangkan, fitur kalender dan perencanaan perlu membedakan tiga konsep:

1. **Kalender pendidikan:** kapan kegiatan belajar berlangsung, termasuk hari efektif, libur, ujian, dan agenda sekolah.
2. **Kurikulum:** kompetensi dan materi yang harus dipelajari.
3. **Pemetaan materi:** urutan dan alokasi kompetensi ke minggu atau pertemuan efektif.

Kalender pendidikan menjadi referensi yang dapat disesuaikan dengan wilayah dan sekolah. Kalender tidak boleh dianggap sebagai kurikulum dan tidak boleh memaksa semua sekolah mengikuti urutan materi yang sama.

Guru tetap dapat menyesuaikan jadwal dan urutan pelaksanaan sesuai kondisi sekolah.

## 8. Prinsip arsitektur jangka panjang

Jika pengembangan CADAS Free Resource disetujui untuk dimulai pada tahap berikutnya, lakukan audit terhadap komponen CADAS Les yang dapat digunakan bersama sebelum membuat komponen baru.

Komponen yang berpotensi digunakan bersama:
- Identitas dan autentikasi.
- Role-based access control dan kebijakan privasi.
- Referensi kurikulum dan kompetensi.
- Kalender pendidikan.
- Repository konten kanonis.
- Kelas, anggota kelas, dan penugasan dasar.
- Penyimpanan aset dan metadata.
- Analitik penggunaan yang sesuai izin.

Komponen yang mungkin perlu dipisahkan berdasarkan produk:
- Antarmuka dan navigasi.
- Hak akses konten gratis dan premium.
- Alur pendaftaran dan onboarding.
- Paket layanan dan pembayaran CADAS Les.
- Dashboard operasional les.
- Program rujukan dan kemitraan.
- Pengelolaan bantuan CADAS Berbagi.

Prinsip teknis:
- Jangan membuat database atau salinan data kelas hanya karena ada frontend baru.
- Jangan menggandakan generator materi atau sumber data kanonis.
- Terapkan pemisahan akses pada backend, bukan hanya menyembunyikan tombol di frontend.
- Siswa dan guru harus memiliki identitas yang konsisten jika menggunakan kedua produk.
- Kelas gratis yang kemudian beralih ke layanan berbayar harus dapat mempertahankan riwayat dan data yang sah tanpa membuat akun atau kelas duplikat.
- Data anak harus dilindungi dengan pembatasan akses, persetujuan yang sesuai, dan minimisasi data.

Usulan domain/subdomain seperti `guru.cadas-matematika.net` dan domain utama CADAS Les hanya merupakan opsi penamaan/hosting. Belum ada perubahan domain atau konfigurasi deployment yang diotorisasi melalui dokumen ini.

## 9. Batas gratis dan berbayar

Pembagian berikut adalah rancangan awal untuk menjaga perbedaan nilai kedua produk.

| Kapabilitas | CADAS Free Resource | CADAS Les |
|---|---|---|
| Sumber daya guru standar | Gratis | Dapat digunakan |
| Kalender pendidikan dan perencanaan dasar | Gratis | Dapat digunakan |
| Generator RPP/modul dasar | Gratis | Dapat digunakan sesuai kebutuhan |
| Kelas guru dan undangan siswa dasar | Gratis | Terintegrasi dengan kelas program les |
| Materi HTML/PDF/video gratis | Gratis | Dapat digunakan |
| Materi premium dan metode eksklusif CADAS | Tidak termasuk secara default | Sesuai program |
| Bank soal premium dan asesmen terstruktur | Tidak termasuk secara default | Sesuai program |
| Placement/diagnostic test | Tidak termasuk secara default | Sesuai program |
| Analitik mastery dan rekomendasi akademik lengkap | Tidak termasuk secara default | Sesuai program |
| Pemantauan orang tua dan tindak lanjut operasional | Tidak termasuk secara default | Sesuai program |
| Pendampingan guru dan layanan les | Tidak termasuk | Layanan inti sesuai paket |

Batas akhir fitur harus ditentukan berdasarkan kebutuhan pengguna, biaya operasional, dan keberlanjutan bisnis. Tabel ini bukan spesifikasi implementasi yang mengikat untuk sprint saat ini.

## 10. Tahapan pengembangan dan prioritas

### Tahap 1 — Prioritas sekarang: CADAS Les

**Ini satu-satunya fokus implementasi aktif.**

- Lanjutkan pekerjaan berdasarkan dokumen utama aplikasi CADAS.
- Tutup blocker dan gap yang telah dibuktikan melalui audit.
- Selesaikan learning system, Learning Player, backend, dashboard, dan alur operasional sesuai prioritas aktif.
- Lakukan pengujian regresi, backtest, dan validasi end-to-end.
- Jangan mengalihkan waktu pengembangan untuk membangun CADAS Free Resource.
- Jangan menambahkan fitur CADAS Free Resource ke backlog sprint aktif hanya karena gagasan tersebut dicatat di dokumen ini.

### Tahap 2 — Perencanaan CADAS Free Resource

Tahap ini baru dimulai setelah CADAS Les mencapai gate kesiapan yang ditetapkan secara terpisah.

Pekerjaan awal:
- Audit ulang fondasi CADAS Les yang dapat digunakan bersama.
- Validasi kebutuhan guru melalui riset dan uji pengguna.
- Tetapkan MVP CADAS Free Resource.
- Tetapkan model biaya dan keberlanjutan layanan gratis.
- Tetapkan batas konten gratis dan premium.
- Tetapkan kebijakan promosi, privasi, dan kemitraan.

### Tahap 3 — Pembangunan CADAS Free Resource

Dilaksanakan setelah rancangan, kapasitas operasional, dan kesiapan arsitektur disetujui.

### Tahap 4 — Integrasi pertumbuhan ekosistem

- Integrasi tautan dan promosi kontekstual.
- Pengukuran konversi yang menghormati privasi.
- Peluncuran kemitraan guru jika unit economics telah tervalidasi.
- Peluncuran CADAS Berbagi setelah sumber pendanaan dan tata kelola siap.

Tidak ada tanggal peluncuran yang ditetapkan dalam dokumen ini.

## 11. Kriteria kesiapan CADAS Les sebelum ekspansi

CADAS Free Resource tidak boleh menggeser fokus sebelum CADAS Les memenuhi kriteria penerimaan yang ditetapkan dalam rencana kerja CADAS Les, sekurang-kurangnya:
- Alur utama siswa, guru, dan orang tua telah terbukti berjalan.
- Penugasan, penyimpanan progres, pengiriman jawaban, dan asesmen memiliki integritas data.
- Hak akses dan isolasi konten telah diuji.
- Keputusan mastery tetap berada pada guru dan memiliki audit trail.
- Materi dan generator memiliki proses validasi akademik serta teknis.
- Backtest dan regression test untuk lingkup rilis telah lulus sesuai acceptance criteria.
- Tidak ada blocker kritis yang belum diselesaikan atau diterima secara eksplisit.

Kriteria rinci dan status aktual tetap merujuk pada dokumen utama serta evidence log CADAS Les. Dokumen strategi ini tidak menyatakan bahwa kriteria tersebut telah terpenuhi.

## 12. Keputusan yang sudah ditetapkan dan yang belum final

### Keputusan yang ditetapkan

- Nama produk gratis: **CADAS Free Resource**.
- Nama produk layanan les: **CADAS Les**.
- CADAS Les tetap menjadi fokus pembangunan saat ini.
- CADAS Free Resource direncanakan sebagai produk gratis untuk guru.
- CADAS Free Resource akan mempromosikan CADAS Les secara relevan, terukur, dan tidak mengganggu pembelajaran.
- Kedua produk memiliki positioning dan pengalaman pengguna yang berbeda, dengan peluang berbagi fondasi teknologi.
- Gagasan Free Resource tidak boleh memperluas scope pekerjaan aktif CADAS Les.

### Belum menjadi keputusan final

- Daftar fitur MVP final CADAS Free Resource.
- Nama domain/subdomain dan konfigurasi hosting.
- Detail batas gratis/premium.
- Persentase komisi dan mekanisme pembayaran mitra.
- Skema final CADAS Berbagi dan sumber pendanaannya.
- Kalender pendidikan resmi dan mekanisme pembaruan datanya.
- Tanggal mulai dan target peluncuran CADAS Free Resource.
- Detail pemisahan layanan dan deployment.

Semua hal yang belum final harus melalui pembahasan dan persetujuan tersendiri sebelum implementasi.

## 13. Aturan perubahan scope

Dokumen ini adalah **strategi tahap berikutnya**, bukan instruksi untuk langsung membangun produk kedua.

Setiap usulan yang berkaitan dengan CADAS Free Resource selama CADAS Les masih menjadi prioritas harus:
1. Dicatat atau diperbarui dalam dokumen strategi ini bila memang penting.
2. Tidak otomatis dimasukkan ke sprint atau backlog implementasi aktif.
3. Tidak mengubah arsitektur CADAS Les tanpa bukti kebutuhan dan persetujuan.
4. Tidak memicu pembuatan frontend, database, migration, domain, atau deployment baru.
5. Dibahas kembali ketika CADAS Les mencapai gate kesiapan ekspansi.

**Arahan kerja utama: selesaikan CADAS Les terlebih dahulu. CADAS Free Resource disimpan sebagai rencana strategis, bukan pekerjaan aktif.**
