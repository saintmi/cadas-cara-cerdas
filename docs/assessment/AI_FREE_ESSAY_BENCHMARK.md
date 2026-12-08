# Benchmark AI Free Essay Evaluator CADAS

Dokumen ini menetapkan format dataset dan prosedur pengujian evaluator. Dataset benchmark **belum disediakan oleh engineering** karena skor gold dan keputusan akademik harus berasal dari penilai ahli CADAS, bukan label buatan AI.

## Gerbang keselamatan

- Gunakan hanya jawaban sintetis atau data yang telah dianonimkan.
- Jangan mengirim jawaban siswa produksi ke model untuk benchmark.
- Setiap kasus harus memakai rubrik khusus soal yang telah disetujui secara akademik.
- Jawaban yang ambigu, penalaran yang dinilai tidak valid, evidence yang tidak dapat diverifikasi, atau kode kesalahan kritis harus abstain ke `needs_review`.
- Pemeriksaan aritmetika deterministik memverifikasi persamaan numerik yang didukung (integer/desimal, operasi dasar, tanda negatif, tanda kurung, perkalian implisit, pecahan LaTeX). Ketidaksamaan yang terdeteksi memaksa `needs_review`; ekspresi simbolik/variabel yang tidak didukung tidak dianggap benar atau salah oleh parser.
- Model tidak menghasilkan probabilitas confidence. Skor akhir dihitung server dari bobot rubrik.
- Gemini 4 Neon adalah model utama dengan `XHIGH`. Gemini 4 Carbon hanya challenger benchmark dengan `HIGH` (tingkat tertinggi yang didukung Carbon); Carbon tidak dipanggil otomatis pada setiap jawaban siswa.

## Ukuran dataset dan ambang awal

| Ukuran | Ambang |
|---|---:|
| Variasi jawaban | Minimal 500 |
| Soal unik | Minimal 30 |
| Kesepakatan skor Neon | Minimal 95% dalam toleransi ±5% dari skor maksimum |
| Critical false acceptance | 0 |
| Carbon challenger | Minimal 100 sampel default, dilaporkan terpisah |

Ambang ini adalah gerbang engineering awal. Tim akademik harus menyetujui gold score, label outcome, daftar kesalahan kritis, dan toleransi sebelum fitur diaktifkan. Hasil Carbon tidak menggantikan penilaian Neon; ia dipakai untuk membandingkan kandidat.

## Format JSONL

Baris pertama adalah metadata:

```json
{"schemaVersion":"cadas.free-essay-benchmark.v1","sourceType":"synthetic_or_deidentified"}
```

Setiap baris berikutnya adalah satu variasi jawaban:

```json
{
  "caseId": "INT-01-V001",
  "questionId": "INT-01",
  "questionPrompt": "Tuliskan soal kanonis yang diuji.",
  "rubricVersion": 1,
  "maxScore": 10,
  "essayRubric": {
    "schemaVersion": "cadas.essay.rubric.v1",
    "enabled": true,
    "dimensions": [
      {"id":"final_result","weight":20,"criteria":"Kriteria hasil akhir yang disetujui.","scoringGuide":"Panduan skor yang disetujui."},
      {"id":"mathematical_steps","weight":20,"criteria":"Kriteria langkah matematika.","scoringGuide":"Panduan skor langkah."},
      {"id":"conceptual_reasoning","weight":20,"criteria":"Kriteria penalaran konsep.","scoringGuide":"Panduan skor konsep."},
      {"id":"method_selection","weight":15,"criteria":"Kriteria pemilihan metode.","scoringGuide":"Panduan skor metode."},
      {"id":"error_localization","weight":15,"criteria":"Kriteria pelokalan kesalahan.","scoringGuide":"Panduan skor kesalahan."},
      {"id":"communication","weight":10,"criteria":"Kriteria komunikasi matematika.","scoringGuide":"Panduan skor komunikasi."}
    ],
    "referenceSolutions": ["Solusi acuan yang disahkan."],
    "acceptedAlternativeMethods": ["Metode alternatif sah yang disahkan."],
    "commonMisconceptions": ["Miskonsepsi yang relevan."],
    "criticalErrors": [{"code":"critical_error_code","description":"Deskripsi kesalahan kritis."}],
    "ambiguityPolicy": "Kapan jawaban harus diserahkan kepada guru."
  },
  "response": {
    "schema_version": "cadas.free_essay.v1",
    "revision": 1,
    "content": [
      {"id":"p1","type":"text","text":"Teks jawaban siswa."},
      {"id":"m1","type":"math","latex":"3+(-2)=1","display":"block"}
    ]
  },
  "goldScore": 10,
  "goldOutcome": "correct",
  "criticalWrong": false
}
```

Ketentuan:
- Bobot enam dimensi harus berjumlah tepat 100.
- `goldOutcome` adalah `correct`, `partially_correct`, `incorrect`, atau `needs_review`.
- `goldScore` harus `null` hanya untuk `needs_review`; selain itu skor harus berada pada rentang 0 sampai `maxScore`.
- `criticalWrong` ditandai `true` untuk jawaban yang tidak boleh diterima benar karena kesalahan kritis.
- Setiap `caseId` harus unik. Variasi dari soal yang sama menggunakan `questionId` yang sama.
- Semua rubrik harus aktif dan sudah disetujui oleh tim akademik.

## Menjalankan benchmark

Konfigurasi server-only:

- `GEMINI_API_KEY`
- `GOOGLE_CLOUD_PROJECT`
- `GOOGLE_CLOUD_LOCATION=global` (atau `us` / `eu` yang didukung)
- `FREE_ESSAY_BENCHMARK_FILE` (path JSONL)
- `FREE_ESSAY_BENCHMARK_OUTPUT` (path laporan JSON, opsional)

Perintah:

```bash
npm run benchmark:essay
```

Opsional:
- `FREE_ESSAY_MIN_AGREEMENT=0.95`
- `FREE_ESSAY_MAX_CRITICAL_FALSE_ACCEPTS=0`
- `FREE_ESSAY_CARBON_SAMPLE=100`

Benchmark menjalankan Neon pada semua kasus dan Carbon pada sampel terdistribusi. Laporan tidak menyimpan teks jawaban mentah; hanya ID kasus, gold label, skor/outcome, latensi, dan alasan abstain.

## Akses model

Gemini 4 Neon/Carbon menggunakan endpoint Gemini Enterprise di Vertex AI, bukan endpoint Gemini Developer API lama. Google menyatakan Neon tersedia bagi pelanggan enterprise terverifikasi di wilayah tertentu. Sebelum live benchmark, pastikan project Google Cloud telah memperoleh akses model, billing/API aktif, dan key/credential yang sesuai. Kegagalan akses harus dilaporkan sebagai kegagalan konfigurasi/provider; jangan mengganti model diam-diam.

## Mengaktifkan fitur setelah lulus

Dua environment gate harus tetap `false` sampai:
1. Dataset memenuhi ukuran minimum.
2. Gold labels dan rubrik disetujui akademik.
3. Neon mencapai ambang kesepakatan.
4. Critical false acceptance = 0.
5. Hasil Carbon dan seluruh kasus abstain telah ditinjau.
6. Pemilik produk menyetujui pengaktifan.

Baru setelah itu:
- `CADAS_AI_ESSAY_BENCHMARK_APPROVED=true`
- `CADAS_AI_ESSAY_EVALUATION_ENABLED=true`

Sampai kedua gate tersebut aktif dan kredensial valid, seluruh jawaban `long_text` tetap memakai jalur review guru yang ada.
