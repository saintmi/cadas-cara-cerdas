# Integrasi CADAS ↔ CADAS Voice Studio

## Keputusan arsitektur

- CADAS adalah system of record untuk naskah, kurikulum, approval, materi, dan publikasi.
- Voice Studio adalah layanan produksi TTS/voiceover. Ia tidak mengelola akun siswa atau sesi belajar.
- Semua panggilan ke Voice Studio dilakukan dari CADAS backend. Browser guru dan HTML siswa tidak pernah menerima token Voice Studio, Vercel bypass secret, atau Google API key.
- File WAV disimpan pada Vercel Blob CADAS; metadata dan audit trail disimpan di Neon project CADAS yang sudah berjalan (schema cadas, branch main). Tidak ada database/branch baru.
- Media hasil generate belum boleh dipublikasikan sebelum didengar dan disetujui reviewer.

## API CADAS

POST /api/media/voice-studio

Hanya role super_admin, admin, dan academic.

Body:
```json
{
  "idempotencyKey": "UUID",
  "lessonCode": "G07-M04",
  "videoCode": "V1",
  "jobType": "voiceover",
  "sourceText": "isi file SRT lengkap",
  "model": "gemini-3.8-flash-lite-tts",
  "voice": "Charon",
  "credentialSlot": 1
}
```

Untuk jobType=tts, sourceText adalah naskah narasi biasa. Untuk jobType=voiceover, sourceText adalah isi SRT yang akan disinkronkan ke timeline. API:
1. memverifikasi sesi dan role CADAS;
2. membuat job dengan idempotency key dan fingerprint sumber;
3. memanggil Voice Studio dari server ke server;
4. memverifikasi header WAV RIFF/WAVE dan SHA-256;
5. menyimpan WAV ke CADAS Blob;
6. menyimpan URL, checksum, ukuran, voice/model/provider, durasi, dan status ke Neon;
7. mencatat audit log.

Job yang sudah dihasilkan dengan idempotency key yang sama dikembalikan tanpa menagih TTS ulang. Key yang sama untuk sumber/lesson berbeda ditolak. Job gagal tidak otomatis diulang dengan key lama; operator harus memeriksa penyebabnya sebelum membuat key baru.

### Daftar dan detail pekerjaan

- GET /api/media/voice-studio — daftar 50 job terbaru (operator/academic).
- GET /api/media/voice-studio?id=<job-uuid> — detail job.
- PATCH /api/media/voice-studio — body { "jobId": "<uuid>", "decision": "approved" | "rejected" } untuk review aset yang sudah dihasilkan.

## Environment CADAS yang harus tersedia

Server-side Vercel Production variables (jangan gunakan prefix VITE_):
- CADAS_VOICE_STUDIO_URL=https://cadas-voice-studio.vercel.app — sudah terpasang di Production.
- CADAS_VOICE_STUDIO_TOKEN — sama dengan token automation di Voice Studio.
- CADAS_VOICE_STUDIO_BYPASS — automation bypass secret milik deployment Voice Studio.
- BLOB_READ_WRITE_TOKEN — sudah digunakan CADAS package upload; pastikan scope token mencakup storage CADAS.

Voice Studio tetap mempertahankan Deployment Protection. Jangan membuka endpoint generation untuk publik. Jika salah satu env integrasi tidak ada, API CADAS mengembalikan 503 tanpa mencoba mengirim kredensial ke browser. Fungsi dispatcher CADAS diberi maxDuration 300 detik agar sesuai dengan batas maksimum route voiceover Voice Studio (300 detik); bila provider lebih lama, job gagal dengan status tercatat dan tidak boleh dianggap selesai.

## Database dan RLS

Migration 0021_media_generation_jobs.sql menambahkan registry cadas.media_generation_jobs dengan:
- unique idempotency key;
- source SHA-256 dan kode lesson/video;
- status job, metadata TTS, Blob URL/path, checksum, ukuran/durasi;
- actor pembuat dan reviewer;
- RLS ENABLE + FORCE;
- policy SELECT/INSERT/UPDATE untuk aktor privileged CADAS; tidak ada grant DELETE bagi runtime.

