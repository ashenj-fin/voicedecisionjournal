# VoiceDecisionJournal prototype

## Purpose / Big Picture
An independent voice-first decision memory tool. Capture original reasoning, confirm it once, retrieve it beside later evidence. This is a hackathon prototype, not investment advice or a production coaching system.

## Progress
- [x] 2026-11-29: Founder explicitly approved revised implementation plan, standalone public repository ashenj-fin/voicedecisionjournal, GitHub CI Docker verification and user-recorded final demo.
- [x] Inspected original checkout; many unrelated changes. No changes will be made there.
- [ ] Implement capture, confirmation, storage, reflection and fictional examples.
- [ ] Verify local browser and Linux Docker transcription.
- [ ] Publish source, PDF pitch and demo recording guide.

## Surprises & Discoveries
Local machine has no Docker runtime and approximately 7 GB free. Use Linux CI for image/model build. Real mobile devices and human speech evaluation require the user; do not claim emulation is physical-device testing.

## Decision Log
2026-11-29 / user: Independent repository and functionality; no production FinTorro imports. Local faster-whisper small/int8; no runtime keys. Theme: Everyday access for all. Three views share one workflow; two clearly fictional examples. No auth, broker integration, OCR or paid model. Original transcript remains source of truth, bounded parsing only. Confirmed entries are immutable except appended revisions/reflections. User records final real narration; no synthetic demo passed off as a person.

## Outcomes & Retrospective
Pending implementation and verification. No submission has been sent.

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
