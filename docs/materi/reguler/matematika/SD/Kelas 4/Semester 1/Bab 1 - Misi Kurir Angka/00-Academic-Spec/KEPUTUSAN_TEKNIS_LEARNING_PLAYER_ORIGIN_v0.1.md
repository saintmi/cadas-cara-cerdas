# Keputusan Teknis Learning Player — Origin Konten v0.1

- Tanggal: 6 Desember 2026
- Status: PROPOSED — menunggu implementasi dan browser test
- Ruang lingkup: komunikasi postMessage antara Learning Player dan HTML materi

## 1. Temuan source saat ini

Source yang diperiksa pada branch `main`:
- `src/App.tsx`: iframe Learning Player menggunakan `sandbox="allow-scripts allow-forms"`; receiver memeriksa `event.source` dan `isTrustedLearningOrigin(event.origin, content_uri)`.
- `src/lib/learning-bridge.ts`: `isTrustedLearningOrigin` hanya memastikan URL HTTPS dan exact origin equality.
- `api-handlers/packages/upload.ts`: upload menghasilkan URL Vercel Blob publik dan menyimpan SHA-256.
- `api-handlers/packages/index.ts`: metadata paket menerima `contentUri` HTTPS arbitrary bila diisi manual.
- `api-handlers/learning/session.ts`: mengembalikan `content_uri` pada sesi yang berhak diakses.

Dengan sandbox tanpa `allow-same-origin`, dokumen iframe berjalan pada opaque origin dan browser mengirim `event.origin === "null"`. Karena receiver mengharuskan origin HTTPS yang sama dengan origin URL konten, pesan HTML berpotensi ditolak. Unit test helper dengan string origin biasa tidak membuktikan perilaku browser sandbox.

## 2. Keputusan arsitektur yang direkomendasikan

Gunakan origin konten yang terpisah dari origin aplikasi, misalnya:
- aplikasi: `https://lescadas.site`
- konten: host khusus konten yang berbeda origin, idealnya domain khusus Vercel Blob atau `https://content.lescadas.site` bila domain tersebut dipetakan ke storage.

Jika konten benar-benar berada pada origin terpisah, sandbox dapat memakai:
`allow-scripts allow-forms allow-same-origin`

Alasan:
1. Konten tetap berjalan pada origin terpisah, bukan origin aplikasi.
2. Origin dokumen iframe menjadi origin konten yang dapat dibandingkan secara exact.
3. Same-origin policy tetap mencegah konten mengakses DOM aplikasi karena host konten berbeda dari host aplikasi.
4. `event.source === iframe.contentWindow` tetap wajib, dan pemeriksaan origin harus exact terhadap origin yang telah diizinkan.

**Larangan:** jangan menambahkan `allow-same-origin` sebelum aplikasi memverifikasi bahwa URL konten tidak pernah sama origin dengan aplikasi. Jangan menerima `event.origin === "null"` sebagai jalan pintas.

## 3. Penguatan yang wajib sebelum implementasi

1. Buat konfigurasi allowlist origin konten eksplisit pada server (misalnya `CADAS_CONTENT_ORIGINS`), bukan menerima semua URL HTTPS.
2. Upload route harus menghasilkan URL dari storage/origin yang diizinkan.
3. Package creation dan review harus menolak `content_uri` di luar allowlist.
4. Player memverifikasi origin konten terhadap allowlist sebelum memasang iframe.
5. Tetap periksa `event.source`, origin exact, tipe pesan, schema payload, session ownership, dan manifest question ID.
6. Tambahkan nonce/capability per sesi untuk mencegah pesan dari halaman konten lain pada origin yang sama. Capability hanya untuk sesi aktif, tidak pernah menjadi kredensial akun.
7. Tambahkan CSP pada dokumen konten (minimal pembatasan `default-src`, `script-src`, `connect-src`, `frame-ancestors`) sesuai kebutuhan HTML hasil build.
8. Jangan pernah menaruh answer key, rubrik privat, atau data rahasia dalam paket HTML siswa.

## 4. Browser acceptance test yang wajib

| ID | Skenario | Expected |
|---|---|---|
| LP-OR-01 | Paket pada origin konten allowlisted dan berbeda dari app origin | Iframe termuat dan origin dapat diverifikasi |
| LP-OR-02 | Pesan dari iframe aktif, source cocok, origin cocok | Pesan diterima |
| LP-OR-03 | Pesan dari window lain | Ditolak |
| LP-OR-04 | Pesan dari origin HTTPS yang tidak diizinkan | Ditolak |
| LP-OR-05 | Paket URL sama origin dengan aplikasi | Ditolak sebelum iframe dipasang |
| LP-OR-06 | Pesan dari opaque origin `null` | Ditolak |
| LP-OR-07 | Payload event/submission salah schema | Ditolak |
| LP-OR-08 | Question ID tidak ada di manifest versi terpin | Ditolak oleh backend |
| LP-OR-09 | Replay event/submission | Idempotency tetap berlaku |
| LP-OR-10 | Navigasi iframe ke host/origin lain | Tidak memperoleh akses ke aplikasi; pesan tidak dipercaya |

## 5. Kondisi keputusan

Ini adalah rekomendasi desain, bukan klaim bahwa integrasi sudah diperbaiki. Fase 0 tetap terbuka sampai:
- origin storage produksi diputuskan dan dikonfigurasi,
- validasi allowlist diterapkan pada server dan player,
- browser test nyata lulus,
- hasil test dan commit dicatat.

Tidak ada perubahan pada endpoint atau payload event yang diotorisasi oleh dokumen ini. Kontrak event yang ada tetap menjadi baseline sampai versi baru disetujui dan diuji.
