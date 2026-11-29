# v0.2.0 — decision context and return journey

Three refinement iterations add optional ticker/company search (including TS→TSLA), custom labels, an on-demand external reference chart, targeted speech corrections, a compact saved-decision calendar and linked next decisions. An optional check-in cue and company/text search make earlier reasons easier to retrieve. Originals remain separate from follow-ups and reflections. Incomplete confirmation is explicit and the mobile Save action is closer to required fields.

Application source: `a20d36d41335c0daeb0fa81f38781b10f31b04b8`. Local checks: 11 logic/storage tests, 27 responsive browser checks and actual local speech-engine integration with synthetic audio. [Final Linux CI](https://github.com/ashenj-fin/voicedecisionjournal/actions/runs/46294830715) passed clean keyless Docker startup and real speech integration, plus 34 browser checks with two documented Linux WebKit recording skips. The v0.2.0 release adds only final documentation to this tested code. See VERIFICATION.md for coverage and limits. Public hosting and YouTube submission are not complete. No actual-device or Indian-accent validation is claimed.

The pitch PDF and founder recording guide now describe the return loop and optional chart dependency. No production FinTorro code, customer records or authentication were imported. No hackathon form was submitted.

---

# v0.1.0 — 29 November 2026

Application revision: eec6106471c11408d8b00e1a02e0ec268fc5927d. The v0.1.0 tag includes that code plus final verification, submission documents and screenshots.

This independent prototype implements voice/text decision capture, editable confirmation, IndexedDB persistence, optional photos, original-word recall, appended reflections, a dated journal/calendar and two explicitly fictional examples. It starts from Docker Compose without keys; faster-whisper small/int8 is included in the image at a pinned revision.

Source is public at https://github.com/ashenj-fin/voicedecisionjournal. No production FinTorro code, authentication, credentials or customer data were imported. Existing FinTorro local changes and founder file cleanup were preserved.

See `VERIFICATION.md` for actual checks and gaps. The required YouTube video remains founder-recorded work; no hackathon form has been submitted. Public hosting is optional and has not been deployed. No claim of human validation, accurate Telugu recognition or financial benefit is made.
