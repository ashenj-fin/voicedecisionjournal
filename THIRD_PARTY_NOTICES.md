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

Historical object illustration; superseded in the current interface by the human hero below.

Project asset: `src/features/journal-home/decision-hero.png` (1536×1024, alpha channel, approximately 1.9 MB). Created using the built-in image-generation tool, not copied from the reference homepage. The image is illustrative, not a screenshot of actual product analysis. Original generated output is retained separately; this project bundles its own copy.

Final generation prompt:

> Use case: stylized-concept. Asset type: compact website hero illustration for Voice Decision Journal. Create a refined editorial 3D still life: an orange-and-charcoal microphone beside an open ivory notebook, with a small floating dark card containing a simple fluctuating financial chart and one highlighted circular decision point. Communicate speaking your reasoning and remembering it later. Wide horizontal composition, three objects closely grouped, generous transparent margins, clear silhouettes readable at 260px wide. Matte materials, soft studio lighting, subtle orange #FF7C24 accents, charcoal #232830, warm white. Real transparent background, no floor rectangle. No people, no text, no letters, no numbers, no logos, no currency symbols, no upward arrow, no glowing sci-fi effects, no watermark. Sophisticated, calm, clean product illustration.

## Current human hero — 30 November 2026

Project asset: `src/features/journal-home/decision-hero-human.png` (1672×941, approximately 2 MB). Generated and refined with the built-in image-generation tool. This is an illustrative fictional subject, not a customer endorsement. The male subject follows the founder’s explicit preference. The earlier object image remains historical and is not imported by the current app.

Initial generation prompt:

> Use case: photorealistic-natural. Asset type: human editorial hero photograph for Voice Decision Journal, a voice-first decision journal for Indian traders and investors. A candid, realistic Indian woman in her early thirties at a modest, tasteful home workspace, speaking a short reflective voice note into a smartphone held naturally near her mouth. She looks thoughtful and calm toward her laptop, not at the camera. The laptop shows a subtle generic financial chart with rises and falls, no readable numbers or words and no recognizable trading brand. An open notebook lies beside the laptop, linking spoken reasoning with a journal. Natural window light, warm wood, a small plant, restrained orange accent on the notebook against charcoal laptop; authentic everyday environment, no luxury trading fantasy. Wide horizontal framing, person and phone clear in the middle, face and hand unobstructed, waist-up medium shot, contextual laptop and notebook visible. Photorealistic skin and hands, quiet moment before a decision, not celebrating profit. No text, labels, logos, watermark, trophies or huge trading wall. Image will be displayed at 480px desktop and 300px mobile, keep the key action visually legible.

Correction prompt (fixed an unrealistic chart on the outer laptop lid):

> Edit this hero photograph. Preserve the Indian woman speaking into her phone, her face, pose, hands, open notebook, light and warm setting. Correct ONLY the laptop: the original incorrectly puts a chart on the OUTSIDE of the lid. Show a physically realistic laptop with a plain charcoal outer lid facing the camera and the actual screen facing the woman, so the chart is NOT visible to us. Remove all chart graphics from the outer lid. The woman is recording a decision while looking at her own laptop screen. No new objects, no text or brands. Keep the wide composition.

Final edit prompt:

> Edit this photograph for a Voice Decision Journal website hero. Replace the woman with an Indian man in his early thirties, wearing a simple pale blue casual shirt, natural short dark hair and light stubble. Preserve the same thoughtful, calm expression and the exact action: speaking a reflective voice note into a smartphone held near his mouth while looking at his laptop. Keep the same framing, realistic hand position, warm home workspace, open notebook with orange ribbon, plant, daylight, and plain charcoal laptop outer lid. The laptop screen faces the man; never put graphics on its outside lid. Anatomically realistic face and hands. No other people, text, logos or watermark. Wide editorial photograph, authentic and unposed.
