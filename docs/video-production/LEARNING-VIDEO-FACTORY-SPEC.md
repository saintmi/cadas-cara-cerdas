# CADAS Learning Video Factory — Production Specification

**Status:** Architecture baseline / implementation contract  
**Scope:** Repeatable, high-volume production of classroom-safe learning videos.  
**Applies to:** All CADAS subjects, grades, lessons, and video variants.

## 1. Non-negotiable quality principle

A successful render is not a successful lesson. A video is publishable only after academic, instructional, linguistic, visual, audio, timing, accessibility, and technical checks pass. Any critical defect blocks publication. Never replace a failed check with a green render status.

The pipeline must prefer a delayed, correct lesson over a fast, defective one. It must preserve an auditable link from curriculum objective to approved source, script, storyboard, assets, voice, rendered file, QA evidence, reviewer decision, and published HTML lesson.

## 2. Production architecture

Use a versioned, data-driven pipeline with these stages:

1. **Lesson source package** — learning objectives, prerequisites, approved definitions, worked examples, misconceptions to avoid, practice/checkpoint specification, curriculum mapping, and authoritative references.
2. **Script and pedagogy design** — narration, on-screen text, worked steps, examples, formative questions, pauses, and teacher notes.
3. **Academic validation** — deterministic checks plus independent subject-matter review. Verify every equation, transformation, unit, answer, explanation, and claim against the approved lesson source.
4. **Storyboard and visual plan** — scene-by-scene composition, exact math notation, highlights, animations, reading time, and intended student attention.
5. **Asset production** — reusable branded visual components, slide exports, diagrams, fonts, and approved illustrations. Every asset has a version and provenance.
6. **Voice production** — generate narration through CADAS Voice Studio with approved voice/model settings; retain source text, voice, model, duration, checksum, and review status.
7. **Timeline assembly** — align scene durations, voice, captions, sound, transitions, and checkpoint holds.
8. **Render** — deterministic renderer produces a candidate MP4 from pinned inputs and a versioned render profile.
9. **Automated QA** — inspect the actual rendered artifact, not just the source files.
10. **Human release review** — subject reviewer and instructional/production reviewer approve the candidate and evidence.
11. **Publish** — store immutable approved version in CADAS Blob, register metadata and checksums in Neon, and link it into the HTML lesson.
12. **Monitor and correct** — retain version history; allow immediate unpublish/rollback if a defect is reported.

Each stage produces a machine-readable manifest and explicit status. Stages must be idempotent: retrying a stage with the same inputs must not create duplicate jobs or silently change the output.

## 3. Canonical lesson package

Each video job must reference a versioned package containing:

- lessonCode, subject, grade, curriculum/competency reference, language, and target duration;
- measurable learning objectives and prerequisite knowledge;
- approved source material and provenance;
- key concepts, definitions, notation rules, and common misconceptions;
- worked examples with verified intermediate steps and final answers;
- script split into narration cues and scene IDs;
- on-screen text and visual specification for every scene;
- checkpoints, expected response format, feedback rules, and resume behavior;
- caption/subtitle text and timing;
- branding, accessibility, and render profile versions.

The source package is the academic system of record. Generative models may propose content but may not silently overwrite approved facts, keys, definitions, or mathematical steps.

## 4. Academic and instructional gates

### Gate A — correctness (hard block)

- Every factual or mathematical statement maps to an approved source or verified derivation.
- Recompute arithmetic and algebraic transformations with deterministic code where possible.
- Check equivalence before/after each transformation, sign handling, order of operations, units, variable definitions, and answer keys.
- Ensure examples do not contradict definitions or later explanations.
- Check that the narration, captions, equations, and visual labels express the same result.
- Flag unsupported claims, ambiguous wording, notation collisions, and unverified examples.
- A model-based critique is a second opinion, never the sole proof of correctness.

### Gate B — learning design (hard block for instructional defects)

- One clear objective per video or clearly separated objective sequence.
- Prerequisites are respected; terms are introduced before use.
- Explanations move from concrete/intuitive to symbolic/abstract where appropriate.
- Each worked example shows the reasoning, not just the final answer.
- Cognitive load is controlled: avoid dense screens, simultaneous competing animations, and unexplained jumps.
- Checkpoints test the intended skill and provide enough pause time.
- Do not reveal a checkpoint answer before the learner has attempted it.
- HTML owns response capture, validation, feedback, and resume. The video only provides the planned pause/transition cue.
- Avoid reinforcing common misconceptions in the example, animation, voice, or caption.

### Gate C — language and voice

- Pronunciation of Indonesian terms, symbols, variable names, abbreviations, and mathematical expressions is reviewed.
- Narration is natural, age-appropriate, paced for comprehension, and consistent with the on-screen notation.
- No clipped words, repeated phrases, unnatural pauses, missing segments, or unexpected background noise.
- Captions are complete, readable, synchronized, and faithful to spoken content.
- TTS output must be listened to; waveform existence alone is not acceptance.

### Gate D — visual communication

- Equations and diagrams are legible at the target playback size, including a typical mobile screen.
- No cropped notation, overlapping text, inconsistent variable symbols, misleading arrows, accidental highlighting, or unreadable contrast.
- Animation order matches the reasoning order; no visual transition implies an invalid operation.
- Branding does not obscure content.
- No placeholder, generation artifact, spelling error, malformed glyph, or unrelated image may appear in a release candidate.

## 5. Automated inspection of the rendered MP4

Inspect the final MP4 after rendering:

