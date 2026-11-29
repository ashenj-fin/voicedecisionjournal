# VoiceDecisionJournal prototype

## Purpose / Big Picture
An independent voice-first decision memory tool. Capture original reasoning, confirm it once, retrieve it beside later evidence. This is a hackathon prototype, not investment advice or a production coaching system.

## Progress
- [x] 2026-11-29: Founder explicitly approved revised implementation plan, standalone public repository ashenj-fin/voicedecisionjournal, GitHub CI Docker verification and user-recorded final demo.
- [x] Inspected original checkout; many unrelated changes. No changes will be made there.
- [x] Implement capture, confirmation, storage, reflection and fictional examples.
- [x] Verify local browser and Linux Docker transcription, including actual MediaRecorder-to-engine-to-storage integration.
- [x] Publish source, six-page PDF pitch and demo recording guide.

## Surprises & Discoveries
Local machine has no Docker runtime. Initially only 7 GB was free; founder cleanup subsequently made more than 80 GB available. Use Linux CI for image/model build. Real mobile devices and human speech evaluation require the user; do not claim emulation is physical-device testing.

## Decision Log
2026-11-29 / user: Independent repository and functionality; no production FinTorro imports. Local faster-whisper small/int8; no runtime keys. Theme: Everyday access for all. Three views share one workflow; two clearly fictional examples. No auth, broker integration, OCR or paid model. Original transcript remains source of truth, bounded parsing only. Confirmed entries are immutable except appended revisions/reflections. User records final real narration; no synthetic demo passed off as a person.

## Outcomes & Retrospective
Implementation published to the independent public repository. No production changes or hackathon submission. Local unit/storage checks: 8 passed. Local Chrome browser suite: 18 passed across desktop, iPhone-sized and Android-sized viewports. Actual engine/API Docker smoke passed on Linux with synthetic English input, silence, malformed audio and cleanup. The full browser-to-Docker integration subsequently passed; evidence is in docs/VERIFICATION.md.

2026-11-29 handover: branch codex/voice-decision-journal; application commit eec6106471c11408d8b00e1a02e0ec268fc5927d. Final release adds only documentation and screenshots. WebKit testing found Blob persistence trouble; storage now serializes attachments as ArrayBuffers. Linux WebKit lacks MediaRecorder, so one recording test is explicitly skipped and fallback verified separately. Final browser CI: 23 passed / 1 skipped. Eight logic/storage tests pass, including the late autosave guard. Real microphone plumbing to the actual model was exercised with synthetic audio in Chrome, including save and refresh retrieval.

Pinned model installed locally and hash verified. FastAPI is running at http://127.0.0.1:3000/voicedecisionjournal/ with readiness true. Local synthetic English inference: 2.03 seconds. Canonical judge build remains Docker Compose, tested in Linux CI. See docs/VERIFICATION.md for run links and exact limits.

Completed artifacts: public independent GitHub repository, six-page text-readable PDF (rendered/checked), founder demo guide, submission checklist, licence notices and desktop/mobile previews. Main FinTorro checkout and production remain untouched. There is no hosted deployment or submitted hackathon form.

Remaining founder actions: actual iPhone/Android speech and interruption checks; native-speaker language evaluation; real narrated video <=3 minutes and public/unlisted YouTube upload; deadline/timezone check and final submission. No invented validation or Wispr usage. Next action: use the local app to rehearse and record the script in docs/DEMO_SCRIPT.md.

## Context and Orientation
New sibling directory voicedecisionjournal. src contains React UI/domain/storage/audio. server provides FastAPI/transcription/static app. Docker is the reproducible judge entry point. docs and output/pdf contain submission materials. This project has its own Git history.

## Plan of Work
Implement domain calculations and confirmation states, IndexedDB persistence, capture/composer and responsive journal. Add bounded same-origin audio transcription with ephemeral processing. Lock dependencies/model and verify via unit, browser and Docker tests. Produce text-readable deck and evidence-based handover; publish only original code and fictional examples.

## Concrete Steps
From this repository: npm ci; npm test; npm run build. For judge startup: docker compose up --build. Visit http://localhost:3000/voicedecisionjournal/. GitHub Actions builds an amd64 image and exercises real transcription.

## Validation and Acceptance
Fresh start without .env or credentials; own decision save/retrieve; 10-minute example gives seven minutes early and five gives two; reflection does not overwrite; duplicate save idempotent; refresh restores; missing evidence produces no claim; keyboard responsive at narrow widths; temporary audio removed; no transcript logs. Distinguish browser automation from real physical devices and synthesized test audio from human voice.

## Idempotence and Recovery
CI and builds can rerun. Entry writes use stable IDs. Transcription retries reuse captured audio in memory only; storage retry keeps draft. No edits in fintorro-dev. Do not auto-submit hackathon forms or create an unfinished submission draft.
