import { useSyncExternalStore } from "react";

export type RadioStatus = "idle" | "loading" | "playing" | "error";

interface RadioState {
  status: RadioStatus;
  error: string | null;
  volume: number;
  started: boolean;
}

const DEFAULT_STREAM_URL = "https://hwdyqwtbrixymenbhaga.supabase.co/functions/v1/radio-proxy";
const STREAM_LOST_MESSAGE = "Se cayó la señal. Tocá play de nuevo.";

export function parseStreamUrls(raw: string | undefined): string[] {
  const urls = (raw ?? "")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean);
  return urls.length > 0 ? urls : [DEFAULT_STREAM_URL];
}

const env = (import.meta as { env?: Record<string, string | undefined> }).env;
// Primero la transmisión que muestra el card de PugnaVT (proxy same-origin);
// si falla sigue la lista configurada, cuyo fallback es la emisión previa.
const PUGNAVT_CARD_STREAM_URL = "/api/radio-stream";
export function buildStreamUrls(raw: string | undefined): string[] {
  return [PUGNAVT_CARD_STREAM_URL, ...parseStreamUrls(raw)];
}
// Comma-separated list, tried in order; the first URL that starts playing wins.
const STREAM_URLS = buildStreamUrls(
  env?.["VITE_RADIO_STREAM_URLS"] ?? env?.["VITE_RADIO_STREAM_URL"],
);

let state: RadioState = {
  status: "idle",
  error: null,
  volume: 0.8,
  started: false,
};

interface HlsHandle {
  destroy: () => void;
  on: (event: string, listener: (event: unknown, data: { fatal?: boolean }) => void) => void;
}

let audioEl: HTMLAudioElement | null = null;
let hls: HlsHandle | null = null;
// A pause while `play()` is still pending must cancel that in-flight attempt.
let cancelled = false;
// While a URL is being tried, its errors belong to that attempt, not to the UI.
let attempting = false;
// Rejects the URL currently being tried when HLS reports a fatal error.
let failAttempt: ((err: Error) => void) | null = null;

const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) fn();
}

function setState(patch: Partial<RadioState>) {
  state = { ...state, ...patch };
  emit();
}

function getAudio(): HTMLAudioElement {
  if (audioEl) return audioEl;
  audioEl = new Audio();
  audioEl.crossOrigin = "anonymous";
  audioEl.preload = "none";
  audioEl.volume = state.volume;
  audioEl.addEventListener("playing", () => {
    if (!cancelled) setState({ status: "playing", error: null });
  });
  audioEl.addEventListener("waiting", () => {
    if (!cancelled) setState({ status: "loading" });
  });
  audioEl.addEventListener("pause", () => {
    if (state.status === "playing") setState({ status: "idle" });
  });
  audioEl.addEventListener("error", () => {
    if (state.started && !attempting) {
      setState({ status: "error", error: STREAM_LOST_MESSAGE });
    }
  });
  return audioEl;
}

async function attachStream(url: string) {
  const audio = getAudio();

  if (audio.canPlayType("application/vnd.apple.mpegurl")) {
    audio.src = url;
  } else {
    const Hls = (await import("hls.js")).default;
    if (!Hls.isSupported()) {
      throw new Error("Tu navegador no soporta streaming.");
    }
    hls?.destroy();
    const instance = new Hls({ enableWorker: true, lowLatencyMode: false });
    instance.on(Hls.Events.ERROR, (_event: unknown, data: { fatal?: boolean }) => {
      if (!data.fatal || cancelled) return;
      if (failAttempt) failAttempt(new Error(STREAM_LOST_MESSAGE));
      else setState({ status: "error", error: STREAM_LOST_MESSAGE });
    });
    instance.loadSource(url);
    instance.attachMedia(audio);
    hls = instance as unknown as HlsHandle;
  }
}

function teardown(audio: HTMLAudioElement) {
  hls?.destroy();
  hls = null;
  audio.removeAttribute("src");
  audio.load();
}

// Resolves once the audio starts; rejects if this URL fails before that.
async function tryStream(audio: HTMLAudioElement, url: string) {
  const failed = new Promise<never>((_, reject) => {
    failAttempt = reject;
  });
  failed.catch(() => {});
  try {
    await attachStream(url);
    await Promise.race([audio.play(), failed]);
  } finally {
    failAttempt = null;
  }
}

export async function playRadio(urls: string[] = STREAM_URLS): Promise<boolean> {
  if (state.status === "loading") return true;
  cancelled = false;
  const audio = getAudio();
  setState({ status: "loading", started: true, error: null });
  attempting = true;
  let lastError: unknown = null;
  try {
    for (const url of urls) {
      if (cancelled) return false;
      try {
        await tryStream(audio, url);
        if (cancelled) {
          audio.pause();
          return false;
        }
        return true;
      } catch (err) {
        if (cancelled) return false;
        lastError = err;
        teardown(audio);
      }
    }
    setState({
      status: "error",
      error: lastError instanceof Error ? lastError.message : "No se pudo conectar a la radio.",
    });
    return false;
  } finally {
    attempting = false;
  }
}

export function pauseRadio() {
  cancelled = true;
  const audio = getAudio();
  audio.pause();
  setState({ status: "idle" });
}

export function setVolume(v: number) {
  const clamped = Math.min(1, Math.max(0, v));
  setState({ volume: clamped });
  if (audioEl) audioEl.volume = clamped;
}

export function useRadio() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state,
  );
}
