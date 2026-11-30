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

## 29 November evening — three refinement iterations

Founder explicitly requested company/instrument autocomplete and optional charts, investor/user review, a decision calendar after recording, three improvement iterations, and a concrete reason to return. This is authorized refinement of the standalone prototype. FinTorro's AskChartPropFunding and TradingViewLiveChart were inspected as references only: they use symbol entry, backend validation and an iframe, not the requested complete autocomplete. No production code will be copied.

Product decision: capture remains the core voice task. An optional, clearly bounded offline instrument catalogue supports ticker/name search, exchange-qualified selection and custom labels without keys. Charts load only when requested, use TradingView's external iframe and attribution, and cannot block recording. They are current reference context, not a historical snapshot or evidence read by the app. Keep widget availability and latency claims qualified. Add only its specific frame origin to CSP.

Iteration 1: implement asset context, retain it in drafts/entries, improve incomplete confirmation and targeted re-recording. A check icon must not imply speech accuracy. Never invent what the user meant from the screenshot.
Iteration 2: show a compact decision calendar immediately after save, provide a month calendar and company/text search, add an optional check-in cue and a next-decision action preserving the instrument. Show the previous reason on linked follow-up capture; preserve it as an independent original entry. Home offers a real reason to return: see what you believed last time, record what changed before acting. No fabricated streaks, recommendations, prices or notifications.
Iteration 3: unit and browser coverage for picker keyboard use, custom/empty search, persistence, chart failure, correction, linked next decisions and calendar; real Docker speech regression and mobile visual QA. Reconcile README, release evidence and dependency disclosures. Preserve v0.1.0; publish a new version only after verification.

Acceptance: TS finds TSLA/Tesla with exchange; selection is optional; unsubmitted search is never treated as selected. Asset survives refresh and is visible in journal search. Custom labels do not imply validated tickers or charts. Missing reasons prevent save with a visible explanation; specific re-recording changes only its target. Calendar highlights saved dates and opens those entries. Existing entries without new fields still work. Third-party chart failure leaves the microphone/save path usable. No human-language validation or hackathon-completion claims without evidence.


Evening progress: iterations 1 and 2 implemented; iteration 3 repaired keyboard focus after selection and shortened mobile confirmation following visual inspection. Linked saved entries can reopen the original reason. Local verification: 11 tests, 27 browser checks, production build and real-engine synthetic-audio browser smoke passed. Provider iframe rendered Tesla through the narrow CSP, and provider failure does not block capture in automated tests. Updated pitch/dependency disclosures and release documentation. Pending: inspect final PDF rendering, publish the explicit diff, wait for Linux Docker/WebKit CI, then record exact source/release refs. This checkout is dirty with only this increment; v0.1.0 is preserved.


Final evening handover — all three iterations complete. Tested application commit a20d36d41335c0daeb0fa81f38781b10f31b04b8 on codex/voice-decision-journal; v0.2.0 adds final evidence documents only. Linux run https://github.com/ashenj-fin/voicedecisionjournal/actions/runs/46294830715 passed: 11 unit/storage checks; 34 browser checks, 2 Linux WebKit recording skips; clean Compose without secrets; real model synthetic English/silence/invalid audio/cleanup; actual browser microphone pipeline through model and save/refresh. Local Chrome suite: 27 passed. Six-page PDF, 9,954 bytes, text extracted and all pages visually reviewed. No source changes remain unverified.

Product outcomes: optional company/instrument context and reference chart; correction per field; incomplete-save guidance; compact mobile confirmation; saved-week calendar and full month/list; company/word search; optional check-in cue; next-decision link with original-reason retrieval. These establish the return journey, not validated retention. Public repository remains independent; main FinTorro checkout and production were not modified. Founder cleanup preserved. Local FastAPI is available at http://127.0.0.1:3000/voicedecisionjournal/ with model ready. No public app hosting or hackathon submission. v0.1.0 preserved.

Next action for founder: refresh the local app, select TS→TSLA, speak/check/save, open the highlighted calendar day and record a next decision. Test physical iPhone/Android and Indian speech; record the real narrated <=3-minute YouTube demo from docs/DEMO_SCRIPT.md; check the signed-in deadline/timezone and submit the package. Unverified human testing and Wispr usage must remain unclaimed. Final docs-only commit and v0.2.0 release provide the durable handover for this chat.

## 30 November — FinTorro visual identity

Approved by founder in this chat: apply FinTorro colours, typography and clean homepage section structure to the standalone journal at port 3000. Current starting revision 6606e7b is clean. Live fintorro.com was rendered and its current homepage PRD/design guidelines inspected; live appearance takes precedence over old cream/serif prototype styling. Use Nunito Sans throughout, orange #FF7C24, charcoal #232830/#0B0D11, white and #DDE2EA text. The existing public FinTorro logo is the only reused brand asset; application code remains independently authored. This supersedes the earlier cream/green visual direction, not the keyless prototype or storage contracts.

