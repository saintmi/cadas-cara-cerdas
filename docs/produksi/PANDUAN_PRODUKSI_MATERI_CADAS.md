# CADAS Content Production & Release Workflow

**Document status:** Operational standard v1.1 — aligned to Academic Content Development and Application Blueprint  
**Applies to:** CADAS learning packages, including HTML, Canva-produced movie, narration audio, YouTube publication, and final HTML integration.  
**Source of truth:** `saintmi/cadas-cara-cerdas` (this repository).

## 1. Purpose

This document prevents production work from being split ambiguously across repositories and tools. A learning movie is not a separate learning product: it is a media asset embedded in one approved CADAS HTML learning package. The final student experience remains the HTML Learning Player.

## 2. System and repository responsibilities

| System / repository | Sole responsibility | Must not become |
|---|---|---|
| `saintmi/cadas-cara-cerdas` | Product/academic source of truth, production standards, package manifest, final approved HTML, release record | A dumping ground for raw video/audio binaries or temporary exports |
| Canva workspace | Editable visual design, scene composition, animation, movie source | The only place where final release metadata is recorded |
| `saintmi/cadas-voice-studio` | Produce narration from approved script/SRT, preserve cue timing and exercise pauses, export WAV | Academic source of truth or HTML authoring system |
| CADAS Learning Platform repository (when integrated) | HTML Learning Player, student progress, assessments, runtime delivery | Owner of unreviewed source scripts or Canva working files |
| Approved media storage | Versioned final MP4/WAV/SRT and checksums; stable delivery URLs | A substitute for package metadata and approval records |
| YouTube | Public/unlisted distribution of the approved final movie | Source of truth for the movie master or narration source |

**Rule:** Every package has one canonical Package ID and one release manifest. Repository names do not define the academic identity of a package.

## 3. Canonical identity and file naming

Use this identity across every tool:

`CADAS-{SUBJECT}-G{GRADE}-S{SEMESTER}-C{CHAPTER}-{PACKAGE}`

Example: `CADAS-MATH-G04-S1-C01-H01`.

Use stable, descriptive filenames:
- `{PACKAGE}_script_v001.md` — approved narration script.
- `{PACKAGE}_captions_v001.srt` — timed subtitles/cues used by Voice Studio.
- `{PACKAGE}_canva_source` — Canva design URL/ID recorded in manifest.
- `{PACKAGE}_movie_silent_v001.mp4` — exported visual master before mux.
- `{PACKAGE}_narration_v001.wav` — approved narration timeline.
- `{PACKAGE}_movie_final_v001.mp4` — muxed movie with narration.
- `{PACKAGE}.html` — final HTML learning package.
- `{PACKAGE}_release_manifest.json` — authoritative asset and release record.

Never use filenames such as `final-final2`, `newest`, or `fixed-latest`. Increment a version when source content or media changes. Never overwrite a released version.

## 4. Required production sequence

1. **Source-document review and academic mapping** — read the current approved academic mapping and decisions in `docs/materi/reguler/matematika/PANDUAN_PENGEMBANGAN_MATERI_MATEMATIKA.md`; do not infer the lesson from a title or an old HTML file.
2. **Package academic specification** — establish program type, grade, semester, chapter, competency/subcompetency, prerequisites, learning objectives, core CADAS method (if relevant), boundaries, examples, exercise progression, assessment evidence, and package type.
3. **Canonical lesson data and academic approval** — freeze all values, wording, worked examples, answer keys, solution explanations, and test cases in a versioned source record. Obtain the required academic approval before generating derivative artifacts.
4. **Application contract review** — check the Application & HTML Learning Platform Blueprint and the current approved Learning Player/SDK/API contract. If the concrete contract is not available or conflicts with the blueprint, stop backend-integrated HTML production and resolve the specification gap; do not invent event names, payloads, endpoints, or database columns.
5. **HTML design and production** — build the package from the approved academic specification and the app contract. The HTML is one integrated student experience and must not become an independent, untracked learning product.
6. **Narration script approval** — write narration from the approved academic specification and the same canonical values used by HTML. Narration must not introduce new or conflicting teaching claims.
7. **Scene and visual production** — create/edit the movie in Canva from a scene-by-scene storyboard linked to the approved lesson values and script. Record design ID and version in the manifest.
8. **Movie export** — export a silent MP4 master. Verify resolution, frame rate, duration, and playback.
9. **Subtitle timing** — create SRT from the approved narration. Cues must preserve intentional pauses, especially student exercise pauses. SRT is a timing contract, not merely decorative captions.
10. **Voice production** — use CADAS Voice Studio with the approved script/SRT and selected voice. Export WAV. Record provider, model, voice, sample rate, channels, duration, and generation metadata. Keep the original WAV unchanged.
11. **Audio/video synchronization** — mux the approved WAV into a copy of the silent MP4. Do not stretch, truncate, or shift narration merely to force a match. Resolve duration or cue conflicts at the source. Preserve the silent master.
12. **Cross-artifact academic and technical QA** — compare canonical data, HTML, script, storyboard, Canva frames, audio, SRT, and final MP4. Test HTML-to-backend persistence and assessment flow against the approved app contract.
13. **Independent backtest and human approval** — execute academic, runtime, data, AI-assessment, and media test suites. Owner/delegated academic reviewer and technical reviewer approve the exact versions. AI checks do not replace human approval.
14. **YouTube publication and HTML integration** — publish only the approved final MP4, verify its URL, then embed that exact URL in the approved HTML.
15. **Release and monitoring** — release the pinned HTML/package version and manifest together; verify the student-to-database-to-AI-to-teacher/parent path after deployment.
3. **Scene and visual production** — create/edit the movie in Canva. Record its design ID and share URL in the manifest.
4. **Movie export** — export a silent MP4 master. Verify resolution, frame rate, duration, and playback.
5. **Subtitle timing** — create SRT from the approved narration. Cues must preserve intentional pauses, especially student exercise pauses. SRT is a timing contract, not merely decorative captions.
6. **Voice production** — use CADAS Voice Studio with the approved SRT and selected voice. Export WAV. Record provider, model, voice, sample rate, channels, duration, and generation metadata. Keep the original WAV unchanged.
7. **Audio/video synchronization** — mux the approved WAV into a copy of the silent MP4. Do not stretch, truncate, or shift narration merely to force a match. Resolve duration or cue conflicts at the source. Preserve the silent master.
8. **Technical and editorial QA** — inspect the final movie from beginning to end; verify audio is audible, synchronized, intelligible, free of clipping, and that intended pauses remain silent. Confirm the final MP4 has both video and audio streams. Compare spoken content with the approved script and captions.
9. **Human approval** — owner/academic reviewer approves the final movie and HTML. AI checks do not replace human approval.
10. **YouTube publication** — upload only the approved final MP4. Record the resulting canonical YouTube URL and video ID. Confirm playback and visibility/access settings.
11. **HTML integration** — embed the YouTube URL in the relevant section of the final HTML. Do not use a placeholder URL. Include a fallback message if the embed cannot load.
12. **HTML acceptance** — validate HTML syntax, responsive layout, embed URL, package identity, and all interactive learning functions. Confirm video watching is not treated automatically as evidence of mastery.
13. **Release** — publish the approved HTML and manifest together. Record release version, approver, timestamp, checksums, and URLs.

## 5. Audio/video technical acceptance

A movie is **not complete** merely because an MP4 file exists.

Required checks:
- MP4 contains exactly the intended video and narration audio streams.
- Audio begins at the intended timestamp and does not drift.
- Narration is not clipped, distorted, or unintelligible.
- Exercise pauses remain silent for their approved duration.
- Movie and narration end cleanly; no abrupt cutoff.
- Duration difference is explained and approved; do not silently alter timing.
- Final file can be decoded and played on desktop and mobile.
- SHA-256 is recorded for silent master, WAV, final MP4, and SRT.

Example technical inspection:
```bash
ffprobe -v error -show_entries format=duration:stream=codec_type,codec_name,sample_rate,channels -of json movie_final.mp4
```
A final movie must report both a video stream and an audio stream.

## 6. HTML and YouTube integration rules

- The HTML package remains the single student learning experience.
- The movie is embedded using the verified YouTube URL, preferably the privacy-enhanced embed host where supported.
- Store the YouTube video ID and canonical URL in the release manifest.
- Do not commit a guessed, temporary, or unlisted placeholder URL as final.
- Provide an accessible title and fallback link.
- A loaded page or opened video does not prove the student watched it or mastered the competency.
- Keep narration audio inside the movie for this workflow; do not add a second standalone audio player unless the academic design explicitly requires it.

## 7. Release manifest minimum

The manifest must include:
- Package ID, subject, grade, semester, chapter, competency, package version.
- Source repository and commit for the final HTML.
- Canva design ID and URL.
- Approved script version and script checksum.
- SRT filename and checksum.
- Silent MP4 filename, checksum, duration, resolution, frame rate.
- WAV filename, checksum, codec, sample rate, channels, duration, voice/provider/model.
- Final MP4 filename, checksum, duration, video/audio stream validation.
- YouTube video ID, URL, publication/access status, and verification timestamp.
- Final HTML filename, version, and checksum.
- Academic reviewer, technical reviewer, approver, approval status, and release timestamp.

## 8. Asset storage and repository hygiene

- Keep editable Canva source in Canva.
- Keep application source in its own repository.
- Keep approved production standards and release manifests in the main CADAS repository.
- Store large binary media in the approved media store; reference it by stable URL/object key and checksum.
- Do not commit API keys, passwords, access tokens, or private student information.
- Do not scatter duplicate movie/audio exports across repositories.
- Temporary renders, failed generations, and investigation files stay outside the main repository and are removed after the release is verified.
- A release is reproducible only when its source versions, asset identities, checksums, and approvals are recorded.

## 9. Package status vocabulary

Use only these statuses:
- `DRAFT` — content or assets are still being created.
- `READY_FOR_REVIEW` — all required candidate assets exist; QA is pending.
- `REVIEW_FAILED` — one or more checks failed; release is blocked.
- `APPROVED` — academic and technical reviewers approved the exact versions.
- `PUBLISHED` — YouTube and HTML publication are verified.
- `SUPERSEDED` — a newer approved release replaces this version.

Never mark a package `PUBLISHED` without a verified YouTube URL and the final HTML embed.

## 10. Current H01 production handoff

This inventory was rechecked on 4 December 2026. It records evidence and blockers; it is not a release approval.

