# Verification record — 29 November 2026

Application source: `eec6106471c11408d8b00e1a02e0ec268fc5927d`, branch `codex/voice-decision-journal`. Release v0.1.0 adds documentation and screenshots to that application revision.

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
