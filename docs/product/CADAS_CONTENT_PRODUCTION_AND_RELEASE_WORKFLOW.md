# CADAS Content Production & Release Workflow

**Document status:** Operational standard v1.0  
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

1. **Academic definition** — establish grade, semester, chapter, competency, objectives, official CADAS method, and package ID.
2. **Script approval** — write and review narration against the approved HTML content. Narration must not introduce new or conflicting teaching claims.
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

The following is the known starting inventory; it is not a release approval:

| Asset | Known file | Current finding |
|---|---|---|
| Learning HTML | `CADAS_Kelas4_Semester1_Bab1_H01_Misi_Kurir_Angka.html` | Located; current copy has no YouTube iframe/URL |
| Silent movie master | `CADAS_H01_Video_YouTube_Jeda_Latihan_Visual_Master.mp4` | Located; 1280×720, 424 seconds; inspection found H.264 video stream only and no audio stream |
| Narration WAV | Expected from CADAS Voice Studio | Not yet located in the accessible Library or working files; must be recovered/exported from the original Voice Studio job/download |
| SRT | Expected timing source for Voice Studio job | Not yet located alongside the accessible H01 assets |
| Canva source | Canva design ID/URL | Not yet identified from the connected design search |
| Final muxed MP4 | `..._movie_final_v001.mp4` | Not yet produced |
| YouTube URL | Created after upload | Not yet available |

**H01 release is blocked** until the original WAV and SRT/timing source are recovered or regenerated from the approved script, mux QA passes, YouTube upload is completed, and the verified YouTube URL is attached to the HTML.

## 11. H01 immediate next actions

1. Recover the original H01 WAV and SRT from the Voice Studio download/job or approved media storage. Do not assume the three objects in Blob are the narration until their names and contents are inspected.
2. Confirm the WAV belongs to the same approved H01 script and intended voice.
3. Compare SRT cue end time, movie duration, and the exercise pause schedule.
4. Mux to a new final MP4; retain the silent master and original WAV.
5. Run stream, duration, synchronization, pause, and listening QA.
6. Upload the approved final MP4 to YouTube and verify the resulting URL.
7. Update the H01 HTML with the real YouTube embed and re-run HTML QA.
8. Record all source links, versions, hashes, approvals, and publication metadata in the H01 release manifest.

**No guessed media URL, no placeholder YouTube link, no silent movie marked as complete.**
