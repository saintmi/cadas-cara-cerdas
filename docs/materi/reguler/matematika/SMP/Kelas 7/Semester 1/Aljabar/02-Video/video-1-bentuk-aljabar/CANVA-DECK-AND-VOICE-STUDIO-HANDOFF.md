# Canva Deck dan Handoff Voice Studio — Video 1

## Canva deck
- Design ID: `DAHdPUEymow`
- Edit URL: https://canva.link/o89pnilr3t04py1
- Format: Presentation 16:9, 1920×1080.
- Jumlah halaman hasil: 9 (outline awal delapan bagian; Canva menghasilkan sembilan halaman).
- Aset logo CADAS resmi diimpor ke Canva: media ID `MAHdPbh0FeA`.
- Branding yang wajib terlihat pada setiap halaman: logo CADAS dan `www.lescadas.net`.

## Audio voiceover
Target suara: **Charon**. Jangan mengganti suara tanpa persetujuan.

Naskah dan SRT:
- `NASKAH-NARASI-VIDEO-1.md`
- `VIDEO-1.srt`

Repositori layanan: https://github.com/saintmi/cadas-voice-studio

Alur integrasi yang didokumentasikan Voice Studio:
1. Gunakan endpoint voiceover yang menerima SRT untuk menghasilkan audio yang mengikuti cue.
2. Pilih voice Charon jika tersedia pada konfigurasi layanan yang aktif.
3. Verifikasi durasi, pengucapan notasi matematika, jeda, dan sinkronisasi per cue.
4. Simpan WAV hasil final dan catat checksum/nama file, voice, konfigurasi model, serta tanggal produksi.
5. Jangan gunakan test-tone/mock sebagai pengganti narasi.

**Status saat catatan ini dibuat:** audio belum dihasilkan dari tool sesi ini. Akses langsung ke endpoint CADAS Voice Studio tidak tersedia sebagai action terhubung di sesi ini. Jangan mengklaim audio selesai sebelum file WAV nyata diperoleh dan diperiksa.

## Produksi video
Deck ini menjadi sumber visual utama. Saat audio WAV tersedia:
- tempatkan slide/visual sesuai timecode;
- tambahkan narasi Charon;
- masukkan subtitle SRT;
- tambahkan transisi sederhana, hindari efek yang mengganggu notasi;
- pastikan checkpoint 00:01:27 menghentikan video dan menyerahkan interaksi kepada HTML;
- lanjutkan video setelah siswa menyelesaikan checkpoint.

Canva AI video generation saat dicoba mengembalikan batasan bahwa pembuatan video membutuhkan paket Canva berbayar. Jangan menandai MP4 final sebelum ekspor nyata tersedia.
