# Third-party components

Original application code is MIT licensed. Dependency and model licences remain their own.

- React / React DOM: MIT, https://github.com/facebook/react
- Vite: MIT, https://github.com/vitejs/vite
- Lucide icons: ISC, https://github.com/lucide-icons/lucide
- Nunito Sans: SIL Open Font License 1.1, distributed via Fontsource, https://github.com/googlefonts/nunito
- FastAPI: MIT, https://github.com/fastapi/fastapi
- Uvicorn: BSD-3-Clause, https://github.com/encode/uvicorn
- faster-whisper: MIT, https://github.com/SYSTRAN/faster-whisper
- Whisper small converted weights: MIT; source https://huggingface.co/Systran/faster-whisper-small ; pinned revision 536b0662742c02347bc0e980a01041f333bce120. Original Whisper: https://github.com/openai/whisper
- CTranslate2: MIT, https://github.com/OpenNMT/CTranslate2
- PyAV and its bundled codecs: https://github.com/PyAV-Org/PyAV (BSD-3-Clause; FFmpeg components retain their licences).
- Playwright (Apache-2.0) and fake-indexeddb (Apache-2.0) are test-only dependencies.

Dependency versions and transitive dependencies are recorded in package-lock.json and server/requirements.txt. Model weights are downloaded into the Docker image, not committed to Git.

Optional external service: TradingView Advanced Chart iframe, with visible attribution and link. It is not bundled or covered by this repository’s MIT licence. Provider terms and market-data availability apply: https://www.tradingview.com/widget-docs/ . The keyless journal does not depend on the chart being available.

The current journal logo is an original SVG authored for this project and covered by the application licence. The previously used FinTorro logo has been removed from the current application; historical revisions and screenshots retain their original owner’s brand rights.

## Generated hero illustration — 30 November 2026

Project asset: `src/features/journal-home/decision-hero.png` (1536×1024, alpha channel, approximately 1.9 MB). Created using the built-in image-generation tool, not copied from the reference homepage. The image is illustrative, not a screenshot of actual product analysis. Original generated output is retained separately; this project bundles its own copy.

Final generation prompt:

> Use case: stylized-concept. Asset type: compact website hero illustration for Voice Decision Journal. Create a refined editorial 3D still life: an orange-and-charcoal microphone beside an open ivory notebook, with a small floating dark card containing a simple fluctuating financial chart and one highlighted circular decision point. Communicate speaking your reasoning and remembering it later. Wide horizontal composition, three objects closely grouped, generous transparent margins, clear silhouettes readable at 260px wide. Matte materials, soft studio lighting, subtle orange #FF7C24 accents, charcoal #232830, warm white. Real transparent background, no floor rectangle. No people, no text, no letters, no numbers, no logos, no currency symbols, no upward arrow, no glowing sci-fi effects, no watermark. Sophisticated, calm, clean product illustration.
