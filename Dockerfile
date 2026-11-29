FROM node:20.19.0-bookworm-slim AS frontend
WORKDIR /build
COPY package*.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM python:3.11.14-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 MODEL_DIR=/models/small HF_HUB_DISABLE_TELEMETRY=1 HF_HUB_OFFLINE=1
WORKDIR /app
COPY server/requirements.txt ./server/requirements.txt
RUN pip install --no-cache-dir -r server/requirements.txt
COPY server ./server
RUN HF_HUB_OFFLINE=0 python server/download_model.py && rm -rf /root/.cache/huggingface
COPY --from=frontend /build/dist ./dist
RUN useradd --uid 10001 --create-home journal && chown -R journal:journal /app /models
USER journal
EXPOSE 3000
HEALTHCHECK --interval=15s --start-period=120s CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:3000/voicedecisionjournal/api/health')"
CMD ["uvicorn", "server.app:app", "--host", "0.0.0.0", "--port", "3000", "--no-access-log"]
