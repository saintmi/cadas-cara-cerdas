# CADAS Documentation — Legacy Pointer

**Dokumen CADAS tidak lagi dikembangkan di repository aplikasi ini.** Pusat dokumentasi CADAS berada di:

- [CADAS Video Production — pusat dokumentasi dan produksi](https://github.com/saintmi/cadas-video-production)
- [Pusat acuan materi dan produksi](https://github.com/saintmi/cadas-video-production/blob/main/production/README.md)
- [Audit dokumentasi dan rekomendasi penyederhanaan](https://github.com/saintmi/cadas-video-production/blob/main/production/migration/DOCUMENTATION-AUDIT-AND-SIMPLIFICATION.md)
- [Register migrasi dokumen](https://github.com/saintmi/cadas-video-production/blob/main/production/migration/ACADEMIC-DOCUMENT-MIGRATION.md)

Seluruh dokumen lama dari folder `docs/` telah dipindahkan ke repository pusat dan diverifikasi terhadap baseline Git sebelum folder sumber dibersihkan. Repository aplikasi kini hanya menyimpan pointer ini. Dokumentasi teknis aplikasi dipelihara di repository pusat, sedangkan repository ini berfokus pada kode aplikasi.

## Central technical and production documentation

The maintained CADAS documentation home is [saintmi/cadas-video-production](https://github.com/saintmi/cadas-video-production).

Current central references:
- [Product and Learning Platform](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/PRODUCT-AND-LEARNING-PLATFORM.md)
- [HTML Learning Player Contract](https://github.com/saintmi/cadas-video-production/blob/main/docs/architecture/HTML-LEARNING-PLAYER-CONTRACT.md)
- [Assessment and Evaluator Governance](https://github.com/saintmi/cadas-video-production/blob/main/docs/assessment/ASSESSMENT-AND-EVALUATOR-GOVERNANCE.md)
- [Production and Release Governance](https://github.com/saintmi/cadas-video-production/blob/main/docs/operations/PRODUCTION-AND-RELEASE-GOVERNANCE.md)
- [Voice Studio integration](https://github.com/saintmi/cadas-video-production/blob/main/docs/integration/voice-studio/README.md)

The pre-consolidation documentation is preserved in the central repository's `docs/legacy-source/cadas-cara-cerdas/` archive and in the pre-migration Git baseline commit recorded in the migration register. This repository retains only this pointer. Do not create parallel CADAS documentation here.

## Runtime template retained outside documentation

`templates/CANONICAL_LESSON_DATA.template.json` is a machine-readable generator input, not maintained documentation. It remains in the application repository because CI and the HTML generator consume it. Its source snapshot is preserved centrally under `docs/legacy-source/cadas-cara-cerdas/produksi/`.
