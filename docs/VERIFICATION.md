# Verification record — 29 November 2026

Historical v0.1.0 application source: `eec6106471c11408d8b00e1a02e0ec268fc5927d`, branch `codex/voice-decision-journal`. Release v0.1.0 adds documentation and screenshots to that application revision.

## Automated and inspected evidence

- Eight domain/IndexedDB tests passed: opening-time comparisons, missing evidence, bounded Hindi/English extraction, corrections, negated confirmation, original-word preservation, persistent deadlines, duplicate confirmation and delayed autosave after confirmation.
- Local production build passed. Eighteen local Chrome tests passed across desktop, iPhone-sized and Pixel-sized viewports before the final storage guard; the final guard also passed the unit suite and complete local speech browser test.
- Linux CI browser suite: 23 passed, one explicitly skipped across Chromium desktop/mobile and WebKit iPhone emulation. Coverage includes both examples, unscripted entries, corrections, attachments, reflections, draft/entry refresh, Hindi interface, microphone denial/unavailability and transcription retry.
- The skipped test is MediaRecorder retry on Linux WebKit, which lacks recording support. It is not evidence that Safari voice works. The unsupported-browser typing fallback is tested.
- Clean Linux amd64 Docker build, no `.env` or keys, served the app on port 3000. Real local-model inference passed synthetic English speech, silence, invalid-audio rejection and temporary-file cleanup.
- Complete browser integration passed: synthetic microphone audio → actual MediaRecorder encoding → real FastAPI/Whisper endpoint → editable confirmation → save → refresh → retrieval. No transcription response is mocked in this check. This ran in Linux Docker CI and locally on macOS Chrome.
- Local macOS API transcribed a synthetic Samantha-voice sentence correctly in 2.03 seconds. One fixture is not an accent benchmark or a latency guarantee. The pinned model's SHA256 was verified after local download.
- Desktop and 390px mobile layouts were visually inspected. Screenshots are in `output/screenshots/`. No horizontal overflow in tested entry flows.
- Pitch PDF: six pages, 9,982 bytes, extractable text on every page; rendered and visually checked for clipping.

