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
