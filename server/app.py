"""Same-origin, ephemeral speech transcription. Never log audio or transcripts."""
import asyncio
import logging
import os
import tempfile
from contextlib import asynccontextmanager
from pathlib import Path
from urllib.parse import urlparse

from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

MODEL_DIR = os.getenv('MODEL_DIR', '/models/small')
MAX_BYTES = int(os.getenv('MAX_AUDIO_BYTES', '10485760'))
BASE = '/voicedecisionjournal'
DIST = Path(__file__).resolve().parent.parent / 'dist'
model = None
model_failed = False
inference_lock = asyncio.Lock()


def load_model():
    global model, model_failed
    try:
        import onnxruntime
        onnxruntime.disable_telemetry_events()
        from faster_whisper import WhisperModel
        model = WhisperModel(MODEL_DIR, device='cpu', compute_type='int8',
                             cpu_threads=min(4, os.cpu_count() or 2), local_files_only=True)
    except Exception:
        model_failed = True
        logging.error('Speech model unavailable. Check model installation; typing remains available.')


@asynccontextmanager
async def lifespan(_app):
    task = asyncio.create_task(asyncio.to_thread(load_model))
    yield
    await task


app = FastAPI(title='VoiceDecisionJournal', lifespan=lifespan, docs_url=None, redoc_url=None)


@app.middleware('http')
async def headers(request: Request, call_next):
    # Reject oversized requests before multipart parsing. Also bound each streamed file below.
    length = request.headers.get('content-length')
    if length:
        try:
            if int(length) > MAX_BYTES + 65536:
                from fastapi.responses import JSONResponse
                return JSONResponse({'detail':'Recording is too large. Keep it under 60 seconds and 10 MB.'}, status_code=413)
        except ValueError:
            raise HTTPException(400, 'Invalid content length')
    response = await call_next(request)
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'same-origin'
    response.headers['Permissions-Policy'] = 'microphone=(self), camera=()'
    response.headers['Content-Security-Policy'] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; font-src 'self'; frame-src https://www.tradingview-widget.com; frame-ancestors 'none'; base-uri 'self'"
    if '/api/' in request.url.path:
        response.headers['Cache-Control'] = 'no-store'
    return response


@app.get(BASE + '/api/health')
async def health():
    return {'ok': True}


@app.get(BASE + '/api/ready')
async def ready():
    return {'ready': model is not None, 'status': 'ready' if model is not None else 'unavailable' if model_failed else 'loading'}


def recognize(path: str, language: str):
    # Decode and bound actual duration, not just an untrusted extension or declared MIME.
    from faster_whisper.audio import decode_audio
    samples = decode_audio(path, sampling_rate=16000)
    if len(samples) > 65 * 16000:
        raise ValueError('Recording exceeds 60 seconds. Please record a shorter note.')
    if len(samples) < 1600:
        return ''
    segments, _ = model.transcribe(samples, language=None if language == 'auto' else language,
        beam_size=5, vad_filter=True, condition_on_previous_text=False)
    return ' '.join(s.text.strip() for s in segments if s.no_speech_prob < 0.6).strip()


@app.post(BASE + '/api/transcribe')
async def transcribe(request: Request, audio: UploadFile = File(...), language: str = Form('auto')):
    try:
        origin = request.headers.get('origin')
        if origin and urlparse(origin).hostname != request.url.hostname:
            raise HTTPException(403, 'Use the microphone from this app.')
        if language not in {'auto', 'en', 'hi', 'te'}:
            raise HTTPException(422, 'Choose a supported speech language.')
        if model is None:
            raise HTTPException(503, 'Voice service is starting or unavailable. Try again shortly, or type instead.')
        if inference_lock.locked():
            raise HTTPException(429, 'Another recording is being processed. Please retry shortly.')
        async with inference_lock:
            with tempfile.TemporaryDirectory(prefix='vdj-audio-') as tmp:
                path = Path(tmp) / 'recording'
                size = 0
                with path.open('wb') as target:
                    while chunk := await audio.read(65536):
                        size += len(chunk)
                        if size > MAX_BYTES:
                            raise HTTPException(413, 'Recording is too large. Use a shorter note.')
                        target.write(chunk)
                if not size:
                    raise HTTPException(400, 'No audio received. Please record again.')
                try:
                    text = await asyncio.to_thread(recognize, str(path), language)
                except ValueError as exc:
                    raise HTTPException(422, str(exc)) from None
                except Exception:
                    raise HTTPException(422, 'Could not read this recording. Record again or type instead.') from None
                return {'text': text}
    finally:
        await audio.close()


@app.get('/')
@app.get(BASE)
async def root():
    return RedirectResponse(BASE + '/')


if DIST.exists():
    app.mount(BASE + '/assets', StaticFiles(directory=DIST / 'assets'), name='assets')


@app.get(BASE + '/')
async def index():
    if not (DIST / 'index.html').exists():
        raise HTTPException(503, 'Frontend not built. Run npm ci and npm run build.')
    return FileResponse(DIST / 'index.html', headers={'Cache-Control': 'no-cache'})
