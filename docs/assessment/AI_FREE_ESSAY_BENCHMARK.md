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

Konfigurasi server-only untuk Gemini Developer API:

- `GOOGLE_API_KEY_1` sampai `GOOGLE_API_KEY_50` dan/atau `GEMINI_API_KEY_1` sampai `GEMINI_API_KEY_50`.
- Fallback satu key: `GEMINI_API_KEY` atau `GOOGLE_API_KEY`.
- Setiap key mengidentifikasi Google Cloud project pemiliknya; tidak diperlukan satu `GOOGLE_CLOUD_PROJECT` bersama.
- Gunakan key dari project berbeda bila memang ingin memanfaatkan kuota project yang berbeda. Beberapa key dalam project yang sama tetap berbagi kuota project.
- `FREE_ESSAY_BENCHMARK_FILE` (path JSONL).
- `FREE_ESSAY_BENCHMARK_OUTPUT` (path laporan JSON, opsional).

Key wajib disimpan hanya di environment server (Vercel Production/Preview sesuai target pengujian), tidak boleh ditulis ke dataset, log, HTML, atau artefak benchmark. Runner menggunakan endpoint `generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` dan mengirim key melalui header `x-goog-api-key`.

Perintah:

```bash
npm run benchmark:essay
```

Opsional:
- `FREE_ESSAY_MIN_AGREEMENT=0.95`
- `FREE_ESSAY_MAX_CRITICAL_FALSE_ACCEPTS=0`
- `FREE_ESSAY_CARBON_SAMPLE=100`

Benchmark menjalankan Neon pada semua kasus dan Carbon pada sampel terdistribusi. Laporan tidak menyimpan teks jawaban mentah; hanya ID kasus, gold label, skor/outcome, latensi, dan alasan abstain.

## Akses model dan preflight provider

Implementasi CADAS saat ini menggunakan **Gemini Developer API** (API key), bukan Vertex AI. Model yang dikonfigurasi:

- `gemini-4-neon`: evaluator utama, `thinkingLevel: XHIGH`.
- `gemini-4-carbon`: challenger benchmark, `thinkingLevel: HIGH`.

Google mendokumentasikan XHIGH untuk Gemini 4 Neon dan HIGH sebagai tingkat yang didukung pada Gemini 4 Carbon. Gemini 4 menggunakan `thinkingLevel`; jangan mengirim `thinkingBudget` karena dapat menghasilkan HTTP 400. Rujukan: https://docs.cloud.google.com/gemini/platform/models/capabilities/thinking

Sebelum benchmark penuh, lakukan preflight berbiaya rendah terhadap key pool:
1. Pastikan setiap slot yang dimaksud untuk digunakan benar-benar terisi; daftar nama variabel saja bukan bukti key valid.
2. Uji model Neon dan Carbon secara terpisah menggunakan prompt sintetis non-siswa.
3. Catat hanya nomor slot, model, status HTTP, latensi, dan kategori error. Jangan catat key, prompt privat, atau respons mentah.
4. Pastikan key dari project berbeda benar-benar mengarah ke project dan kuota yang dimaksud. Jangan menyimpulkan jumlah project hanya dari jumlah key.
5. Jika model/key ditolak atau kuota habis, hentikan pengujian dan laporkan sebagai kegagalan provider/configuration; jangan mengganti model diam-diam.

Ketersediaan model, kuota, billing, dan akses API tetap harus diverifikasi pada project pemilik masing-masing key. Keberadaan 50 nama environment variable di Vercel bukan bukti bahwa 50 nilainya terisi atau valid. Kegagalan akses harus dilaporkan sebagai kegagalan konfigurasi/provider; jangan mengganti model diam-diam.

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