**Status production (9 Desember 2026):**
- Snapshot sebelum migrasi berhasil dibuat: `pre-cadas-0021-media-generation-2026-12-09`.
- Migration `0021_media_generation_jobs` sudah diterapkan pada database produksi `neondb`, schema `cadas`, branch Neon `main`.
- Verifikasi RLS ENABLE + FORCE dan tiga policy berhasil.
- Runtime role memiliki SELECT, INSERT, UPDATE; hak DELETE dicabut dan diverifikasi tidak tersedia.
- Jumlah tabel dasar pada schema `cadas`: 32.
- Tidak dibuat branch atau database Neon baru.

## Status operasional

- CADAS main commit yang diuji: `71a41de28576731d7fe6068effd5495cb729c163`.
- GitHub Actions CADAS CI run #824: **success**.
- CADAS Voice Studio production deployment dari commit `44302675d7b6dbcd0dd6d8bfd0b83e44e1fd5a47`: **READY**, dengan alias production `cadas-voice-studio.vercel.app`.
- Pemeriksaan konfigurasi Vercel Production terbaru menemukan `CADAS_VOICE_STUDIO_URL`, `CADAS_VOICE_STUDIO_TOKEN`, `CADAS_VOICE_STUDIO_BYPASS`, dan `BLOB_READ_WRITE_TOKEN` terdaftar pada proyek CADAS. Nilai secret tidak dibaca atau dicetak. Pada proyek Voice Studio, `CADAS_AUTOMATION_TOKEN` juga terdaftar.
- Keberadaan nama variabel belum membuktikan nilainya cocok atau diterima oleh layanan. Smoke test tanpa sesi CADAS masih menghasilkan 401 (perilaku yang diharapkan); panggilan autentikasi server-to-server, TTS Charon, penyimpanan Blob, dan metadata Neon belum berhasil diverifikasi secara end-to-end.
- Belum ada WAV Charon nyata yang dihasilkan dalam pipeline ini. Belum ada MP4 final.
- Deck Canva Video 1 terverifikasi memiliki 9 halaman, 1920×1080. Integrasi Canva yang tersedia menolak pembuatan video karena membutuhkan paket Canva berbayar yang mendukung fitur video; belum ada ekspor slide final yang tersimpan di repo atau Blob.

## Video pipeline end-to-end

Voiceover WAV saja belum menjadi video. Setiap video harus memiliki:
1. naskah akademik final dan SRT tervalidasi;
2. storyboard dengan timecode, visual per segmen, notasi yang diperiksa, dan checkpoint HTML;
3. slide/visual final yang diekspor dari sumber desain;
4. WAV Charon hasil Voice Studio dengan durasi dan checksum;
5. proses render MP4 yang menyatukan visual, WAV, SRT, logo dan identitas CADAS;
6. pemeriksaan otomatis: resolusi/fps/codec, durasi, audio stream, subtitle, tidak ada frame hitam tak disengaja, serta sinkronisasi;
7. pemeriksaan manusia untuk pelafalan, matematika, visual, dan checkpoint;
8. approval, versioning, dan penyimpanan Blob;
9. integrasi URL final ke HTML package/version; jangan menulis placeholder sebagai URL final.

Renderer MP4 belum diimplementasikan. Canva deck Video 1 sudah tersedia sebagai desain 16:9, 1920×1080, 9 halaman, tetapi ekspor visual halaman belum tersimpan di repo/storage. Karena itu tahap rendering harus menunggu aset visual yang benar-benar diekspor dan WAV yang sudah diverifikasi; jangan membuat video dari placeholder.

Checkpoint yang memerlukan jawaban siswa harus tetap menjadi interaksi HTML. Video berhenti/menyisakan jeda sesuai SRT; HTML menampilkan soal, menerima jawaban, lalu melanjutkan video. Jangan memasukkan jawaban checkpoint ke dalam video.
