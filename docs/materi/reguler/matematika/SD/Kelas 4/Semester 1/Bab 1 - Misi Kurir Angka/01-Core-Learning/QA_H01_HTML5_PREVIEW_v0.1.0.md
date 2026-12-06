# QA Record — H01 HTML5 Core Learning Preview v0.1.0

- Date: 6 December 2026
- Artifact: `CADAS_H01_CORE_LEARNING_PREVIEW_v0.1.0.html`
- Commit containing HTML: `aaf4f0474ab1b09ee8c3e846e13ca6a6d51e6e64`
- Standalone/local-preview correction: `d78885128f940c672751c51d2fdfb376a7428762`
- Status: **PREVIEW BUILD — content and interaction smoke checks documented; browser acceptance and Learning Player integration remain open.**

## Included in this preview

- Responsive single-file HTML5 with embedded CSS and JavaScript; no framework or build step.
- Core Learning focus A and introductory B: read/write numbers through 10,000, place value, and zero placeholders.
- Embedded third-party YouTube lesson with a direct fallback link and text summary.
- Worked examples synchronized with Video 01 storyboard v1.1: 3.286, 7.003, 1.025, and transfer challenge 5.091.
- Five formative interactions, immediate feedback, local progress, reset, completion summary, and print.
- Reduced-motion preference and responsive layout.
- No teacher answer-key/rubric document is embedded.

## Content / answer backtest

| ID | Prompt | Expected response | Reason |
|---|---|---|---|
| H01-Q01 | Read 3.286 | tiga ribu dua ratus delapan puluh enam | Thousand/hundred/ten/one places |
| H01-Q02 | Place of digit 7 in 7.003 | ribuan | Leftmost digit is thousands |
| H01-Q03 | Value of digit 8 in 3.286 | 80 | Digit 8 is in tens place |
| H01-Q04 | Write “seribu dua puluh lima” | 1.025 | 1 thousand, 0 hundreds, 2 tens, 5 ones |
| H01-Q05 | Write “lima ribu sembilan puluh satu” | 5.091 | 5 thousands, 0 hundreds, 9 tens, 1 one |

## Verification status

| Check | Result | Evidence / limitation |
|---|---|---|
| HTML file committed to public repository | PASS | GitHub contents API returned commit SHA |
| Main lesson sections present | PASS | Goals, video, concept, worked examples, practice, summary |
| Video embed and fallback link present | PASS | YouTube no-cookie embed plus direct watch URL |
| Five answer cases manually recalculated | PASS | Arithmetic/place-value derivation in table above |
| Local progress uses browser storage | PASS by source inspection | Uses localStorage; browser persistence still needs manual run |
| Reset and print controls present | PASS by source inspection | UI handlers included |
| Mobile and reduced-motion rules present | PASS by source inspection | Responsive media query and prefers-reduced-motion |
| Real browser interaction (desktop/mobile) | NOT RUN | Must test on actual browser/device |
| Video playback in user's network | NOT RUN | Depends on YouTube availability/network |
| Learning Player/backend persistence | NOT CONNECTED | Preview explicitly runs standalone; no false sync claim |
| Formal mastery assessment | OUT OF SCOPE | This is formative practice only |

## How to test

1. Open/download the HTML file and open it in a modern browser (Chrome/Edge/Firefox/Safari).
2. Internet is needed for the embedded YouTube player; the text explanation and exercises remain available if video is blocked.
3. Answer all five questions, refresh the page, and check that progress is retained.
4. Use “Ulangi latihan” and verify that the local answers reset.
5. Resize to mobile width and check the four place-value houses and answer buttons.
6. Use “Cetak ringkasan” to check print output.

## Known boundaries

- This is the first independently runnable Core Learning slice (H01), not the complete Bab 1 package.
- It does not yet include competencies C–I, the three independent game assignments, Teacher Test, Mastery, or Reinforcement/Bridge.
- It does not yet submit evidence to CADAS accounts/backend. The Learning Player currently has an origin/sandbox mismatch documented in the technical decision record; no workaround or unsupported event contract is embedded here.
- The embedded video is a third-party YouTube resource and is not a commissioned CADAS animation. The final commissioned video can replace it after production, without changing the learning flow.
- Formal item bank, private answer keys/rubrics, and mastery thresholds remain separate production deliverables.

## Next acceptance gate

Run browser-based tests on desktop and mobile; then complete the separate-origin allowlist and Learning Player origin fix with real browser acceptance tests before claiming backend synchronization. Build subsequent HTMLs from the canonical lesson source and the same tested component conventions, not from any legacy HTML.
