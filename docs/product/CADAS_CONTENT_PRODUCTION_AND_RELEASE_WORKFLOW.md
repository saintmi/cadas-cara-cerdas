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

1. **Source-document review and academic mapping** — read the current approved academic mapping and decisions in `docs/academic/CADAS_ACADEMIC_CONTENT_MODULE_DEVELOPMENT.md`; do not infer the lesson from a title or an old HTML file.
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

1. `docs/academic/CADAS_ACADEMIC_CONTENT_MODULE_DEVELOPMENT.md` — academic mapping, decisions, methods, package types, learning and assessment design, review authority, and per-chapter academic production sequence.
2. `docs/product/CADAS_APPLICATION_HTML_PLATFORM_BLUEPRINT.md` — student experience, HTML Learning Player, assessment architecture, roles, runtime security, persistence, AI responsibilities, reporting, and product constraints.
3. `docs/product/CADAS_CONTENT_PRODUCTION_AND_RELEASE_WORKFLOW.md` — operational execution and release evidence.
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