- container, codec, profile, resolution, frame rate, pixel format, duration, and file size;
- expected audio and video streams, sample rate, channel layout, and audio/video duration alignment;
- black/frozen frame detection and unexpected blank intervals;
- scene boundary and checkpoint timing against the timeline manifest;
- caption presence, encoding, safe area, line length, and cue duration;
- audio silence/clipping/loudness anomalies and abrupt cuts;
- sampled frames plus scene-change frames for OCR/text extraction and visual review;
- OCR output against expected on-screen text and mathematical notation;
- checksum and immutable asset identity.

Automated image/OCR/audio analysis is a screening layer. It cannot reliably certify mathematical meaning or instructional quality; human review remains mandatory.

## 6. Release policy and severity

- **P0 — dangerous/false teaching:** wrong concept, equation, operation, answer, misleading diagram, wrong spoken/captioned statement, or checkpoint answer leak. Reject immediately.
- **P1 — learning-breaking:** missing explanation, unreadable key notation, broken sequence, major synchronization error, or unusable checkpoint. Reject.
- **P2 — significant quality defect:** distracting audio, incorrect emphasis, poor pacing, visual collision, incomplete captions. Reject until corrected.
- **P3 — cosmetic:** minor non-obstructive visual inconsistency. May be accepted only by named reviewer with recorded rationale and never when it reduces comprehension.

A release requires zero open P0/P1/P2 defects, all deterministic checks passing, and recorded approval by:
1. subject/academic reviewer; and
2. instructional/production reviewer.

The same person may not be the sole reviewer for both gates on a high-stakes or new-content video. For repeated template-based videos, sampling may reduce review effort only after the template and content class have demonstrated stable quality; every video still receives automated QA and a human release decision.

## 7. Batch production and scale

- Separate content generation from rendering. Build a queue of versioned jobs.
- Pin prompt/template version, model, voice, render profile, asset versions, and source hashes.
- Reuse approved visual templates and components, not unreviewed copied content.
- Generate multiple candidates only when a check fails or a reviewer requests revision; do not regenerate approved stages needlessly.
- Use bounded concurrency, retries with backoff, idempotency keys, per-stage timeouts, and dead-letter status.
- Track cost, generation latency, render latency, QA failure rate, revision count, reviewer time, and defect escape rate.
- Use batch dashboards to identify recurring defects and improve templates at the source.

## 8. CADAS data and lifecycle

CADAS remains the system of record. Voice Studio remains the TTS/voiceover service. Neon stores job state, provenance, review decisions, and checksums. Blob stores immutable media artifacts. Browser clients and student HTML never receive service credentials.

Recommended lifecycle states:

`draft → content_validated → storyboard_approved → assets_ready → voice_ready → render_queued → rendered → automated_qa_passed → human_review → approved → published`

Failure states are explicit (`rejected`, `failed`, `needs_revision`, `withdrawn`). A failed stage cannot be skipped by manually setting a later status. Approval applies to exact source and artifact hashes; any change invalidates the affected downstream approvals.

The existing `media_generation_jobs` registry is the starting point for voice jobs, not a complete video-production registry. Extend the data model deliberately for video jobs, stage runs, artifacts, QA findings, and reviewer approvals. Do not overload a voiceover row to represent an entire video lifecycle.

## 9. HTML learning integration

- HTML package references only an approved, published video version.
- Student progress, checkpoint answers, retries, and resume state remain in the HTML learning player.
- Checkpoint IDs and video cue IDs are bound by manifest, not guessed from timestamps.
- A checkpoint must pause at a defined cue, show the question in HTML, validate the learner response, provide feedback, and resume only according to the lesson rule.
- If the video asset fails to load, provide a recoverable error state and preserve student progress.
- Student-facing player must not expose draft, rejected, or unapproved assets.

## 10. Rollout sequence

1. **Pilot Video 1 (G07-M04):** finalize timecodes and scene manifest; validate academic content; generate and listen to Charon voiceover; obtain actual slide/scene assets; render MP4; run automated QA; conduct two-person release review.
2. **Stabilize the pipeline:** fix defects found in the pilot, add regression fixtures for math notation, captions, audio, and checkpoint behavior.
3. **Pilot Video 2:** run the same pipeline without special-case manual shortcuts.
4. **Batch readiness:** only after both pilots pass, define reusable templates, queue limits, dashboards, and batch acceptance criteria.
5. **Scale:** expand by subject/grade with subject-specific validation rules and reviewer ownership.

## 11. Current implementation truth

As of this specification's creation:
- CADAS ↔ Voice Studio API and the Neon voice-job registry are implemented.
- Production environment key names are registered, but server-to-server authentication and a real Charon WAV have not yet been verified end-to-end.
- Video 1 has a Canva presentation with 9 pages at 1920×1080; slide exports are not yet stored as production assets.
- No deterministic MP4 renderer, final MP4, rendered-artifact QA, or HTML video integration has been verified as implemented.
- Canva video generation is unavailable through the current integration because the connected Canva capability requires an eligible paid plan.
- Therefore, the system is **not yet batch-production ready**. Do not label it production-ready until both pilot videos pass the full release gates.

## 12. Acceptance criteria for the video factory

The factory is ready for batch production only when:

- the full pipeline can create a video from a canonical lesson package without manual file copying;
- every stage is traceable, reproducible, retry-safe, and version-pinned;
- a known-bad academic fixture is reliably rejected before publication;
- a known-bad audio/visual/timing fixture is reliably rejected by rendered-artifact QA;
- HTML checkpoint pause/answer/feedback/resume works in browser E2E;
- both pilot videos pass subject and instructional review;
- published assets are immutable, checksummed, accessible to the student player, and rollback-capable;
- batch metrics and failure reports are available to operators.

Until then, production is controlled pilot mode, not bulk release.