Implementation: replace palette literals with shared semantic tokens, remove serif headings, and brand header/footer, capture, saved entry/calendar, composer and reference chart. Homepage follows hero → short capability strip → three-step explanation → working examples → future-self/return section → final recording action. Do not imply existing production coaching, payments, customer endorsements or cloud saving. Keep real microphone and immediate recording visible, optional context and all existing persistence behavior intact.

Validation: build and existing unit/browser journeys; visual inspection at 390px and desktop plus narrow/mobile/tablet layout checks, keyboard focus/contrast and composer reachability. Update product review and README with new screenshots. Preserve v0.2.0 tag; this is a local and public-source refinement, not a FinTorro production deployment. Finish with a committed resumable handover and exact verification limits.

Branding handover — implementation complete on codex/voice-decision-journal, based on 6606e7b. Shared semantic palette replaced cream/green; all typography is Nunito Sans; new homepage sections live in src/features/journal-home. Header uses the bundled FinTorro logo to avoid an initial asset-route 404 found and repaired during visual QA. Core state/storage behavior remains unchanged. Local checks: 11 unit/storage passed, final browser suite 27 passed, production build passed, five viewport sizes passed. First browser run had one synthetic no-audio failure; rerun passed, cause unproven. Screenshots cover homepage, confirmation, saved entry and calendar at 390/1280px. Founder workspace cleanup and unrelated FinTorro checkout changes were preserved.

Delivery scope: local app at port 3000 and a separate public-source commit; preserve existing v0.2.0 tag. No production deployment, new release, pitch regeneration or submission. Next action: refresh local app and review the branded flow. Actual device/language validation and narrated submission video remain outstanding as previously recorded.

## 30 November — independent journal mark
Founder supersedes the preceding logo/name decision: remove FinTorro from the user journey and create an original voice/chart/decision mark. Explicitly exclude any personal name or signature. Preserve the approved orange/charcoal palette, Nunito Sans and clean sections. Use a hand-authored SVG for crisp small-size rendering and a matching favicon. Shorten repeated storage copy to “Stored in this browser”; retain the actual no-sync/data-clearing limitation in privacy details. No storage or authentication change is authorized or implied. Verify build, existing tests and narrow/desktop screenshots, then commit the bounded identity update.

Independent identity completed: original decision-mark.svg replaces the removed logo asset in header/favicon; no personal signature. Retained existing colours/type/sections. Interface now says “Stored in this browser”; privacy retains no account/sync and clearing-data limitations. Verification: production build, 11 unit/storage tests, five-width browser capture/save/calendar/layout/privacy checks passed. Mobile screenshot and desktop mark visually reviewed. No storage, auth or recording changes. Deliver as a bounded source commit based on f067524; local port 3000 serves this build. Remaining submission and human-device checks are unchanged.

## 30 November — hero image and section grouping
Founder requests an appropriate image above the hero kicker, a divider below recording reassurance, the “Your next decision” CTA immediately after the hero, and one combined future-self section instead of repeated notes. Keep the existing footer at the bottom; move the language note, illustrative decision and capability strip into the combined future-self section. Preserve existing recording/typing handlers and returned-entry shortcuts. Generate an original compact transparent illustration; store it inside the project and document its generation. Verify desktop/narrow layout, section order and both record entry points.

Section refinement handover: completed on codex/voice-decision-journal based on 576c2af. Added locally bundled generated decision-hero.png, 1536×1024 with alpha; prompt and provenance in THIRD_PARTY_NOTICES.md. Split NextDecision and FutureSelf components, moved CTA directly below hero divider, merged prior example/return story/capabilities, moved languages into that section with explicit experimental footnote. Footer stays at page bottom. Existing recent entries, drafts, recording, save and calendar contracts preserved. Production build and 11 tests passed; four-width browser image/order/layout/save/CTA checks passed. Inspected mobile hero and desktop full-page screenshots. Local port3000 serves updated dist; commit/push is source publication only, not production deployment. Prior human/device/submission limitations remain.

## 30 November — simpler logo, human hero, persistent header
Founder finds the chart/wave mark unreadable. Replace it with a microphone inside a notebook outline: speak it, keep it. Replace object illustration with an original human editorial image showing a man speaking a decision into his phone beside a laptop and journal; latest user steering explicitly chooses male. Keep the header visible while scrolling using sticky positioning with anchor offsets and below-dialog stacking. Preserve capture/storage behavior. Verify image/favicon, scroll position, anchor visibility, modal stacking and mobile widths; record final image prompt/provenance.

Human identity handover: implemented microphone-inside-notebook logo, generated male hero (latest founder request) and sticky header with safe stacking and anchor offsets. Initial generated photo incorrectly placed graphics on outer laptop lid; corrected before use, then changed subject to male. Current asset decision-hero-human.png is a locally bundled ~2 MB illustration of a fictional person; original assets retained historically. Build and 11 tests passed; four-width browser sticky/anchor/modal/image/layout/save checks passed. Branch codex/voice-decision-journal based on 24540d3; local port3000 serves new build. No backend, storage or production deployment changes. Prompt provenance, screenshots and verification updated.
