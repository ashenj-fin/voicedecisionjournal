import { useEffect, useRef, useState } from "react";
const API = "/voicedecisionjournal/api";
export function useRecorder(onText, onError, language) {
  const [status, setStatus] = useState("idle");
  const [seconds, setSeconds] = useState(0);
  const recorder = useRef(null),
    stream = useRef(null),
    timer = useRef(null),
    audio = useRef(null),
    abort = useRef(null);
  const active = useRef(false),
    mounted = useRef(true),
    callback = useRef(onText),
    error = useRef(onError),
    lang = useRef(language);
  callback.current = onText;
  error.current = onError;
  lang.current = language;
  const release = () => {
    clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  async function transcribe(blob) {
    if (!blob?.size) {
      active.current = false;
      setStatus("idle");
      error.current("No audio was captured. Try again or type instead.");
      return;
    }
    audio.current = blob;
    setStatus("transcribing");
    const controller = new AbortController();
    abort.current = controller;
    const timeout = setTimeout(() => controller.abort(), 120000);
    try {
      const form = new FormData();
      form.append("audio", blob, "recording");
      form.append("language", lang.current);
      const response = await fetch(`${API}/transcribe`, {
        method: "POST",
        body: form,
        signal: controller.signal,
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(
          body.detail || "Transcription is unavailable. Retry or type instead.",
        );
      if (!body.text?.trim())
        throw new Error(
          "No clear speech detected. Move closer to the microphone and try again.",
        );
      if (mounted.current) {
        callback.current(body.text);
        audio.current = null;
      }
    } catch (e) {
      if (mounted.current)
        error.current(
          e.name === "AbortError"
            ? "Transcription timed out. Your recording is available to retry."
            : e.message ||
                "Connection lost. Retry transcription or type instead.",
        );
    } finally {
      clearTimeout(timeout);
      if (mounted.current) setStatus("idle");
    }
  }
  function stop() {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }
  async function start() {
    if (active.current || status !== "idle") return;
    active.current = true;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw new Error(
          "Recording needs a supported browser on HTTPS or localhost. You can type instead.",
        );
      setStatus("requesting");
      const s = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (!mounted.current) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = s;
      const mime = [
        "audio/webm;codecs=opus",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ].find((t) => MediaRecorder.isTypeSupported(t));
      const r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      recorder.current = r;
      const parts = [];
      let size = 0,
        interrupted = false;
      r.ondataavailable = (e) => {
        if (e.data.size) {
          parts.push(e.data);
          size += e.data.size;
          if (size > 10 * 1024 * 1024) stop();
        }
      };
      r.onstop = () => {
        release();
        active.current = false;
        const blob = new Blob(parts, { type: r.mimeType });
        if (!mounted.current) return;
        if (interrupted)
          error.current(
            "Recording was interrupted. We kept the audio captured so far; review the transcript before saving.",
          );
        void transcribe(blob);
      };
      r.onerror = () => {
        interrupted = true;
        stop();
      };
      s.getAudioTracks().forEach((t) => {
        t.onended = () => {
          interrupted = true;
          stop();
        };
        t.onmute = () => {
          interrupted = true;
          stop();
        };
      });
      setSeconds(0);
      r.start(250);
      setStatus("recording");
      const started = Date.now();
      timer.current = setInterval(() => {
        setSeconds(Math.floor((Date.now() - started) / 1000));
        if (Date.now() - started >= 60000) stop();
      }, 250);
    } catch (e) {
      release();
      active.current = false;
      setStatus("idle");
      error.current(
        e.name === "NotAllowedError"
          ? "Microphone access was denied. Allow it in browser settings, or type instead."
          : e.message,
      );
    }
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden && recorder.current?.state === "recording") {
        error.current(
          "Recording paused when you left the page. Review captured words, then tap the mic to resume.",
        );
        stop();
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      mounted.current = false;
      document.removeEventListener("visibilitychange", hide);
      abort.current?.abort();
      stop();
      release();
    };
  }, []);
  return {
    status,
    seconds,
    start,
    stop,
    retry: () => transcribe(audio.current),
    canRetry: !!audio.current,
  };
}