CI evidence: [application verification](https://github.com/ashenj-fin/voicedecisionjournal/actions/runs/46290599796). Earlier complete integration also passed at [986f0f8](https://github.com/ashenj-fin/voicedecisionjournal/actions/runs/46290479768).

## Discovered and repaired

- Pinned Ubuntu 24.04 because the selected Playwright release does not support the newer runner OS.
- Empty recordings now return the microphone to idle rather than stranding the user.
- Attachments serialize as ArrayBuffers to avoid WebKit Blob persistence failures.
- Late draft writes cannot recreate a draft for an already confirmed entry.
- Decorative arrows are hidden from accessible button names; confirmation omits repeated example text; the privacy dialog handles focus and Escape.

## Honest limits and outstanding human checks

No physical iPhone/Android recording test, alarm/call interruption test, human accent or mixed-language evaluation, five-person usability study, YouTube recording, optional hosted deployment or hackathon submission has occurred. Browser emulation is not a device test; synthetic audio is not a customer conversation. Local implementation does not establish Wispr Flow usage. Core transcription is faster-whisper, not a Wispr integration.

The runtime stores entries on this browser only. Clearing browser data loses entries. Photos provide context, not OCR. Bounded extraction can miss language variants; editable fields and typing remain available. The timer is not a reliable background alarm. No financial outcomes or habit improvements have been validated.

The founder must record the real narrated demonstration, test actual phones/languages, check the deadline timezone and submit the final package. Follow `docs/SUBMISSION.md` and `docs/DEMO_SCRIPT.md`.


## v0.2.0 refinement — 29 November evening

Local checks: 11 domain/storage tests, production build and 27 Chrome browser tests passed across desktop, iPhone-sized and Pixel-sized viewports. New coverage includes keyboard TS→TSLA selection, custom labels, unselected search text, offline chart fallback, targeted speech correction, disabled incomplete save, persisted check-in cues, saved-day/month calendar navigation, company search and linked decisions preserving the earlier reason. One initial test reloaded before the save transaction completed; it now waits for the actual saved state before testing persistence.

The real local model/browser synthetic-audio integration was rerun successfully. FastAPI readiness is true on port 3000. A live TradingView Tesla iframe loaded through the restricted CSP; this is a single availability check, not a guarantee. External failure is separately simulated in the browser suite. No model or npm dependency was added. Source chart selection is bounded to the starter catalogue; personal labels cannot create arbitrary iframe URLs.

Visual review at 390px and 1280px found confirmation too long. Optional company context is now folded after capture, re-record controls sit beside field labels, and Save follows the required fields. The saved screen shows a compact week calendar. No horizontal overflow at inspected sizes; 390px day cells are 45px wide. Below 360px the week scrolls internally to preserve 44px targets. The updated PDF is six pages with extractable text; final render and CI evidence are recorded in the release handover.

Final v0.2.0 application source: `a20d36d41335c0daeb0fa81f38781b10f31b04b8`. [Linux verification](https://github.com/ashenj-fin/voicedecisionjournal/actions/runs/46294830715) passed: 11 logic/storage tests, 34 browser checks passed / 2 skipped, and clean keyless Docker startup. The two skips are synthetic recording/retry tests on Linux WebKit without MediaRecorder; fallback checks pass. Real Docker inference on a synthetic English fixture took 1.57 seconds in this run; silence, invalid audio and temporary-file cleanup passed. Actual MediaRecorder → Docker model → confirmation → persistent retrieval passed. This timing is not a user-language benchmark. The six-page PDF is 9,954 bytes and all pages were rendered and inspected after correction of a footer overlap. The v0.2.0 tag adds only final evidence documentation to the tested application commit. Physical phones, human speech/language validation, genuine Wispr build-use evidence and the narrated YouTube video remain outstanding. The new retention loop is implemented, not proven to create repeat use.


## FinTorro branding — 30 November

Applied the founder-approved FinTorro visual identity to the independent journal: bundled owner logo, Nunito Sans, orange actions, charcoal surfaces and white headings. Homepage follows the public homepage section rhythm while retaining immediate recording, optional context, fictional examples and the return journey. Capture, confirmation, saved calendar, journal and optional chart share the theme. No production application code, authentication or customer data was imported.

Local production build and 11 unit/storage checks passed. Final Chrome browser suite: 27 passed. An initial run had one synthetic recording failure (no captured audio); the full rerun passed without a functional code change. Cause was not established. Visual screenshots inspected at 390px and 1280px; layout checks passed at 320, 360, 390, 768 and 1280px through capture/save/calendar. Bundled logo loaded and headings computed as Nunito Sans. No horizontal page overflow; primary record action remains visible at the tested 844px viewport height. External Tesla reference chart loaded with its dark theme.

These are local browser and viewport checks, not physical phone, human speech or interruption validation. Existing v0.2.0 Linux evidence remains historical; this branding increment does not rebrand the pitch PDF or deploy FinTorro production.


## Independent identity — 30 November

Replaced the owner logo with an original SVG voice/chart/decision mark and matching favicon. Removed the former company name from application source and HTML title; no personal signature was added. Shortened English/Hindi browser-local notices and retained full storage/audio details in the privacy dialog. Build and 11 unit/storage checks passed. Browser checks at 320, 360, 390, 768 and 1280px verified logo loading, no page overflow, typed capture/save/calendar and unchanged privacy disclosure. Inspected mobile homepage and desktop wordmark screenshots. No microphone/state/backend change; this pass does not establish new speech or physical-device coverage.


## Hero and section grouping — 30 November

Built-in generated illustration is bundled locally with explicit dimensions and alpha transparency. Inspected mobile hero and full desktop page after building. Production build and 11 unit/storage checks passed. Browser checks at 320, 390, 768 and 1280px confirmed image loading, hero → next decision → future-self section order, a single future-self heading, visible divider, no horizontal overflow, typed capture/save and relocated recording CTA navigation. This check does not establish new microphone accuracy or physical-phone coverage. Footer remains last; fictional illustration and actual saved decisions remain distinct.


## Human hero and persistent header — 30 November

New microphone-in-notebook SVG replaces the ambiguous waveform/chart mark in the header and favicon. Bundled generated male-subject hero replaces the object illustration; original generated files and prompt history are documented. Production build and 11 unit/storage tests passed. Browser checks at 320, 390, 768 and 1280px verified image loading, no horizontal overflow, sticky header top=0 after scroll, visible section anchors on desktop, privacy modal above header and typed capture/save. Inspected logo at rendered size, mobile scrolled-header screenshot and human hero. Existing speech and physical-device limitations remain unchanged.


## Attachments and daily calendar events — 30 November

Production build and 13 unit/storage/calendar checks passed. Final full Chrome browser suite: 36 passed across desktop, iPhone-sized and Android-sized contexts. New checks exercise the actual plus disclosure/file chooser, screenshot save and refresh, direct header-calendar retrieval, byte-for-byte attachment preservation, multiple decisions on one date, historical months, Today, search jumping to older matches, and draft resume without fabricating saved records. Initial new test exposed an accessible-name mismatch caused by the upload button subtitle; an explicit upload action label fixed it. Subsequent full and focused runs passed.

Visual checks at 320, 390 and 1280px confirmed no horizontal page overflow, usable attachment menu and saved-image display. The 390/1280px screenshots use isolated synthetic entries; demo entries are labelled. Desktop cells show event chips with time/attachment cues; mobile uses counts with a selected-day agenda. Saved previews contain the full image rather than cropping it. Existing IndexedDB schema, photo serialization and stored user data were not changed. A screenshot showing zero entries was not treated as proof of storage failure; explicit draft/no-save and empty-month recovery now explain those states.

No Google Calendar integration, cloud sync, PDF/CSV ingestion or image analysis was added. Physical-device and real interrupted-microphone checks remain outstanding. This is local/source verification, not a new Linux Docker release or production deployment.
