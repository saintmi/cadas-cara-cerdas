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
- CADAS_VOICE_STUDIO_URL=https://cadas-voice-studio.vercel.app
- CADAS_VOICE_STUDIO_TOKEN — sama dengan token automation di Voice Studio.
- CADAS_VOICE_STUDIO_BYPASS — automation bypass secret milik deployment Voice Studio.
- BLOB_READ_WRITE_TOKEN sudah digunakan CADAS package upload; pastikan scope token mencakup storage CADAS.

Voice Studio tetap mempertahankan Deployment Protection. Jangan membuka endpoint generation untuk publik. Jika salah satu env tidak ada, API CADAS mengembalikan 503 tanpa mencoba mengirim kredensial ke browser. Fungsi dispatcher CADAS diberi maxDuration 300 detik agar sesuai dengan batas maksimum route voiceover Voice Studio (300 detik); bila provider lebih lama, job gagal dengan status tercatat dan tidak boleh dianggap selesai.

## Database dan RLS

Migration 0021_media_generation_jobs.sql menambahkan registry cadas.media_generation_jobs dengan:
- unique idempotency key;
- source SHA-256 dan kode lesson/video;
- status job, metadata TTS, Blob URL/path, checksum, ukuran/durasi;
- actor pembuat dan reviewer;
- RLS ENABLE + FORCE;
- policy SELECT/INSERT/UPDATE untuk aktor privileged CADAS; tidak ada grant DELETE bagi runtime.

Migration harus diuji pada clean PostgreSQL CI. Terapkan ke production hanya setelah backup baru tersedia. Neon saat ini menolak snapshot baru karena batas snapshot tercapai; snapshot lama berasal sebelum migrasi 0019–0020 sehingga tidak boleh dianggap sebagai backup terkini.

## Status operasional

Kode endpoint dan migration sudah ditambahkan ke main. Migration belum diterapkan ke production, dan env machine-to-machine CADAS belum diverifikasi. Karena itu endpoint belum boleh dianggap aktif sampai migration 0021 dan empat env di atas tersedia serta smoke test lulus.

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

Checkpoint yang memerlukan jawaban siswa harus tetap menjadi interaksi HTML. Video berhenti/menyisakan jeda sesuai SRT; HTML menampilkan soal, menerima jawaban, lalu melanjutkan video. Jangan memasukkan jawaban checkpoint ke dalam video.