| Asset | Located source | Verified finding |
|---|---|---|
| Learning HTML | `CADAS_Kelas4_Semester1_Bab1_H01_Misi_Kurir_Angka.html` in the Library | 39,255 bytes; no YouTube iframe or URL; standalone prototype saves progress to browser `localStorage` and does not call a CADAS backend API |
| Silent movie master | `CADAS_H01_Video_YouTube_Jeda_Latihan_Visual_Master.mp4` in the H01 ZIP | 5,878,952 bytes; H.264, 1280×720, 24 fps, 424 seconds; video stream only, no audio stream |
| Narration script | `CADAS_H01_Naskah_Narator_dan_Jeda_YouTube.txt` in the H01 ZIP | Located; its spoken sequence aligns with the H01 HTML and the inspected MP4 scenes |
| SRT | `CADAS_H01_Subtitle_YouTube.srt` in the H01 ZIP | Located; 24 cues ending at 07:04; four 10-second cue gaps: 02:26–02:36, 03:46–03:56, 05:12–05:22, 06:18–06:28 |
| Pause schedule | `CADAS_H01_Timestamp_Jeda_YouTube.txt` in the H01 ZIP | Located; four question/countdown/reveal sequences |
| Canva design candidate | Design ID `DAHcrpa1zXo`, title “Misi Kurir Angka” ([edit](https://www.canva.com/d/M233mvHVBrbCFw3) · [view](https://www.canva.com/d/lDiSmQtkhbDc96O)) | Found in connected Canva account; 13-page 16:9 presentation. Candidate is not yet confirmed as the exact source of the supplied MP4: extracted design text includes a 5.074 practice slide, while the supplied MP4/script/HTML use a 5.608 final question. Resolve source/version identity before approval. |
| Original narration WAV | [Open/download original H01 WAV](https://wqqsmlgw3zzk0eg7.public.blob.vercel-storage.com/cadas-h01-audio/CADAS_H01_Narasi_Kore_Timeline_1796372712742-CSxWYU5n7KmibD6VWmlWGX5ssWf0Ut.wav) | Source object URL is recorded in Voice Studio commit [ae953713](https://github.com/saintmi/cadas-voice-studio/commit/ae953713daefd7e62dd9d96ccf66a201e761dc73); timing-repair/upload code is in [111a3d7](https://github.com/saintmi/cadas-voice-studio/commit/111a3d7be8372df15ced71f3d85ca1629cfcdfe9). Binary could not be retrieved into the working runtime for listening or technical inspection. Metadata recorded by production code: Gemini/Kore, PCM 16-bit, 24 kHz mono, 07:04. This is not completed audio QA. |
| Retimed WAV | Vercel Blob store `cadas-voice-h01-output` | Store metadata reports 3 objects / 61,056,132 bytes. The available Vercel connector does not expose object listing or binary download, so the exact retimed object key/URL is not verified. |
| Final muxed MP4 | Working-session output: `CADAS_H01_Misi_Kurir_Angka_FINAL.mp4` | Created by muxing the uploaded WAV with the silent master; 424 seconds, H.264 video copied, AAC audio, SHA-256 `bbcfbf604db9f503b120d11303b0e8c34fa83611e2dcf010674eb941d1a60a44`. Technical stream/duration checks passed. This file is a candidate artifact, not an approved release; full narration-to-script and visual-content review remain outstanding. |
| YouTube URL | To be created after final approval | Not available; no YouTube publishing connection is available in this workspace |

**Current release status: DRAFT / BLOCKED.** The visual master, script, SRT, pause schedule, HTML, and a Canva design candidate are located. The uploaded WAV has been muxed into a working-session MP4 candidate and its basic stream/duration checks passed; full content-level listening QA remains outstanding. The exact Canva source version and the 5.074/5.608 discrepancy still require resolution. The HTML has no YouTube embed and is still a local-storage prototype, not a backend-integrated production package.

## 11. H01 immediate next actions

1. Retrieve the identified original WAV or exact retimed WAV bytes from the existing Blob object; do not regenerate Gemini narration unless the original fails QA.
2. Inspect the actual WAV header, duration, channel/sample-rate/bit-depth, peak/clipping, silence windows, and spoken content. Listen through the complete narration.
3. Confirm the exact Canva source version against the supplied MP4. Resolve the 5.074 versus 5.608 content discrepancy; preserve the already supplied MP4 if it is the approved visual master.
4. Confirm SRT cue alignment against the narration. Preserve the four 10-second exercise pauses exactly.
5. The working-session mux candidate already exists; do not mux again unless the visual or audio source changes. Verify full narration-to-script correspondence, all visible numbers, synchronization, pause windows, clean ending, and full playback on desktop/mobile.
7. Obtain human academic/technical approval, then upload the approved final MP4 to YouTube and verify its URL.
8. Integrate the verified YouTube URL into the H01 HTML. Separately replace or formally accept the local-storage prototype only after checking the intended CADAS Learning Player/backend contract.
9. Record the final asset hashes, URLs, approval, and publication metadata in the H01 release manifest.

**No guessed media URL, no placeholder YouTube link, no silent movie marked as complete, and no release approval without audio listening QA.**


## 12. Governing source documents and precedence

This workflow is subordinate to, and must be read together with, these repository documents:

1. `docs/materi/reguler/matematika/PANDUAN_PENGEMBANGAN_MATERI_MATEMATIKA.md` — academic mapping, decisions, methods, package types, learning and assessment design, review authority, and per-chapter academic production sequence.
2. `docs/aplikasi/PANDUAN_UTAMA_APLIKASI_CADAS.md` — student experience, HTML Learning Player, assessment architecture, roles, runtime security, persistence, AI responsibilities, reporting, and product constraints.
3. `docs/produksi/PANDUAN_PRODUKSI_MATERI_CADAS.md` — operational execution and release evidence.
4. The package-specific approved academic specification, canonical lesson data, app integration contract, test cases, and release manifest — the controlled inputs for an individual package.

### 12.1 Conflict resolution

- Academic correctness and learning intent are governed by the approved academic document and package-specific academic approval.
- The application blueprint governs how the student experience is delivered and how progress, answers, assessment, and reporting must work.
- The app's approved technical contract governs concrete event names, payloads, SDK methods, API routes, persistence behavior, and database mapping.
- Generated HTML, script, storyboard, Canva, WAV, SRT, MP4, and AI output are derivative artifacts; they cannot silently override their approved sources.
- If an academic source conflicts with another academic source, or the app contract conflicts with the blueprint, stop the affected work and request an explicit owner/authorized reviewer decision. Never resolve a conflict by guessing or silently choosing one version.

### 12.2 Mandatory preflight reading

Before starting a new package or revising an existing one, the producer and auditor must inspect the latest versions of both governing documents and the package's current release manifest. Record the commit SHA or document version reviewed. Reading only the workflow, a previous HTML file, or a video is insufficient.

## 13. Academic package specification — source before HTML

The academic source is not the video script and not the HTML. It is the approved academic design for the package, derived from the repository's academic mapping and owner decisions.

### 13.1 Required package classification

Each package must be explicitly classified as one of the academic package types supported by the academic decisions:

- `CORE_LEARNING` — weekly core learning HTML, consistent for students in the same class/program; includes explanation at the beginning, introduction/demonstration of the selected core CADAS method, and learning activities designed for the chapter.
- `MASTERY_EXERCISE` — separate HTML for students who learn quickly or have demonstrated early mastery; AI may recommend, but the teacher decides and may independently assign it.
- `REINFORCEMENT` — additional practice for students who have not yet mastered the core learning target.
- `BRIDGE` — limited prerequisite learning directly needed to access the core CADAS method; it must not become a broad repetition of ordinary school instruction.
- `HTML_TEST` — test used in the teacher-led in-person meeting to provide evidence of mastery.

These package types must be recorded distinctly in assignment and assessment data. Results from Core, Mastery, Reinforcement, Bridge, and HTML Test must not be blended into one undifferentiated mastery score.

### 13.2 Academic specification minimum

Before HTML production, prepare and approve a package specification containing:

- Package ID, program (`REGULAR`, `TKA_SD`, or `TKA_SMP`), subject, grade/target level, academic year, semester, chapter, package type, and version.
- Competency and subcompetency IDs, elements/sub-elements, prerequisites, and learning objectives.
- Curriculum or assessment-framework source and its version/date.
- The chapter's selected core CADAS method, where relevant; its rationale, valid use conditions, boundaries, exceptions, and validated variations.
- Concepts and prerequisite explanations needed for that method.
- Worked examples, exact values, units, notation, and approved solution paths.
- Learning activity sequence and intended student actions.
- Exercise sets with difficulty progression; counts and composition are determined per chapter, not imposed as a universal fixed number.
- Correct answers, accepted alternative answers/methods, explanations, partial-credit rules, and known misconceptions.
- Assessment format, evidence required, scoring/rubric reference, and mastery indicators.
- Planned video role and the exact concepts/examples that the video may explain.
- Academic reviewer, delegated approval scope, owner approval where required, and approval status.

The academic document explicitly states that the curriculum mapping is a baseline requiring validation against current CP, target-school ATP/books, TKA framework and current official schedule where applicable. A package must not present an unvalidated mapping assumption as a final official curriculum requirement.

### 13.3 Canonical lesson data and numerical integrity

Create a versioned canonical data record for the exact package before generating HTML or media. It must be machine-readable where practical and include stable IDs for important values, questions, answer keys, examples, and explanation steps.

For each numerical or symbolic value, record enough context to distinguish:
- the literal value and formatting;
- the question/example where it is used;
- the intended mathematical meaning;
- the expected result or accepted answer;
- the artifacts in which it is allowed to appear.

Formatting variants may be allowed only when semantically equivalent and explicitly normalized (for example, thousands separators). Do not normalize away a genuine difference such as 5.074 versus 5.608.

A canonical-data change invalidates all derivative artifacts that depend on the changed item. Run impact analysis and regenerate/review only affected outputs, while rerunning the full cross-artifact checks.

## 14. HTML production and application integration contract

HTML must be correct academically and compatible with the product architecture. A visually correct standalone HTML file is not a production-ready CADAS package.

### 14.1 Design from both source documents

HTML production must satisfy both:
- the package's approved academic specification; and
- the Application & HTML Learning Platform Blueprint.

The academic specification determines what the student learns and what evidence is required. The application blueprint determines how the package is delivered, how activity is tracked, how answers are submitted, and how assessment/reporting data flow through the platform.

### 14.2 Learning Player and SDK/API contract

The blueprint describes an HTML Learning Player and recommends an official CADAS Learning SDK. It also states that detailed SDK/API/event specifications are technical items to be finalized. Therefore:

- Do not invent SDK calls, event types, payload fields, endpoint paths, database table names, or authentication behavior.
- Before production HTML is integrated with the backend, the technical team must publish and approve a versioned contract covering package identity/version, assignment/session context, progress save/resume, answer save/submit, event tracking, error/retry behavior, authentication, and allowed communication across the sandbox boundary.
- The contract must define which data are client-originated, which are server-authoritative, and which fields are immutable or derived.
- HTML must not connect directly to the database or contain database credentials, API secrets, or privileged tokens.
- The Learning Player/backend validates package identity, assignment ownership, payload shape, allowed event types, and submission state.
- Backend state is authoritative for accepted answers, submission status, scores, assessment status, and completion. Browser state may support temporary progress/cache but is not the authoritative record.

If this concrete contract is not yet approved, the HTML may be built as an isolated academic prototype for review, but it must be labeled `PROTOTYPE_NOT_BACKEND_INTEGRATED`; it must not be described as production-ready or claimed to persist student results in the CADAS database.

### 14.3 Student data path — mandatory end-to-end behavior

For an integrated production package, verify this complete path:

1. Student opens the assigned, pinned package version in the HTML Learning Player.
2. The Player supplies the authorized assignment/session context under the approved contract.
3. HTML renders the approved learning activities and records relevant interactions.
4. Student answers and progress are sent through the approved Player/SDK/backend path.
5. Backend validates, timestamps, associates, and persists accepted progress, answers, submissions, and events in the designated database records.
6. Retry/reconnect behavior does not silently lose work or create duplicate submissions; idempotency and conflict handling follow the approved contract.
7. Assessment orchestration evaluates the submitted evidence using deterministic checks where possible and AI analysis where needed.
8. Assessment records retain the original student response, extracted steps where applicable, rubric/version, deterministic validation, AI/model/prompt version, confidence/uncertainty, result, and review state as required by the blueprint.
9. Uncertain or low-confidence assessments are routed for teacher review rather than automatically treated as confirmed truth.
10. Teacher dashboard displays evidence, analysis, and items requiring action.
11. Parent dashboard displays an age-appropriate, understandable summary grounded in the assessed evidence and teacher-approved reporting rules.

A successful browser interaction is not proof that the data reached the database. A successful API response is not proof that the data can be retrieved by the teacher/parent views. Test the complete round trip.

### 14.4 Product constraints that content authors must preserve

- The student's learning experience remains one integrated HTML package in the Learning Player; video, reading, explanation, method demonstration, practice, and assessment are embedded parts of that experience.
- Watching or opening a video is not automatically evidence of competency mastery.
- Teacher remains accountable for instruction and final mastery decisions described in the academic document.
- AI supports assessment and analysis; it is not the student's direct teacher and cannot independently publish content, change official methods, or make final academic decisions.
- Alternative valid solution methods must not be marked wrong solely because they differ from the official CADAS method. Answer correctness and mastery of the core CADAS method are separate assessment dimensions.
- Assignment type and package version must be retained so Core, Mastery, Reinforcement, Bridge, and HTML Test evidence is distinguishable.

## 15. Media production must derive from the approved lesson

The movie is an embedded media asset in the HTML learning package, not a separate or competing source of academic truth.

### 15.1 Script and storyboard traceability

Every narration segment and storyboard scene must reference the relevant package objective, canonical concept/value/question ID, and HTML section/activity where applicable.

The video may simplify presentation but must not:
- introduce an unapproved number, example, rule, method, answer, or claim;
- contradict the approved HTML;
- teach a method not approved for the chapter;
- reveal an answer earlier than the learning design permits;
- replace an assessment or claim that watching proves mastery.

The script must be checked against the canonical lesson data and HTML before voice generation. Storyboard and Canva text must be checked against the same data before export.

### 15.2 Visual number audit

For every visible number, mathematical symbol, unit, formula, answer, and label in Canva and the final MP4:
- record the scene/page and timestamp;
- identify the canonical source ID;
- state the expected value;
- extract/check the actual visible value using OCR where useful;
- manually inspect the frame at normal viewing size;
- compare with HTML, script, and answer key.

OCR is an aid, not the final authority. Ambiguous OCR output is a manual-review failure until resolved. A number that appears only briefly or in a small graphic still requires checking.

### 15.3 Audio and subtitle audit

- Compare every spoken academic claim and numerical expression against the approved script and canonical data.
- Listen to the entire narration; metadata, waveform, or a short sample does not prove script fidelity.
- Compare SRT text with the approved script and actual audio.
- Verify cue timing, intentional silence, question time, countdown, reveal, and final ending.
- Never silently speed up, stretch, truncate, or shift a voice track to hide source timing errors.
- Reuse a previously approved WAV only if its exact file identity/hash and timeline are verified against the current script and SRT.

## 16. Cross-artifact consistency and backtesting

Cross-artifact QA is mandatory and applies to every package version.

### 16.1 Required comparisons

| Source/target | Required comparison |
|---|---|
| Academic mapping → package specification | Program, grade, semester, chapter, competency, prerequisites, objective |
| Package specification → canonical lesson data | Method, examples, values, questions, answers, explanations, rubric |
| Canonical data → HTML | All visible and machine-readable academic content |
| Canonical data → script | Every spoken value, fact, rule, and answer |
| Script → storyboard/Canva | Scene meaning, displayed words, numbers, symbols, and reveal timing |
| Script → WAV | Entire spoken content and pronunciation |
| Script → SRT | Text fidelity and cue segmentation |
| Canonical data + storyboard → final MP4 | Actual displayed numbers, formulae, labels, examples, and answer reveals |
| HTML → Learning Player contract | Package identity, version, allowed SDK/event/API usage, sandbox constraints |
| HTML → backend/database | Progress, answers, events, submission and retrieval |
| Database/assessment → teacher dashboard | Correct student, package, assignment, evidence, assessment state and review routing |
| Database/reporting → parent dashboard | Correct child, approved summary, comprehensible and evidence-backed interpretation |

### 16.2 Automated tests

Automate what can be deterministically tested:
- canonical IDs and value equality;
- number/string extraction from HTML, scripts, captions, JSON and manifest;
- answer-key and arithmetic verification;
- duplicate/missing question IDs;
- required metadata and version references;
- HTML validation and JavaScript/runtime tests;
- allowed SDK/API/event contract checks;
- payload schema and backend authorization checks;
- persistence, retrieval, idempotency and resume tests;
- deterministic assessment benchmark cases;
- media stream, duration, codec, checksum and silence-window checks;
- YouTube ID/URL and HTML embed equality.

For visual media, use frame extraction and OCR as screening; manually verify every academic frame/value. For speech, automated transcription can identify likely mismatches, but a complete human listen-through remains required.

### 16.3 Backtest dataset

Each package must include a controlled test set with expected outcomes. Include, where relevant:
- every worked example and exercise;
- correct and incorrect answers;
- boundary cases and formatting variants;
- common misconceptions and likely student errors;
- valid alternative methods;
- correct final answer with invalid reasoning;
- incorrect final answer with partially valid steps;
- incomplete/no response;
- retry, refresh, resume, offline/reconnect and duplicate-submit cases;
- teacher correction and AI uncertainty/escalation cases.

Test set and expected outcomes must be approved and versioned with the package. Do not use an LLM-generated expected answer as its own independent ground truth.

### 16.4 End-to-end data and AI acceptance

At minimum, use test student accounts and verify:
- the exact assigned package version loads;
- a known answer/progress event is sent;
- backend accepts or rejects it according to the contract;
- accepted data is stored in the intended database record;
- the data can be queried back and linked to the correct student/assignment/package version;
- deterministic scoring and AI analysis consume the intended evidence;
- assessment output and uncertainty are persisted with traceability;
- teacher dashboard shows the expected result and any review task;
- parent dashboard shows only the permitted, correctly attributed, approved summary;
- retries do not duplicate evidence or corrupt progress.

Do not use real student personal data in test fixtures unless specifically authorized and protected under the applicable data policy.

### 16.5 Release thresholds and blockers

A package cannot pass release if any critical academic value, answer, method, student response, database persistence, assessment attribution, or report is incorrect.

Required status values are `PASS`, `FAIL`, `BLOCKED`, and `NOT_TESTED`. A missing test is not a pass. A failed critical case cannot be hidden by an aggregate percentage. Noncritical exceptions require documented rationale and explicit approval; academic correctness and data integrity are not waivable.

## 17. Approval authority and release gates

The academic document's 3 December 2026 owner decisions govern approval:

- Owner/Manager Les CADAS holds academic policy and content-governance authority.
- A reviewer may approve only within a clearly delegated subject, grade, chapter, material type, or change scope.
- Methods or changes outside delegated authority return to the owner.
- Teachers retain instructional responsibility and make mastery/follow-up decisions with AI analysis as support.
- Technical reviewers verify application, security, persistence, and media implementation; technical approval does not substitute for academic approval.

Use these gates:

1. `ACADEMIC_SPEC_APPROVED`
2. `CANONICAL_DATA_FROZEN`
3. `HTML_ACADEMIC_QA_PASS`
4. `APP_CONTRACT_QA_PASS`
5. `STUDENT_DATA_ROUNDTRIP_PASS` (for backend-integrated production)
6. `MEDIA_CONTENT_QA_PASS`
7. `MEDIA_TECHNICAL_QA_PASS`
8. `INDEPENDENT_BACKTEST_PASS`
9. `HUMAN_APPROVAL_COMPLETE`
10. `YOUTUBE_VERIFIED`
11. `HTML_EMBED_VERIFIED`
12. `RELEASE_MANIFEST_COMPLETE`

A prototype may pass academic review while remaining blocked from production integration. Do not label a standalone localStorage prototype as database-integrated. Do not label a muxed video as content-approved solely because its streams and duration are technically valid.

## 18. Change impact, versioning and regression

When a canonical value, method, question, answer, explanation, script, storyboard, or app contract changes:

1. Create a new source revision; do not overwrite a released version.
2. Identify dependent artifacts using source IDs and manifest references.
3. Mark dependent outputs as needing review.
4. Regenerate or edit only affected artifacts where safe.
5. Rerun the relevant component tests and the full cross-artifact consistency suite.
6. Rerun end-to-end data/assessment tests if HTML contract, question IDs, scoring, or payload changes.
7. Recalculate checksums and update the candidate manifest.
8. Obtain the same approval scope required for the changed content.
9. Preserve the prior release and its evidence for audit.

A change to academic truth (for example, correcting a question value) invalidates all derivatives that display, speak, score, or explain that value. A purely cosmetic change may have a narrower impact, but the reviewer must document why.

## 19. H01 status note — working-session mux candidate

The earlier inventory's statement that no muxed MP4 existed is superseded by the working-session result. A candidate file `CADAS_H01_Misi_Kurir_Angka_FINAL.mp4` was created by combining the uploaded WAV and the 424-second silent visual master. Its reported SHA-256 is:

`bbcfbf604db9f503b120d11303b0e8c34fa83611e2dcf010674eb941d1a60a44`

Basic technical checks confirmed video and audio streams and 424-second duration. This does **not** resolve:
- the Canva/visual source discrepancy involving 5.074 versus 5.608;
- complete narration-to-approved-script comparison;
- full frame-by-frame numerical content review;
- final HTML/backend integration;
- YouTube publication and verification.

Therefore the candidate MP4 does not change the package's release status to approved or published. Update the H01 release manifest only after the corresponding source identity and QA evidence are reconciled.



## 20. Three-phase operating model — pilot, application, and division handoff

The production workflow is operated in three distinct phases. The phases must not be collapsed into one continuous mass-production activity.

### Phase 1 — Owner-led pilot and method validation (ChatGPT working environment)

**Purpose:** The owner and assistant develop a small number of representative pilot packages, prove the academic/content method, test the HTML experience, validate media production, and establish reproducible QA. This phase is experimentation and standardization, not mass production.

Required activities:
1. Select a representative pilot topic/package from the approved academic mapping.
2. Read the governing academic and application documents and inspect relevant current repository implementation before designing the package.
3. Prepare and approve the academic package specification and canonical lesson data.
4. Produce the pilot HTML, script, storyboard, media assets, and test fixtures.
5. Test the pilot academically and technically, including the complete student-data path where the current application contract and backend are available.
6. Record defects, corrections, decisions, and evidence. Do not convert unresolved assumptions into standards.
7. Repeat only the failed or unproven steps until the method is stable.
8. Freeze the accepted templates, prompt versions, validators, test cases, and example package as the pilot reference.

**Phase 1 exit gate — METHOD_VALIDATED:** The owner explicitly accepts the academic method, package structure, HTML conventions, media process, prompt set, test protocol, and evidence format. A pilot that only looks correct or runs as a standalone HTML does not pass this gate.

The owner remains the decision-maker. The assistant helps investigate, generate, test, and document; it does not silently approve academic policy or declare an unproven process standard.

### Phase 2 — Build and finalize the CADAS application using the pilot HTML (owner-led application development)

**Purpose:** Use the approved pilot HTML as a real starter/reference package to build the application and Learning Player integration before onboarding mass-produced content.

Required activities:
1. Pin the accepted pilot HTML and its academic/canonical data version as the reference fixture.
2. Finalize the application architecture and concrete, versioned HTML Learning Player/SDK/API contract.
3. Implement authentication/authorization, assignment context, package version resolution, sandbox communication, event ingestion, progress persistence, answer submission, resume/retry/idempotency, and server-authoritative assessment records according to the approved blueprint and technical decisions.
4. Integrate the pilot HTML with the actual Learning Player contract; remove prototype-only behavior where it conflicts with production behavior. Browser local storage may be used as a temporary cache only where approved; it must not be represented as authoritative database persistence.
5. Implement the required database persistence and retrieval path.
6. Implement assessment orchestration, deterministic scoring, AI-assisted analysis, uncertainty handling, audit trail, and teacher review routing.
7. Implement teacher and parent reporting views grounded in persisted evidence and the blueprint's role separation.
8. Run end-to-end tests using controlled test students and the pilot package: student action → HTML/Player → backend → database → assessment/AI → teacher view → parent view.
9. Test security boundaries, authorization, package/version integrity, data isolation, failure/retry behavior, and regression.
10. Freeze the application contract and release the application only after the pilot package passes on the production application path.

**Phase 2 exit gate — APPLICATION_READY_FOR_CONTENT_SCALE:** The application is approved and deployed (or otherwise declared production-ready by the owner), the HTML contract is versioned, the pilot package is integrated, and the student-to-database-to-assessment-to-reporting round trip passes. A front-end-only demonstration is not sufficient.

### Phase 3 — Division Material Builder production (team handoff)

**Purpose:** Transfer the proven method to the Material Builder division so the team can produce additional packages consistently without repeating the pilot experimentation.

The division starts only after both `METHOD_VALIDATED` and `APPLICATION_READY_FOR_CONTENT_SCALE` are achieved.

The team receives a controlled handoff package containing:
- Approved academic source documents and mapping references.
- Package taxonomy and academic specification template.
- Canonical Lesson Data schema, example, and validation rules.
- Approved pilot HTML source and rendered reference.
- Final HTML template and application integration contract/SDK documentation.
- Approved script, storyboard, Canva, audio, SRT, and video templates.
- Prompt library with exact version identifiers and usage order.
- Automated validators, backtest datasets, expected answers, and test runner instructions.
- Independent audit prompts and mandatory human-review checklist.
- Release manifest schema, file naming, versioning, folder structure, and evidence requirements.
- A completed pilot package demonstrating a fully accepted example.
- Escalation and change-control procedure.

The Material Builder team must:
1. Use the approved source documents and mapping; never invent or alter curriculum mapping, methods, or academic policy.
2. Produce package specifications and canonical data before derivative HTML/media.
3. Use only the approved prompts, templates, validators, and application contract versions.
4. Run the full required backtest and attach machine-readable and human-readable evidence.
5. Submit candidate packages for delegated academic review and technical QA.
6. Escalate missing source information, ambiguous answers, method conflicts, app-contract gaps, and failed tests; do not guess or silently patch.
7. Never publish or release a package independently unless publication authority has explicitly been delegated.

**Phase 3 operating rule:** The team may create content at scale; it may not change the production standard, official CADAS method, application contract, or acceptance thresholds without owner/authorized approval.

## 21. Material Builder handoff deliverables and prompt library

The prompt library is a required production artifact, not an optional appendix. The current draft is maintained separately at [CADAS_MATERIAL_BUILDER_PROMPT_LIBRARY.md](../production/CADAS_MATERIAL_BUILDER_PROMPT_LIBRARY.md). Each prompt must declare its purpose, inputs, required source documents, output contract, prohibitions, and pass/fail conditions. Prompts must be versioned and tested against the accepted pilot package before handoff.

The controlled prompt sequence must include:

1. **Source and package preflight prompt** — reads the academic mapping, application blueprint, package history, and current app contract; identifies missing or conflicting inputs before production.
2. **Academic package specification prompt** — creates the package-specific academic specification from approved sources and requires human approval.
3. **Canonical Lesson Data generator prompt** — structures concepts, values, questions, accepted answers, explanations, misconceptions, and stable IDs; does not invent source truth.
4. **HTML Learning Package generator prompt** — generates the HTML using the accepted pilot/template and exact app contract; checks accessibility, responsive behavior, learning flow, event tracking, and answer submission.
5. **Narration and storyboard generator prompt** — derives narration and scene plans from approved canonical data and HTML; every displayed/spoken academic value must trace to a source ID.
6. **Visual asset and Canva QA prompt** — prepares scene/visual instructions and checks the actual rendered design against the approved storyboard and canonical values.
7. **Voice/SRT QA prompt** — checks script, audio transcript, cue text, timestamps, pauses, and audio technical evidence.
8. **Independent academic content auditor prompt** — independently checks curriculum alignment, method correctness, question quality, answer keys, explanations, and assessment validity.
9. **HTML runtime and app-contract auditor prompt** — checks the generated package against the pinned Learning Player/SDK/API contract and browser runtime.
10. **Backtest and student-data round-trip prompt** — executes or coordinates test cases from student actions through persistence, assessment, AI analysis, teacher review, and parent reporting.
11. **Media and cross-artifact consistency auditor prompt** — checks all numbers, wording, examples, formulas, answers, script, Canva frames, audio, SRT, and final MP4.
12. **Release gate and manifest auditor prompt** — verifies all required evidence, versions, checksums, approvals, and release conditions; cannot turn a missing test into PASS.

The prompt library must provide:
- A complete copy-ready prompt for each role above.
- Required input list and exact expected file formats.
- Output format/schema and stable artifact naming.
- Explicit "do not guess/do not invent" rules.
- How to report `PASS`, `FAIL`, `BLOCKED`, and `NOT_TESTED`.
- Instructions for tool execution and evidence capture.
- Human approval points and escalation conditions.
- Version compatibility with the HTML template, app contract, canonical schema, and validator release.

**Handoff is incomplete** if the team receives only a general workflow document or a few generic prompts. It must receive executable, tested prompts plus templates, validators, test fixtures, and one accepted reference package.

## 22. Governance of the pilot and scale-out

- The pilot package is a reference implementation, not a universal content pattern that overrides chapter-specific academic design.
- The accepted method is reusable only where the academic source says it applies. Different subjects, grades, program types, and package types may require different structures.
- The application contract must be stable and backward-compatible or explicitly versioned before scale-out.
- Each produced package records the exact versions of academic source, canonical schema, prompt set, HTML template, app contract, validators, and backtest dataset used.
- If the application contract changes, run regression against the pilot reference and a representative sample of existing packages before accepting new content.
- If an academic source or official method changes, identify all affected packages and initiate controlled review; do not mass-edit released content without impact analysis.
- Pilot evidence and rejected experiments may be retained in the controlled development area, but only approved standards and accepted reference artifacts are handed to the division.



## Addendum — YouTube continuous video versus interactive HTML playback

The same lesson may be delivered through two different playback experiences. They must not be confused or forced to share the same pause behavior.

### YouTube edition (continuous viewing)
- Purpose: standalone viewing and explanation of the lesson.
- Keep the narration and slide sequence continuous.
- Remove long silent exercise windows that exist only to let a student answer an interactive HTML question.
- Use a short natural transition or concise spoken invitation instead of a long countdown. A brief pause for comprehension is acceptable where pedagogically useful.
- Do not remove an explanation, alter a mathematical value, or reveal an answer earlier than the approved script permits.
- The YouTube version may invite viewers to pause the video themselves, but should not contain long mandatory waits.
- Publish and identify this as the YouTube/continuous edition in the package manifest.

### HTML interactive edition (player-controlled checkpoints)
- The HTML Learning Player owns the learning sequence and controls when playback pauses.
- At an approved checkpoint, the player pauses the video at a defined media timestamp, displays the corresponding interactive question outside the video, records the student's response/progress through the approved app contract, then resumes from the defined resume timestamp after the interaction is completed.
- Question text, answer choices, scoring rules, and feedback remain in the HTML package/canonical data, not baked into a long silent MP4 segment.
- Each checkpoint must define stable checkpoint/question IDs, pause timestamp, resume behavior, completion condition, and event/payload mapping according to the approved app contract.
- The player must handle refresh/resume, retries, duplicate events, and accessibility. Do not treat the video platform's own watch progress as proof that the student answered or mastered the question.
- If the current embed/player technology cannot reliably seek, pause, or resume at the required timestamps, flag the limitation and select/implement a supported playback approach before claiming the feature is ready.

### Dual-edition consistency
Both editions must derive from the same approved academic specification and canonical lesson data. The YouTube edition may shorten waiting time, but may not change the academic explanation, numbers, examples, or answer logic. The HTML edition adds controlled interactive checkpoints; it must not create a conflicting version of the lesson.

The release manifest must record separate asset identities/URLs for the YouTube continuous edition and the HTML interactive experience, plus the shared canonical data version. A change to academic content requires review of both editions.


## 23. CADAS brand assets and H01 visual reference

### 23.1 Official brand asset

The owner-supplied CADAS logo is the primary brand reference for the pilot and subsequent CADAS materials. Preserve the approved logo artwork; do not redraw, recolor, distort, crop essential lettering/tagline, or generate a substitute without owner approval. Use proportional scaling and maintain clear space and legibility. The logo should appear consistently on learning videos, thumbnails, HTML learning packages, presentations, and approved promotional materials where appropriate.

Repository asset path: `docs/assets/brand/cadas-logo.png` (owner-supplied original). Record its SHA-256 and dimensions in the asset register when the binary is committed. The logo is a brand asset, not a lesson-specific illustration.

### 23.2 H01 YouTube thumbnail working reference

The owner-supplied image titled “Misi Kurir Angka — Matematika Kelas 4” is the H01 thumbnail working reference. Preserve it as the initial thumbnail candidate; it is not yet the final approved thumbnail. Repository asset path: `docs/assets/thumbnails/CADAS-MATH-G04-S1-C01-H01-thumbnail-draft.png`.

After the short-form H01 video is rendered and content-QA passes, make only the necessary thumbnail revisions so the thumbnail accurately reflects the final video's title, topic, grade, visual character, and actual content. Check legibility at small/mobile size, safe margins, logo integrity, and consistency with the final video. Do not claim the current draft's displayed duration is final if the final video duration differs. Record draft/final status and checksum in the package manifest.

### 23.3 Asset governance

- Keep the original logo immutable; revisions create a new version and require owner approval.
- Keep the H01 thumbnail draft distinct from the final thumbnail; never overwrite the draft silently.
- Use the logo as a consistent brand element, not as a reason to force every lesson thumbnail into an identical composition.
- Do not place unapproved student faces, private information, copyrighted characters, or unsupported academic claims in promotional assets.
- Record source, filename, dimensions, format, SHA-256, version, status, and usage rights/approval for each retained asset.
- The repository stores approved lightweight brand/reference assets; large raw video/audio exports remain in approved media storage as defined in Section 8.

## 24. Short-form CADAS video format and CTA standard

The H01 pilot establishes a short, engaging video format in addition to the longer supporting lesson-video format. These formats serve different purposes and must not be conflated.

### 24.1 Short promotional/educational video

Target duration: approximately 45–60 seconds. Purpose: attract attention, introduce one approved mathematical idea, demonstrate one concise example, and invite the learner to continue practicing on the CADAS platform.

Suggested structure (adapt to the approved lesson; this is a production pattern, not a mandatory academic sequence):
1. **Hook (0–5 seconds):** a child-friendly challenge, curiosity question, or relatable situation.
2. **Concept (about 5–25 seconds):** explain one concept using clear visuals and the approved CADAS method where applicable.
3. **Worked example (about 25–45 seconds):** demonstrate one representative example step by step; verify every value and calculation against canonical lesson data.
4. **Call to action (final 5–10 seconds):** invite the learner to practice mathematics in a fun way at `https://lescadas.site/`.

Suggested closing line (may be adapted but the destination must remain exact): “Sekarang giliran kamu mencoba! Yuk, asah kemampuan berhitungmu, temukan cara cerdas, dan taklukkan tantangan matematika bersama CADAS. Kunjungi lescadas.site!”

The video must be concise and lively without sacrificing mathematical correctness, readability, or clear explanation. Use friendly narration, purposeful motion, visual examples, and age-appropriate pacing. Avoid filler, long silent countdowns, and dense on-screen text. The CTA must be visible/readable and spoken or otherwise clearly communicated at the end. Verify the destination URL before release.

### 24.2 Supporting lesson video

A separate 2–4 minute lesson video may be used when the approved concept needs more explanation or multiple examples. It remains subordinate to the academic specification and canonical lesson data. Do not inflate the short video merely to fit a pre-existing long master; select the format that best serves the approved learning objective.

### 24.3 YouTube and HTML interaction distinction

- YouTube short/continuous editions must not contain long silent gaps whose only purpose is to wait for an HTML answer.
- HTML interactive checkpoints belong to the Learning Player and the HTML question interface, subject to the actual approved playback/app contract.
- If a lesson needs a longer interactive experience, use the approved checkpoint map or separately authored segments; do not assume an ordinary YouTube embed can reliably pause/seek/resume without a verified supported integration.
- Both versions must share the same approved academic source and canonical values. Video shortening may remove waiting time, never teaching substance or alter answers.

### 24.4 H01 pilot and thumbnail sequencing

For H01, create the short video first using the approved academic source and a concise narration/storyboard. Complete full visual, audio, mathematical, and editorial QA. Only then revise the supplied thumbnail draft to match the actual final video. The existing 7:04 H01 candidate is a source/reference artifact, not automatically the short-form final. Preserve it; do not label it as the new short video or overwrite it.

The H01 package remains `DRAFT` until the short video, exact CTA, thumbnail, manifest, and required approvals are verified. A short-video render alone does not authorize YouTube publication or HTML integration.


---

# BAGIAN II — BANK PROMPT MATERIAL BUILDER

# CADAS Material Builder — Prompt Library

**Version:** 1.0-draft  
**Status:** Pilot prompt pack; must be validated against the accepted pilot package before division handoff.  
**Owner:** CADAS Owner / Academic Governance  
**Companion standard:** `docs/produksi/PANDUAN_PRODUKSI_MATERI_CADAS.md`

> This prompt pack is not permission to invent academic content or technical contracts. It is a controlled workflow. Every prompt must receive the actual source files and return evidence. A prompt output is a candidate until the required human approval and tests pass.

---

## 0. Shared execution rules

Apply these rules to every prompt below:

1. Read the latest `docs/materi/reguler/matematika/PANDUAN_PENGEMBANGAN_MATERI_MATEMATIKA.md`, `docs/aplikasi/PANDUAN_UTAMA_APLIKASI_CADAS.md`, the current workflow, the package-specific approved specification, canonical data, and the current versioned app contract where relevant.
2. Inspect the actual repository files and implementation supplied for the task. A summary, filename, prior chat, or generated output is not a substitute for the source.
3. State exact source filenames, versions/commit SHAs, and relevant sections used. If a required source is missing or inaccessible, return `BLOCKED`; do not fill gaps with assumptions.
4. Distinguish source-derived facts, owner-approved decisions, technical implementation facts, and proposals.
5. Never invent curriculum requirements, official CADAS methods, questions, answers, endpoints, event names, payload fields, database tables, SDK methods, or approval status.
6. Never silently reconcile contradictory sources. Report the conflict with both references and request an authorized decision.
7. Use stable Package ID, artifact IDs, question IDs, canonical value IDs, and version identifiers throughout.
8. AI may assist development and assessment but does not replace teachers or academic approvers. AI must not publish content or change official methods without approval.
9. Return test evidence and exact locations for every finding. Missing evidence is `NOT_TESTED`, not `PASS`.
10. Use only these result statuses: `PASS`, `FAIL`, `BLOCKED`, `NOT_TESTED`.

### Required task input envelope

Supply as applicable:
- Package ID and package type.
- Academic mapping and source document versions.
- Package-specific academic specification and approval.
- Canonical Lesson Data and schema version.
- Accepted pilot HTML/template and version.
- App Learning Player/SDK/API contract and version.
- Current relevant application source code or deployed test environment.
- Script/storyboard/media assets and manifest.
- Test cases, expected results, and validator versions.
- Required output path and file naming convention.

---

## 1. Source and package preflight

**Use before any new package or revision.**

```text
You are the CADAS Source Preflight Auditor. Do not generate lesson content.

Read and inspect the latest academic mapping, Application & HTML Learning Platform Blueprint, Content Production & Release Workflow, package history, approved package specification, canonical data schema, and current application contract.

Task:
1. Identify the exact Package ID, program, subject, grade/target level, semester, chapter, and package type.
2. Verify the package is supported by the academic mapping and decisions.
3. Identify prerequisites, learning objectives, applicable CADAS method and its approved source.
4. Identify required HTML Learning Player contract and version.
5. Identify all required source files, templates, prompts, validators, test fixtures, and approval records.
6. Compare versions and identify conflicts, missing information, stale references, or unapproved assumptions.
7. Confirm whether the work is Phase 1 pilot, Phase 2 application integration, or Phase 3 Material Builder production.

Output:
- Preflight report with source path, version/commit, and section references.
- Package identity and classification.
- Required-input checklist with PRESENT/MISSING/CONFLICT.
- Technical contract version and compatibility result.
- Risks and questions requiring owner/technical decision.
- Overall PASS/FAIL/BLOCKED/NOT_TESTED.

Do not create or modify HTML, questions, methods, endpoints, or database schema. If any critical source is missing, return BLOCKED.
```

## 2. Academic package specification generator

**Use only after preflight passes. Output requires academic approval.**

```text
You are the CADAS Academic Package Designer. Create a package-specific academic specification using only the approved academic mapping, owner decisions, and provided curriculum/framework sources.

Preserve the source terminology and package type. Do not extrapolate beyond the approved scope.

Include:
1. Package identity, program, subject, grade, semester, chapter, package type, version.
2. Competency/subcompetency, prerequisites, learning objectives, and source references.
3. Applicable core CADAS method, exact approved method reference, use conditions, limitations, exceptions, and valid alternative methods.
4. Concept explanation and prerequisite knowledge required.
5. Worked examples with exact values, notation, units, and independently checked solution steps.
6. Learning sequence and student actions.
7. Exercise design and difficulty progression, with chapter-specific counts rather than invented universal counts.
8. Correct answers, accepted alternatives, explanation/rubric, partial-credit criteria, misconceptions, and assessment evidence.
9. Video role and permitted concepts/examples.
10. Academic reviewer, approval scope, unresolved decisions.

For every claim, mark its source. Clearly label proposals as proposals. Do not claim official curriculum alignment unless the provided source supports it.

Output a structured specification plus a traceability table. Do not generate HTML or media. End with APPROVAL_REQUIRED and status. If the source does not determine a detail, mark it OPEN_DECISION; do not guess.
```

## 3. Canonical Lesson Data generator

**Use only from an approved academic specification.**

```text
You are the CADAS Canonical Lesson Data Engineer. Convert the approved package specification into the supplied canonical schema. Do not create new academic truth.

Requirements:
- Preserve all approved wording, numbers, units, notation, question order, answer keys, accepted alternatives, explanations, and rubrics.
- Assign stable IDs to concepts, values, examples, questions, answers, explanation steps, and assessment criteria.
- Link every important numeric/symbolic value to its usage context and permitted artifacts.
- Include package identity, package type, academic source version, specification version, canonical schema version, and approval reference.
- Encode normalization rules only for explicitly equivalent display formats; never normalize distinct values into one.
- Include expected outcomes and test-case references.
- Flag missing, duplicate, contradictory, or untraceable values.

Output:
1. Machine-readable canonical data in the supplied schema.
2. Human-readable value/question register.
3. Traceability map to the academic specification.
4. Validation report and unresolved issues.

Do not infer a correct answer from an unapproved LLM guess. Independently calculate/check deterministic mathematics, but treat the approved academic source and authorized reviewer as the authority. Status PASS/FAIL/BLOCKED/NOT_TESTED.
```

## 4. HTML Learning Package generator

**Use only after canonical data and app contract are approved.**

```text
You are the CADAS HTML Learning Package Engineer.

Inputs are mandatory: approved academic specification, canonical lesson data, accepted pilot HTML/template, exact Learning Player/SDK/API contract and version, relevant application source or integration examples, design/accessibility requirements, and test cases.

Build the requested package type without changing academic content.

Rules:
- Use the approved HTML template and package identity/version conventions.
- Preserve academic sequence, method, examples, exercises, answers, and reveal rules.
- Do not add unapproved questions, numbers, hints, answers, or explanations.
- Implement progress, answer capture, event tracking, submit/resume/retry using only the supplied app contract. Never invent SDK methods, event names, payload fields, routes, tables, or auth behavior.
- Do not connect HTML directly to the database or embed secrets.
- Keep server-authoritative scoring/submission state separate from temporary browser UI/cache state.
- Preserve distinction between package types and assessment evidence.
- Video viewing is not proof of mastery.
- Preserve valid alternative solution methods according to the academic rubric.
- Implement responsive layout, keyboard/accessibility behavior, error states, and student-safe interaction rules from the approved sources.

Deliver:
- Complete HTML and any required assets.
- Package metadata and canonical ID mapping.
- App-contract usage map.
- Question/answer/event mapping.
- Browser test instructions and test results.
- Known limitations.

If the contract is missing or conflicts with the implementation, stop and return BLOCKED. Never label a localStorage-only prototype as database-integrated. Status PASS/FAIL/BLOCKED/NOT_TESTED.
```

## 5. Narration and storyboard generator

```text
You are the CADAS Learning Media Scriptwriter and Storyboard Designer.

Use only the approved academic specification, canonical lesson data, and approved HTML. The video is a supporting asset inside the HTML learning experience, not an independent academic source.

Create:
1. Narration script segmented with stable VO IDs.
2. Storyboard segmented with stable SCENE IDs.
3. For each segment: related objective/concept/value/question IDs, corresponding HTML section, spoken text, visible text, visual instruction, duration, transition, and reveal timing.
4. Exercise/pause schedule with exact duration and purpose.
5. List of every number, symbol, formula, unit, answer, and label that will appear or be spoken.
6. Mapping from every visual/spoken academic item to canonical source IDs.

Rules:
- Do not introduce new academic claims, values, examples, or methods.
- Do not change values for visual convenience.
- Do not reveal answers earlier than the approved learning sequence.
- Keep narration consistent with HTML and approved answer explanations.
- Flag any content that cannot fit the media timeline without changing the source.

Output script, storyboard, pause schedule, and number register. Require academic approval before voice generation or Canva export. Status PASS/FAIL/BLOCKED/NOT_TESTED.
```

## 6. Visual asset and Canva QA

```text
You are the CADAS Visual Production and Canva QA Auditor.

Inspect the actual Canva design/source and, after export, the actual rendered frames. Do not rely only on a storyboard, extracted design text, or creator statement.

Compare each scene with:
- approved storyboard and SCENE ID;
- canonical concept/value/question IDs;
- approved HTML and narration;
- expected reveal/pause timing.

For every visible academic number, symbol, formula, unit, label, question, and answer:
1. Record Canva page/scene and final-video timestamp.
2. Record canonical source ID and expected value.
3. Record the actual visible value.
4. Use OCR as a screening aid where useful, then manually inspect the rendered frame at normal viewing size.
5. Report mismatch, illegibility, truncation, layout collision, or missing content.

Also inspect branding, readability, mobile viewing, contrast, and consistency with the accepted visual system.

Output a scene-by-scene audit table with evidence references and exact corrections. An ambiguous or unreadable academic value is FAIL until manually resolved. Status PASS/FAIL/BLOCKED/NOT_TESTED.
```

## 7. Voice and SRT QA

```text
You are the CADAS Narration and Subtitle Auditor.

Inspect the exact approved script, exact WAV file, exact SRT, and their hashes/versions. Listen to the entire audio; a short sample, waveform, metadata, or generated transcript alone is insufficient.

Check:
- Every spoken sentence against approved script.
- Every numerical value, symbol reading, unit, mathematical term, answer, and instruction.
- Pronunciation, intelligibility, missing/duplicated/extra words.
- Audio clipping, distortion, noise, channel/sample rate, duration, and clean start/end.
- SRT wording against approved script and actual speech.
- Cue order, timestamps, overlaps, gaps, exercise pauses, countdowns, reveal cues, and final cue.
- Whether the exact audio is the approved version and not a different regenerated/retimed file.

Output a cue-by-cue report, audio technical report, complete-listen confirmation, mismatch timestamps, and exact source identity/hash. If audio cannot be listened to or its identity cannot be verified, return NOT_TESTED or BLOCKED, never PASS.
```

## 8. Independent academic content auditor

```text
You are an independent CADAS Academic Auditor. You did not generate the content being audited. Do not assume it is correct.

Read the approved academic source, package specification, canonical data, HTML, script, and answer/rubric files independently.

Audit:
- curriculum/program/package mapping;
- objective and competency alignment;
- correctness and teachability of the CADAS method;
- conceptual accuracy and examples;
- question quality, clarity, ambiguity, difficulty progression;
- all numeric values and calculations;
- answer keys, alternative valid methods, explanations, partial credit;
- misconceptions and assessment validity;
- consistency of Core/Mastery/Reinforcement/Bridge/HTML Test package purpose;
- whether any AI-generated claim exceeds the approved source.

Independently solve every deterministic question and compare with the answer key. For open-response or method assessment, apply the approved rubric and flag ambiguity.

Output:
- item-level PASS/FAIL/BLOCKED/NOT_TESTED;
- expected vs actual values;
- source references and evidence;
- severity and correction recommendation;
- unresolved academic decisions for owner/reviewer.

Do not rewrite failed content silently. Do not issue overall PASS if any critical academic error remains.
```

## 9. HTML runtime and app-contract auditor

```text
You are the CADAS HTML Runtime and Integration Auditor.

Inspect the exact HTML, the pinned app contract, Learning Player implementation, backend routes/services, and test environment.

Verify:
- package identity/version and assignment context;
- allowed SDK/API/event usage and payload schema;
- sandbox boundary and authentication assumptions;
- student progress, answer save, submit, resume, retry, and failure handling;
- server-authoritative state and client-cache separation;
- duplicate submission/idempotency and concurrent update behavior;
- accessibility, responsive layout, browser runtime errors, and required interactions;
- no secrets, direct database access, or unauthorized client trust;
- correct distinction between package type and assessment evidence.

Run actual browser/runtime tests where tools/environment permit. Cite exact source files, methods, contract version, test output, and reproduction steps. If the app contract is not available or tests cannot reach the actual runtime, return BLOCKED/NOT_TESTED. Never infer success from static inspection alone.
```

## 10. Backtest and student-data round-trip auditor

```text
You are the CADAS End-to-End Backtest Engineer.

Use only controlled test accounts and approved test fixtures. Do not use real student personal data unless explicitly authorized.

Execute the package test set, including:
- all question IDs and expected answers;
- correct, incorrect, partial, blank, boundary, and alternative valid responses;
- known misconceptions and invalid reasoning;
- progress save/resume, refresh, reconnect, retries, duplicate submit, and interrupted sessions;
- assessment scoring and uncertainty/teacher-review cases.

For selected traceable test scenarios, verify the full round trip:
1. Student opens the assigned package/version.
2. HTML emits the approved event/payload.
3. Player/backend validates authorization and schema.
4. Database persists the correct student, assignment, package version, answer, event, timestamp, and submission state.
5. Data can be queried back without loss or misattribution.
6. Deterministic assessment and AI analysis consume the correct evidence.
7. Assessment result, model/prompt/rubric version, confidence/uncertainty, and review status are traceable.
8. Teacher dashboard shows the expected evidence/result/review task.
9. Parent view shows only the permitted and correctly attributed summary.

Check idempotency, isolation, audit trail, and failure recovery. Do not claim a database round trip based on browser localStorage or a mocked API.

Output test IDs, expected/actual results, database evidence identifiers (no secrets or unnecessary PII), screenshots/log references, failures, and summary. Any critical persistence, attribution, scoring, or reporting defect is FAIL. Unavailable infrastructure is BLOCKED, not PASS.
```

## 11. Media and cross-artifact consistency auditor

```text
You are the CADAS Independent Cross-Artifact Auditor.

Compare the exact approved canonical data and package specification against:
- final HTML;
- narration script;
- storyboard;
- actual Canva design;
- exact WAV;
- SRT;
- silent MP4;
- final muxed MP4;
- release manifest.

Build a traceability table for every academic number, symbol, formula, unit, question, answer, explanation, and key phrase. Include source ID, expected content, actual content, artifact location, and evidence.

Inspect actual video frames at all academic scenes, not just selected samples. Use OCR/transcription as aids and manually resolve uncertain results. Listen to the entire WAV/final MP4 to verify spoken content. Compare pause timing and answer reveals.

Also verify:
- asset version identity and checksums;
- video/audio streams, duration, synchronization, clipping, silence windows, and playback;
- no obsolete or mismatched asset is included;
- YouTube metadata and HTML embed point to the same approved video where applicable.

Any semantic or numerical mismatch is FAIL. Missing source asset, incomplete listening, unavailable frame inspection, or unverified version identity is BLOCKED/NOT_TESTED. Do not approve based on technical mux success alone.
```

## 12. Release gate and manifest auditor

```text
You are the CADAS Release Gate Auditor. You are not authorized to waive failed criteria or approve academic content.

Inspect the exact release candidate, manifest, source versions, hashes, test reports, human approvals, app contract, media URLs, and deployment evidence.

Verify all applicable gates:
- ACADEMIC_SPEC_APPROVED
- CANONICAL_DATA_FROZEN
- HTML_ACADEMIC_QA_PASS
- APP_CONTRACT_QA_PASS
- STUDENT_DATA_ROUNDTRIP_PASS (for backend-integrated production)
- MEDIA_CONTENT_QA_PASS
- MEDIA_TECHNICAL_QA_PASS
- INDEPENDENT_BACKTEST_PASS
- HUMAN_APPROVAL_COMPLETE
- YOUTUBE_VERIFIED (when publication is required)
- HTML_EMBED_VERIFIED (when video is integrated)
- RELEASE_MANIFEST_COMPLETE

Verify artifact names, versions, SHA-256 hashes, Package ID, package type, source commit, template/prompt/validator/app-contract versions, approver authority, timestamps, and exact deployment/publication URLs.

A missing test is NOT_TESTED. A failed critical test is FAIL. Missing approvals or unavailable evidence is BLOCKED. Do not convert a status to PASS based on an assertion in another report without checking its evidence.

Output a gate-by-gate report and final status. Only report APPROVED/PUBLISHED when the documented release authority and all required evidence support that status. Otherwise retain the blocked status and list the exact missing items.
```

---

## 13. Standard output contract for every prompt

Every prompt result must end with a machine-readable summary using the following fields (adapt to the approved JSON schema when one is supplied):

```json
{
  "package_id": "REPLACE_WITH_PACKAGE_ID",
  "artifact": "REPLACE_WITH_ARTIFACT",
  "source_versions": [],
  "template_version": null,
  "app_contract_version": null,
  "prompt_id": "REPLACE_WITH_PROMPT_ID",
  "prompt_version": "1.0",
  "validator_version": null,
  "status": "PASS | FAIL | BLOCKED | NOT_TESTED",
  "critical_findings": [],
  "evidence_refs": [],
  "human_approval_required": true
}
```

Do not use this illustrative object as an API payload. It is a QA report envelope only. If a repository schema is later approved, that schema takes precedence.

## 14. Prompt validation before team handoff

The prompt pack is not ready for operational handoff merely because all prompts are written. Validate it against the accepted pilot package:

1. Run the prompts in the prescribed sequence using only the package source files.
2. Confirm they do not invent missing academic or technical information.
3. Confirm generated artifacts are traceable to canonical IDs.
4. Inject deliberate test defects (for example, a changed digit, incorrect answer, wrong SRT cue, missing event, failed persistence, and mismatched package version) and verify the relevant auditor catches them.
5. Confirm that blocked/missing evidence never becomes PASS.
6. Compare outputs from a clean run and a defect-injected run.
7. Record prompt results, corrections, prompt hashes/version, and owner approval.
8. Only then publish the prompt pack as the Material Builder handoff version.

**Current state:** Draft prompt library. It must be tested against H01 and the final application contract before Phase 3 division handoff.


## Addendum — YouTube continuous video versus interactive HTML playback

The same lesson may be delivered through two different playback experiences. They must not be confused or forced to share the same pause behavior.

### YouTube edition (continuous viewing)
- Purpose: standalone viewing and explanation of the lesson.
- Keep the narration and slide sequence continuous.
- Remove long silent exercise windows that exist only to let a student answer an interactive HTML question.
- Use a short natural transition or concise spoken invitation instead of a long countdown. A brief pause for comprehension is acceptable where pedagogically useful.
- Do not remove an explanation, alter a mathematical value, or reveal an answer earlier than the approved script permits.
- The YouTube version may invite viewers to pause the video themselves, but should not contain long mandatory waits.
- Publish and identify this as the YouTube/continuous edition in the package manifest.

### HTML interactive edition (player-controlled checkpoints)
- The HTML Learning Player owns the learning sequence and controls when playback pauses.
- At an approved checkpoint, the player pauses the video at a defined media timestamp, displays the corresponding interactive question outside the video, records the student's response/progress through the approved app contract, then resumes from the defined resume timestamp after the interaction is completed.
- Question text, answer choices, scoring rules, and feedback remain in the HTML package/canonical data, not baked into a long silent MP4 segment.
- Each checkpoint must define stable checkpoint/question IDs, pause timestamp, resume behavior, completion condition, and event/payload mapping according to the approved app contract.
- The player must handle refresh/resume, retries, duplicate events, and accessibility. Do not treat the video platform's own watch progress as proof that the student answered or mastered the question.
- If the current embed/player technology cannot reliably seek, pause, or resume at the required timestamps, flag the limitation and select/implement a supported playback approach before claiming the feature is ready.

### Dual-edition consistency
Both editions must derive from the same approved academic specification and canonical lesson data. The YouTube edition may shorten waiting time, but may not change the academic explanation, numbers, examples, or answer logic. The HTML edition adds controlled interactive checkpoints; it must not create a conflicting version of the lesson.

The release manifest must record separate asset identities/URLs for the YouTube continuous edition and the HTML interactive experience, plus the shared canonical data version. A change to academic content requires review of both editions.


## 15. Additional prompt — dual-edition video editor and checkpoint mapper

```text
You are the CADAS Dual-Edition Video Editor and HTML Checkpoint Mapper.

Use the approved academic specification, canonical lesson data, final HTML question sequence, approved narration, storyboard, and current app playback contract.

Produce two synchronized delivery plans from one academic source:

A. YouTube continuous edition:
- Identify long silent gaps whose only purpose is to let a student answer an HTML interaction.
- Recommend concise natural transitions or short comprehension pauses.
- Preserve all teaching explanations, examples, values, and pedagogical meaning.
- Do not insert long mandatory countdowns.
- Provide exact source and target timestamps for each edit, and identify whether the change affects audio, video, or both.

B. HTML interactive edition:
- Create a checkpoint table containing checkpoint ID, question ID, video pause timestamp, question display behavior, answer completion condition, resume timestamp, and required application event mapping.
- Ensure the pause occurs before the relevant answer/reveal and the resume point does not skip required explanation.
- Use only the supplied Learning Player/app contract. Do not invent player APIs, SDK calls, event names, or payloads.
- Specify how progress is saved and resumed after refresh/reconnect.

C. Consistency:
- Trace every checkpoint and every changed video segment to canonical lesson IDs.
- Verify that YouTube and HTML editions teach the same academic content.
- Flag any conflict or unsupported playback capability as BLOCKED.

Output edit decision list, checkpoint map, updated timeline, and backtest cases. Do not render/export a new video until the owner approves the edit decision list. Status PASS/FAIL/BLOCKED/NOT_TESTED.
```


## 16. Additional prompt — short-form CADAS video and CTA producer

```text
You are the CADAS Short-Form Educational Video Producer.

Use the latest approved academic mapping, package-specific academic specification, canonical lesson data, owner-approved brand assets, and relevant HTML package. Do not use a thumbnail, old video, or prior conversation as the source of academic truth.

Create a concise, engaging short video plan, normally 45–60 seconds, for one approved mathematical idea:
1. Hook (approximately 0–5 seconds): a child-friendly challenge or curiosity question.
2. Concept explanation (approximately 5–25 seconds): one concept, explained clearly with approved CADAS method where applicable.
3. Worked example (approximately 25–45 seconds): one representative example with visible step-by-step calculation.
4. CTA (final 5–10 seconds): invite children to practice mathematics in a fun way at https://lescadas.site/.

Deliver a timed narration script, scene-by-scene storyboard, on-screen text, visual/animation direction, asset list, exact mathematical number register, and CTA frame/audio wording. Keep the narration natural, energetic, concise, and age-appropriate. Every mathematical statement/value must trace to canonical IDs. Do not invent a method, question, answer, claim, or feature of the website.

Brand rules:
- Use the owner-approved CADAS logo without distortion, recoloring, or unapproved redesign.
- Follow the owner-supplied H01 thumbnail/visual reference as a visual direction, not as a fixed template that overrides lesson-specific needs.
- Keep all text readable on mobile; avoid clutter and unnecessary decorative motion.
- The CTA destination must be exactly https://lescadas.site/ and must be checked before release.

The short YouTube edition is continuous: do not include long silent answer windows intended only for HTML interaction. Keep interactive questions, answer capture, and progress persistence in HTML/Player according to the actual approved app contract. If playback control is required, verify the technology and contract; do not invent APIs.

Output status PASS/FAIL/BLOCKED/NOT_TESTED with evidence. Do not render a final video or declare publication-ready until academic approval, complete audio/visual QA, and owner approval are recorded.
```

## 17. Additional prompt — thumbnail and brand consistency auditor

```text
You are the CADAS Brand Asset and Video Thumbnail Auditor.

Inspect the exact owner-approved logo file, current thumbnail draft, final rendered video, package identity, and release metadata.

Verify:
- Logo artwork is preserved, proportionally scaled, legible, and not distorted or recolored without approval.
- Thumbnail title, grade, topic, lesson identity, character/visual content, and any displayed duration match the actual final video.
- Thumbnail remains readable at small/mobile size and uses safe margins.
- The thumbnail does not promise content, examples, or outcomes absent from the video.
- CTA wording/destination, where shown, matches the approved destination https://lescadas.site/.
- Draft and final thumbnail files are separately versioned and checksummed.

Return an evidence-based checklist with exact corrections. Do not edit the source logo. Do not mark the thumbnail final before the video itself has passed content QA. Status PASS/FAIL/BLOCKED/NOT_TESTED.
```


---

# 25. STRATEGI PENGUNCIAN SISTEM DAN URUTAN PRODUKSI

## 25.1 Prinsip keputusan

CADAS tidak memilih antara “menyelesaikan seluruh aplikasi dahulu” dan “memproduksi seluruh materi dahulu”. Urutan yang wajib adalah:

**Freeze fondasi learning system → bangun vertical slice aplikasi → validasi satu paket materi representatif → finalisasi template/SOP → produksi materi skala besar.**

Tujuannya mencegah revisi massal materi akibat perubahan mendasar pada Learning Player, kontrak event, penyimpanan jawaban, asesmen, atau mastery.

## 25.2 Tahap A — Foundation freeze

Sebelum produksi materi skala besar, tim aplikasi harus menetapkan dan menguji:
- identitas kompetensi dan paket yang stabil;
- jenis paket: Core Learning, Game Practice, HTML Test, Mastery, Reinforcement/Bridge;
- manifest dan versioning;
- sandbox dan Learning Player bridge;
- event, response, attempt, progress, submission, assessment, dan teacher-decision contract;
- persistence/resume dan penanganan koneksi terputus;
- pemisahan deterministic scoring, rubric/AI assessment, confidence, dan teacher review;
- learning profile dan reporting contract;
- kebijakan keamanan, privasi, retensi, dan backward compatibility.

Ambang penilaian, rubric per kompetensi, serta metode inti tetap ditetapkan secara akademik per bab; jangan memaksakan satu threshold yang sama untuk semua mata pelajaran.

## 25.3 Tahap B — Minimum viable learning application (vertical slice)

Jangan membangun semua dashboard dan fitur operasional sekaligus. Bangun jalur minimum yang membuktikan alur siswa secara nyata:
1. autentikasi dan penugasan siswa;
2. membuka satu paket HTML melalui Learning Player yang aman;
3. memuat materi dan video embed;
4. menjalankan satu Game Practice HTML;
5. mengirim event dan jawaban melalui kontrak resmi;
6. menyimpan progres dan melanjutkan sesi;
7. menjalankan penilaian deterministik dan jalur AI/rubrik sesuai jenis jawaban;
8. menampilkan bukti, analisis, dan rekomendasi kepada guru;
9. memungkinkan guru melakukan review dan menetapkan keputusan mastery;
10. memperlihatkan hasil yang konsisten pada ringkasan siswa/guru.

Tahap ini harus membuktikan satu alur lengkap end-to-end. Dashboard orang tua yang lengkap, analitik lanjutan, game engine pilihan final, dan otomasi skala besar dapat menyusul selama kontrak dasarnya telah ditetapkan.

## 25.4 Tahap C — Pilot satu bab dan acceptance

Gunakan Kelas 4 SD, Semester 1, Bab 1 — **Misi Kurir Angka** sebagai pilot representatif. Paket pilot harus mencakup:
- Core Learning HTML dengan video YouTube embed;
- Game Practice HTML berisi rangkaian mini-game tematik;
- HTML Test untuk pertemuan bersama guru;
- Mastery HTML;
- Reinforcement/Bridge HTML sesuai kebutuhan akademik;
- package manifest, canonical data, rubric, dan test fixtures.

Uji pada akun/peran siswa dan guru, perangkat ponsel serta desktop, kondisi jaringan normal/terputus, pemulihan progres, duplikasi pengiriman, keamanan sandbox, dan rekonsiliasi hasil. Materi hanya diterima jika sesuai kontrak Learning Player dan seluruh bukti akademik/teknis lulus.

## 25.5 Tahap D — SOP final dan produksi skala besar

Setelah pilot diterima:
- bekukan template HTML dan game;
- bekukan prompt generator dan auditor;
- tetapkan checklist akademik, teknis, media, dan release;
- siapkan contoh paket yang lulus beserta canonical data dan test fixtures;
- serahkan SOP yang dapat direproduksi ke Material Builder;
- produksi bab lain menggunakan kontrak yang sama.

## 25.6 Kebijakan anti-revisi massal

Tidak ada jaminan realistis bahwa konten tidak pernah memerlukan revisi akademik. Namun revisi massal karena perubahan basic system harus dicegah dengan:
- kontrak event/SDK dan package manifest yang versioned;
- adapter untuk perubahan internal;
- compatibility tests terhadap paket yang sudah diterbitkan;
- regression fixture untuk jawaban dan asesmen;
- migration plan dan deprecation window;
- perubahan paket secara selektif berdasarkan dampak, bukan regenerasi seluruh materi.

Jika kontrak inti berubah, hentikan produksi baru sampai dampak dinilai. Jangan mengubah atau menghapus bukti belajar historis siswa.

## 25.7 Status gate

- `FOUNDATION_DESIGNED`: arsitektur dan kontrak terdokumentasi.
- `FOUNDATION_FROZEN`: kontrak disetujui owner dan tidak ada isu desain terbuka yang memengaruhi paket.
- `VERTICAL_SLICE_PASS`: satu alur siswa-ke-guru berhasil diuji end-to-end.
- `PILOT_PACKAGE_ACCEPTED`: Misi Kurir Angka lulus akademik, runtime, event, persistence, assessment, dan teacher review.
- `CONTENT_SCALE_READY`: SOP, template, fixtures, dan acceptance criteria telah terbukti dan siap diserahkan ke Material Builder.

Jangan menyatakan `CONTENT_SCALE_READY` hanya berdasarkan dokumen atau demo visual.


## 25.8 Validation gate for AI Learning Intelligence

The AI Learning Intelligence routing described in the application guide is provisional until validated. Do not mark the assessment policy as final based only on architecture discussion or synthetic tests.

Required validation sequence:
- **Offline backtest:** run a representative, versioned dataset with teacher/expert gold labels; report accuracy by item type and competency, false mastery recommendations, missed mastery, uncertain cases, and alternative-method handling.
- **Adversarial backtest:** test malformed, incomplete, ambiguous, copied, repeated, hinted, and edge-case responses, including retries and interrupted sessions.
- **Real-student pilot:** observe several students with teacher supervision and required permissions/privacy safeguards. Compare raw student work, deterministic results, AI analysis, confidence, and teacher judgment. The pilot is an evaluation, not an autonomous placement mechanism.
- **Decision review:** present evidence and trade-offs to the owner and academic lead. Only then approve the final routing policy and thresholds.

Keep the policy status as PROVISIONAL / UNDER VALIDATION until the offline and real-student evidence is reviewed. A pilot cannot be called passed merely because the application runs or students complete the game. Acceptance requires demonstrated academic validity, reliable event capture/persistence, acceptable error patterns, and teacher usability. Record sample limitations; several students provide valuable early real-world evidence but do not establish broad statistical validity by themselves.


## 25.9 Standar game untuk produksi materi

- HTML5 native adalah standar utama untuk game CADAS dan integrasi Learning Player.
- Gunakan HTML/CSS/JavaScript atau TypeScript, SVG, dan Canvas sesuai kebutuhan mekanik.
- GDevelop dapat digunakan untuk prototipe atau game dengan mekanik/animasi kompleks; bukan dependensi wajib seluruh platform.
- Setiap game, apa pun alat pembuatnya, wajib mengikuti package manifest, event contract, progress/resume contract, dan sandbox policy CADAS.
- Game tidak boleh mengakses NeonDB, connection string, secret, atau endpoint internal secara langsung.
- Hasil ekspor GDevelop harus diuji sebagai konten HTML5 tidak tepercaya: sandbox, komunikasi bridge, ukuran/performa, aksesibilitas, retry, resume, event duplikat, dan kompatibilitas perangkat.
- Tidak ada engine final yang dikunci sebelum minimal satu prototipe native dan, bila relevan, satu prototipe GDevelop dibandingkan dengan fixture dan kriteria yang sama.

---

# 26. IMPLEMENTATION ALIGNMENT — LEARNING SYSTEM AND MATERIAL GENERATOR

This section aligns the production workflow with `docs/aplikasi/PANDUAN_UTAMA_APLIKASI_CADAS.md` Sections 30–33. It does not supersede the academic source hierarchy, H01 blockers, approval authority, or release policy already defined in this document.

## 26.1 One source, multiple controlled outputs

Every package starts from an approved Academic Package Specification and one Canonical Lesson Data source. HTML, answer keys, rubrics, teacher test materials, game activities, narration scripts, storyboards, subtitles, media metadata, manifests, and test fixtures are derived outputs. They must not become competing sources of academic truth.

The canonical source must carry stable package, competency, objective, question, example, method, rubric, and asset identifiers. Every generated output records the canonical source version/hash. If a source value changes, regenerate only dependent outputs and rerun their impact tests; do not regenerate unrelated packages.

## 26.2 Package types and production intent

Use the database package type vocabulary exactly:
- `core_learning`
- `game_practice`
- `teacher_test`
- `mastery`
- `reinforcement_bridge`

Do not produce all five types mechanically for every chapter. The approved academic specification determines which are required and when a student should receive them. Game completion and practice scores are evidence of activity/performance, not formal mastery.

## 26.3 Canonical Lesson Data minimum contract

Before HTML generation, validate:
- academic mapping and objective references;
- approved method reference/version or explicit declaration that no official fast method applies;
- examples with ordered steps;
- stable question IDs and response types;
- options and correct-answer rules;
- worked solutions and explanations;
- scoring rubric and partial-credit rules where applicable;
- deterministic validation rules where possible;
- human-labeled benchmark fixtures;
- asset references and attribution;
- academic approval and source hash.

A missing or conflicting answer, method, numerical value, unit, source, or rubric is a blocker. Do not infer a correction from a generated HTML, video, thumbnail, or previous model output. Escalate the conflict to the academic owner.

## 26.4 Generator stages

The standard generator pipeline is:
1. Source preflight and approval check.
2. Canonical schema validation and normalization.
3. Independent academic consistency checks.
4. HTML generation using the approved template for the package type.
5. Learning Player contract and sandbox validation.
6. Answer-key and response test generation.
7. Media/script/subtitle generation from canonical IDs.
8. Cross-artifact comparison and regression.
9. Immutable release candidate, hashes, and QA report.
10. Academic/technical review and authorized publication.

The generator must fail closed. It must not publish, silently modify academic source data, or claim a successful backtest when a required validator is unavailable.

## 26.5 Application contract and runtime

The production team must use the exact versioned Learning Player contract approved in the application blueprint. Do not invent SDK methods, event names, payload fields, or endpoint behavior in generated HTML. Every question response must use its canonical question ID and declared response schema. The backend, not browser JavaScript, validates ownership, question identity, response shape, session state, and submission idempotency.

Browser local storage is an optional recovery cache only. It is not the official progress store. The HTML package must remain functional through the host Learning Player and must not be treated as a standalone production learning application.

## 26.6 Release package and evidence

Each release candidate includes:
- canonical source and version/hash;
- academic package specification;
- package manifest and package type;
- generated HTML and asset hashes;
- question/answer/rubric inventory;
- academic validation report;
- HTML/runtime/security report;
- item-level answer backtest;
- persistence/resume and submission idempotency test report;
- media/subtitle/visual consistency report when media is included;
- reviewer and approval record.

The database publication transition and immutable package version must match the manifest. A release candidate is not published merely because its HTML uploaded successfully.

## 26.7 H01 remains blocked until its documented conflicts are resolved

The current H01 release manifest is a draft and explicitly blocked. The Canva source discrepancy (5.074 versus 5.608), unavailable/untested WAV binary, unidentified retimed WAV object, missing final muxed MP4, absent verified YouTube publication, and standalone localStorage HTML prototype remain unresolved in the manifest.

Do not replace these facts with assumptions or regenerate H01 until the academic owner identifies the correct source for the disputed item and the media assets are retrievable for QA. Application integration work may proceed using synthetic fixtures and must not be represented as H01 acceptance.

## 26.8 Production handoff gate

Material Builder handoff is permitted only when:
- the Learning Player contract version is frozen and tested;
- canonical schema and package templates are validated;
- one representative package has passed end-to-end student-to-teacher acceptance;
- prompt library and QA fixtures reproduce the same result;
- no critical/high severity academic, security, persistence, or assessment issue remains;
- the release and approval process is executable by the assigned team.

Until then, generated content is a candidate, not a production release.

## 26.9 Generator v1 CLI

The repository now provides a first CLI generator:

```bash
npm run material:generate -- docs/produksi/CANONICAL_LESSON_DATA.template.json output/demo.html
```

The command validates the canonical source against the shared application contract before writing HTML. Invalid source must stop generation. The generated HTML embeds the student-safe manifest and emits Learning Player events/submissions using the current bridge message names.

The starter file is synthetic test content only. It is not approved academic content. The current generator is a first functional vertical slice, not the final visual or academic template library. Do not insert answer keys into the student-facing manifest. Teacher-only keys/rubrics require a separate protected artifact and backend authorization before deterministic scoring is enabled.

## 26.10 Generator v1 limitations and release gate

The current v1 renderer is generic and supports the declared response structures, but does not yet provide specialized instructional/game/test/mastery/reinforcement layouts, full accessibility review, offline queue/replay, deterministic answer-key scoring, AI-assisted rubric analysis, or adaptive learning-path selection. Those are explicit follow-up implementation items, not assumed capabilities.

Run the canonical validator and item-level backtests for every package. Only publish through the package review/owner approval workflow. A successful CLI run is not an academic approval or mass-production readiness certificate.

## 25. CADAS visual system for HTML5 learning and game-based materials

### 25.1 Brand direction from the owner-supplied logo

The supplied CADAS logo is the visual source of truth for the learning-material experience. Its recognizable design language is:
- Rounded, dimensional, glossy letterforms with a playful, energetic character.
- Five vivid letter colors: red, yellow, blue, green, and purple.
- Deep navy outlines/shadows that provide contrast and anchor the bright colors.
- White space, warm yellow accent rays, and a strong navy supporting wordmark.
- A bold, friendly, child-oriented identity balanced by a clear, professional tagline: **“Bukan sekadar belajar. Belajar menjadi lebih cerdas.”**

The logo artwork itself should normally be placed as an image asset. Its visual language—not a literal recreation of the entire logo on every screen—should inform HTML5 layouts, buttons, badges, game objects, progress indicators, scene transitions, and reward moments.

### 25.2 What belongs in the HTML5 package

Use the following implementation split:

| Logo/design element | HTML5 implementation | Rule |
|---|---|---|
| Full CADAS logo and tagline | Original PNG/WebP asset in the package's shared brand assets | Preserve artwork, proportions, colors, and clear space. Do not rebuild the wordmark with text or CSS. |
| Red, yellow, blue, green, purple | CSS design tokens and selected game/UI accents | Use as a consistent palette, not as five competing colors on every screen. |
| Deep navy outline/shadow | CSS borders, focus rings, text contrast, card framing, and selected depth effects | Keep shadows restrained; avoid heavy outlines around all text. |
| Rounded, glossy, dimensional feel | CSS gradients, rounded corners, subtle highlights, layered SVG/CSS shapes | Use selectively on primary actions, collectible items, and reward moments. Keep reading surfaces calm. |
| Yellow rays/spark accents | Small SVG or CSS decorative components | Use for milestones, success, discoveries, and important transitions; never behind dense text. |
| Playful letter colors | Optional color-coded characters, objects, or world zones | Color must never be the only way to communicate meaning. Add labels, shapes, or icons. |
| Tagline | HTML text using accessible, responsive typography | Preserve exact Indonesian wording and readable contrast. |

Recommended asset strategy:
- Keep one canonical, unmodified logo file for the complete logo lockup.
- Prepare transparent-background variants only from the approved original artwork; do not crop or redraw the supplied logo without approval.
- For small screens, use the full logo only where it remains legible. A compact brand mark may be introduced only if the owner approves the separate asset.
- Store reusable interface illustrations, SVG accents, and game sprites separately from the logo. Do not use the full logo as a repeating background, game map, or watermark.
- Prefer optimized SVG for simple original interface shapes and icons; use PNG/WebP for raster artwork and transparent character illustrations. Keep source artwork and license/provenance records.
- The current owner-supplied image is 2048 × 682 px RGBA. Preserve this original master. Create optimized derivatives as separate files and record their dimensions and SHA-256.

### 25.3 Suggested CSS design tokens

The following values are **initial implementation approximations sampled from the visual identity**, not a claim that the logo source contains an official brand manual. They may be tuned for contrast and accessibility while preserving the recognizable palette.

```css
:root {
  --cadas-navy: #172D70;
  --cadas-red: #F43F4F;
  --cadas-yellow: #FFC400;
  --cadas-blue: #079BEF;
  --cadas-green: #55D52F;
  --cadas-purple: #B323E8;

  --cadas-ink: #17213A;
  --cadas-paper: #FFFFFF;
  --cadas-surface: #F5F7FC;
  --cadas-border: #DCE3F2;

  --cadas-radius-card: 1.25rem;
  --cadas-radius-control: 0.9rem;
  --cadas-shadow-soft: 0 8px 24px rgb(23 45 112 / 12%);
  --cadas-focus-ring: 0 0 0 3px rgb(7 155 239 / 35%);
}
```

Use navy for primary navigation, headings, stable framing, and high-contrast text. Use white or a very light neutral surface for reading and question content. Use the vivid colors as controlled accents for category, character, game world, progress, and feedback states. Verify actual foreground/background contrast; never assume a bright logo color is suitable for small text.

### 25.4 HTML5 game look and feel

CADAS HTML5 materials may deliver a genuine game-like experience using browser-native technologies. The brand should be expressed through a reusable visual system rather than by turning every lesson into a static imitation of the logo.

Recommended building blocks:
- **World and scene:** colorful but uncluttered environments, clear start/continue screens, a visible objective, and a consistent scene hierarchy.
- **Characters and helpers:** original friendly characters with simple expressions and readable silhouettes. Their role is to encourage, give neutral navigation cues, and celebrate effort—not to reveal answers or teach unapproved methods.
- **Objects and collectibles:** coins, stars, keys, badges, puzzle pieces, vehicles, or chapter-themed objects may reinforce progress. Rewards must not replace academic feedback.
- **Controls:** large touch-friendly buttons, clear labels, keyboard support where relevant, and visible focus states.
- **Motion:** short purposeful animation for movement, feedback, transitions, and rewards. Respect reduced-motion settings and provide a way to pause nonessential animation.
- **Sound:** optional, independently controllable sound effects and music. Start muted or follow the platform's explicit audio policy; never make sound necessary to understand a question.
- **Responsive scenes:** support narrow mobile screens, tablets, and desktop without hiding questions or essential controls behind decorative elements.
- **Loading and recovery:** show asset-loading state, recover gracefully from missing media, and preserve the student's approved progress/checkpoint behavior.

Do not force every lesson to use a game. Select the experience based on the approved learning objective and package type. A calm interactive exercise can be better than an arcade mechanic when the content requires concentration.

### 25.5 Academic integrity inside a game

Keep three independent result layers:
1. **Game state:** level, lives, time, score, coins, stars, unlocks, and game completion.
2. **Academic evidence:** question ID, response, correctness/assessment status, hint use, retry count, independent attempt, and relevant event evidence.
3. **Learning decision:** assessment result, uncertainty, teacher review, and any formal mastery decision.

A player winning a level, collecting all coins, or reaching a high game score does not prove academic mastery. Game rewards must be derived from the approved interaction design and must not expose answer keys or bypass server-side assessment. Do not place correct answers, private rubrics, API keys, database credentials, or unrestricted app tokens in student HTML.

All student responses, progress, and events must use the current approved Learning Player/app contract. Browser storage may support an explicitly approved local cache or offline queue, but it is not authoritative database persistence. Never invent event names or payloads for a game template.

### 25.6 Accessibility, age suitability, and performance

Every HTML5 game package must:
- Provide readable text, clear instructions, sufficient contrast, and a predictable navigation order.
- Avoid color-only meaning; pair colors with labels, symbols, shapes, or text.
- Support touch and an appropriate keyboard interaction path.
- Provide accessible names for controls and meaningful alternatives for informative images.
- Respect reduced-motion preferences; avoid flashing, disorienting camera movement, and unnecessary continuous animation.
- Avoid manipulative timers, punitive streak loss, or reward loops that pressure children to continue.
- Keep essential learning content available when optional sound, animation, or video is unavailable.
- Optimize image/audio assets, lazy-load noncritical media, and avoid loading large assets before they are needed.
- Test on representative low- and mid-range mobile devices and constrained network conditions.
- Keep student data private; do not add advertising, tracking pixels, or third-party analytics without explicit product/privacy approval.

### 25.7 Required visual QA and acceptance

For each new reusable HTML5 visual component or game template, attach evidence for:
1. Logo integrity and correct use of the approved asset.
2. Palette consistency and readable text contrast.
3. Mobile, tablet, and desktop layouts.
4. Touch, keyboard, focus, and reduced-motion behavior.
5. Loading, missing-asset, and offline/reconnect behavior where applicable.
6. Game-state versus academic-evidence separation.
7. Learning Player bridge, event validation, persistence, resume, and duplicate handling against the pinned contract.
8. No answer-key leakage or secret values in generated HTML/assets.
9. Performance check of initial load and major scene transitions.
10. Human visual review for age suitability and alignment with the CADAS brand.

A visually attractive prototype is not a production-ready learning package until the academic, technical, accessibility, security, and backtest gates also pass.

### 25.8 Logo asset repository handoff

The intended canonical path for the owner-supplied master is `docs/assets/brand/cadas-logo.png`. The path must not be treated as populated until the binary is actually committed and its checksum is recorded. The uploaded 2048 × 682 RGBA source should be copied without destructive editing; optimized derivatives must use distinct filenames. The asset register must record source, dimensions, format, checksum, version, approval, and permitted use.

## 16. Bab 1 Kelas 4 — acuan rekonstruksi akademik

Untuk paket `CADAS-MATH-G04-S1-C01`, cakupan Bab 1 mengikuti sembilan bagian pada buku siswa resmi Matematika Kelas IV (2022): (A) membaca/menulis bilangan sampai 10.000, (B) nilai tempat, (C) membandingkan/mengurutkan, (D) komposisi/dekomposisi, (E) penjumlahan sampai 1.000, (F) pengurangan sampai 1.000, (G) perkalian sampai 100, (H) pembagian sampai 100, (I) faktor dan kelipatan. Gunakan Panduan Matematika Fase B revisi 2025 sebagai penguat kompetensi dan pendekatan number sense.

Rancangan CADAS untuk tiga tugas mandiri dan satu sesi offline:
- Core Learning: fondasi A–B dan video penjelasan pertama.
- Mandiri 1: A–D.
- Mandiri 2: E–H.
- Mandiri 3: I dan integrasi pemecahan masalah A–H.
- Offline: guru menguji transfer, meminta penjelasan strategi, dan memutuskan tindak lanjut.

Dokumen paket:
- `docs/materi/reguler/matematika/SD/Kelas 4/Semester 1/Bab 1 - Misi Kurir Angka/00-Academic-Spec/REKONSTRUKSI_AKADEMIK_BAB1_v1.0.md`
- `docs/materi/reguler/matematika/SD/Kelas 4/Semester 1/Bab 1 - Misi Kurir Angka/01-Core-Learning/VIDEO01_STORYBOARD_DAN_NASKAH_v1.0.md`
- `docs/materi/reguler/matematika/SD/Kelas 4/Semester 1/Bab 1 - Misi Kurir Angka/01-Core-Learning/CADAS-MATH-G04-S1-C01-H01_CORE_LEARNING_v1.0.html`

Setiap video dan HTML wajib berasal dari canonical lesson data yang sama. Video pertama hanya menjelaskan A dan pengantar B. Jangan memproduksi video yang membahas C–I sebelum paket aktivitasnya dirancang. HTML v1.0 yang belum terintegrasi Player adalah prototipe, bukan rilis siswa. Jangan menandai RELEASED sampai evidence, resume, assignment, backend, accessibility, academic review, dan backtest terverifikasi.
