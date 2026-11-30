# VoiceDecisionJournal

**Voice Decision Journal — remember why you decided.** A voice-first decision journal for India. Speak your decision while the reason is fresh, confirm it, and return to your original words alongside what happened later.

![VoiceDecisionJournal home screen](output/screenshots/human-home-1280.png)

## Start the judge build

```sh
git clone https://github.com/ashenj-fin/voicedecisionjournal.git
cd voicedecisionjournal
docker compose up
```

Open **http://localhost:3000/voicedecisionjournal/**. The root port redirects to the application. No `.env`, account, API key or GPU is required. First startup builds the image and downloads the pinned open-source speech model (roughly 500 MB); allow several minutes and internet access during build. A built image performs transcription without an external model API. Allow 4 GB RAM / 4 CPU cores for the container; latency depends on hardware. Readiness is visible in the composer. Use `docker compose down` to stop.

Desktop microphone works on localhost. Phones require an HTTPS deployment (ordinary HTTP LAN addresses cannot use the microphone). MediaRecorder-compatible browsers are required; typing remains available when permissions or speech fail.

## Try the complete flow

1. Optionally search a company/ticker (try **TS** for Tesla), then record your own decision, or choose a clearly labelled fictional example.
2. Tap the microphone, speak, and tap stop. Review the actual transcript. Add a reason if missing.
3. Say **save it**, or tap **Save decision**. Confirmed entries persist on this browser.
4. The saved screen shows a decision calendar. Open **My journal** to search by company, ticker or words. Return to an entry, speak a reflection and confirm it.
5. Before acting again, choose **Record next decision**. See the earlier reason, record what changed, and preserve both entries. Add an optional check-in cue such as “After quarterly results”; this is not a notification service.

**Arjun:** “Chaar hazaar ka loss hua. I want to win it back. Start a ten-minute break.” Confirm, then “Review sample trades” and “Did I wait?” The second trade's opening at 10:05 is three minutes after the 10:02 decision: seven minutes early. Before saving, “Five, not ten” changes only the duration; the same record is two minutes early. The sample loss-limit calculation is explicitly fictional, not a real firm compliance check.

**Meera:** “Price gir gaya, but I’ll wait for the quarterly results. I want to see whether sales recover.” Save, jump to results day, then ask “Why did I wait?” The app retrieves the saved words; reflections are appended separately.

Examples do not substitute fake speech recognition. Their suggested words must be spoken or typed. A user can enter an unrelated decision. Parsing is deliberately bounded; check or edit fields before confirmation. English/Hindi UI is included. Telugu speech and mixed-language recognition require speaker evaluation; no universal accuracy claim is made.

Company search uses a labelled offline starter catalogue, not a live global search. Unlisted companies can be saved as personal labels. **View reference chart** optionally opens an external TradingView chart; its market data may be delayed or unavailable. It is a current reference, not a saved snapshot or information used by the journal. Recording and saving work without the chart.

## Privacy and limits

Entries, photos and drafts live in IndexedDB on this browser, without cloud sync. Clearing site data removes them. Photos are context only, not OCR. Audio goes to the same-origin transcription server: local Docker means your computer; a hosted deployment means audio leaves your device. The server deletes temporary recordings after processing and does not log transcripts. Failed recordings remain only in page memory for retry. No account, telemetry, investment advice, broker execution or guaranteed background alarm.

Opening a reference chart sends its selected symbol and normal browser connection metadata to TradingView. Journal words, attachments and audio are not included in that request.

Saved wording is preserved. Corrections create dated revisions and reflections are separate. Entry IDs make repeated confirmation idempotent. Confirmation establishes the start of a real break; demo dates are explicitly simulated. The journal is personal memory, not tamper-proof evidence.

## Development

```sh
npm ci
npm test
npm run build
npm run test:e2e
```

Local Playwright uses installed Chrome; CI installs Chromium. Browser tests use typed input for deterministic flow checks and must not be reported as real speech testing. CI separately tests real speech-engine inference with explicitly synthetic speech.

For frontend work: `npm run dev` (port 5173). Its API proxy expects a backend at port 3000. For local Python (Docker remains the canonical judge setup):

```sh
python3.11 -m venv .venv
.venv/bin/pip install -r server/requirements.txt
npm ci && npm run build
MODEL_DIR="$PWD/models/small" .venv/bin/python server/download_model.py
MODEL_DIR="$PWD/models/small" .venv/bin/uvicorn server.app:app --host 127.0.0.1 --port 3000 --no-access-log
```

The first download requires internet; inference uses the downloaded weights. If the Hugging Face accelerated transfer stalls, retry the download with `HF_HUB_DISABLE_XET=1`.

## Attachments and decision calendar

In capture, choose **+ → Add photo or screenshot**. Up to three JPEG/PNG/WebP images (5 MB each) are saved with that decision, survive refresh, and can be opened at full size from the entry. Finish recording before choosing a file. Image contents are not extracted or analysed.

Use **Decision calendar** in the header to open your latest saved date. Desktop month cells contain clickable decision titles, times and attachment indicators; on mobile, choose a date and use the readable day list below it. Today, month navigation and search help find other entries. An unfinished draft is explicitly separate from a saved decision and has a Resume draft action. My journal opens the list. Both views use the same browser-local records; existing entries and attachments are preserved.

## Visual identity

Voice Decision Journal uses an original vector mark: a microphone inside a notebook outline, meaning “speak it, keep it”. It contains no company or personal signature. Orange/charcoal colours, Nunito Sans and the clean section structure continue across capture, calendar and saved entries. The SVG is authored within this project and also serves as the favicon. Storage remains browser-local; the short interface notice links to complete privacy details. An original generated human scene of a man recording a voice note beside his laptop and journal introduces the hero; a divider separates it from the next-decision CTA and consolidated future-self section. The header remains visible as you scroll. See THIRD_PARTY_NOTICES.md for the asset and generation prompts.

## Release

**[v0.2.0](https://github.com/ashenj-fin/voicedecisionjournal/releases/tag/v0.2.0)** — tested application revision `a20d36d`; optional asset context, targeted speech corrections, a saved-decision calendar and linked follow-ups. See [release notes](docs/RELEASE.md) for exact verification. The original v0.1.0 release remains unchanged.

## Build and verification evidence

- [Actions](https://github.com/ashenj-fin/voicedecisionjournal/actions): clean Linux Docker build, actual engine transcription, silence/error/cleanup tests and responsive browser journeys.
- [Verification report](docs/VERIFICATION.md): exact coverage and remaining human checks.
- [Pitch PDF](output/pdf/voicedecisionjournal-pitch.pdf)
- [Demo recording guide](docs/DEMO_SCRIPT.md): final video must be recorded with the founder's actual voice and uploaded to YouTube.
- [Submission checklist](docs/SUBMISSION.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

No production FinTorro source, credentials or data are included. Built independently for the hackathon. The implementation uses React, FastAPI and local faster-whisper; it does not integrate the Wispr Flow SDK. Any actual use of Wispr Flow as a build dictation tool must be documented by the founder; this repository does not claim unverified usage.
