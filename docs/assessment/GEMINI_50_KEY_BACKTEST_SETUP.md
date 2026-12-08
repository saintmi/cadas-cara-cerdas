# Gemini 50-key pool untuk backtest Free Essay Evaluator

## Setup lokal

1. Salin `.env.gemini-50.example` menjadi `.env` di root repo.
2. Isi `GOOGLE_CLOUD_PROJECT` dan `GOOGLE_CLOUD_LOCATION`.
3. Isi satu atau lebih `GOOGLE_API_KEY_1` sampai `GOOGLE_API_KEY_50`. Nomor yang kosong boleh dibiarkan kosong.
4. Jangan commit `.env`, jangan kirim key melalui chat, issue, atau log CI.
5. Key pool digunakan bergiliran antar-request. Jika key ditolak atau terkena HTTP 401/403/429, evaluator mencoba key berikutnya. Key tunggal lama `GEMINI_API_KEY` tetap didukung sebagai fallback jika tidak ada key bernomor.

## Penting tentang kuota dan biaya

- 50 API key dalam project Google Cloud yang sama **tidak otomatis menjadi 50 kuota independen**. Batas kuota model umumnya tetap berlaku pada project/region/model; key pool hanya membantu rotasi key yang memiliki batas/pembatasan key tersendiri.
- Semua key harus memiliki akses yang sesuai ke Vertex AI dan model yang dipilih.
- Benchmark 500 kasus Neon + 100 sampel Carbon dapat menimbulkan biaya model yang besar. Jalankan hanya setelah dataset expert-gold diperiksa dan biaya disetujui.
- Jangan gunakan API key untuk mengakali kuota, batas billing, atau kebijakan Google Cloud.

## Menjalankan benchmark

Siapkan file JSONL berisi metadata `cadas.free-essay-benchmark.v1` dan minimal 500 varian jawaban dari minimal 30 pertanyaan unik. Semua rubrik harus sudah disetujui dan setiap kasus harus memiliki skor/outcome gold dari penilai ahli.

Setelah dataset siap, aktifkan persetujuan eksplisit sesuai jumlah kasus dan sampel Carbon. Untuk dataset 500 kasus:

```bash
FREE_ESSAY_BENCHMARK_CONFIRM=RUN_500_NEON_100_CARBON npm run benchmark:essay
```

Atur nilai environment variable melalui shell atau `.env` lokal sesuai cara pemuatan env yang digunakan pada mesin. Jangan aktifkan gate produksi untuk menjalankan benchmark lokal.

Target penerimaan:
- Neon score agreement dalam toleransi ±5% dari skor maksimum minimal 95%.
- Critical false acceptance = 0.
- Carbon dilaporkan sebagai challenger; hasilnya tidak menggantikan Neon primary.

## Batasan yang masih harus dinilai

Pemeriksaan deterministik saat ini menguji kesetaraan aritmetika numerik. Pemeriksaan ekuivalensi aljabar simbolik penuh (misalnya transformasi ekspresi dengan variabel) belum terintegrasi; kasus simbolik yang tidak didukung harus tetap ditinjau guru. Benchmark bukan pengganti validasi akademik oleh ahli.
