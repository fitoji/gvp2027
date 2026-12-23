import { useSyncExternalStore } from "react";

export type RadioStatus = "idle" | "loading" | "playing" | "error";

interface RadioState {
  status: RadioStatus;
  error: string | null;
  volume: number;
  started: boolean;
}

const STREAM_URL =
  (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_RADIO_STREAM_URL ??
  "https://hwdyqwtbrixymenbhaga.supabase.co/functions/v1/radio-proxy";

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
    if (state.started) {
      setState({ status: "error", error: "Se cayó la señal. Tocá play de nuevo." });
    }
  });
  return audioEl;
}

async function attachStream() {
  const audio = getAudio();

  if (audio.canPlayType("application/vnd.apple.mpegurl")) {
    audio.src = STREAM_URL;
  } else {
    const Hls = (await import("hls.js")).default;
    if (!Hls.isSupported()) {
      throw new Error("Tu navegador no soporta streaming.");
    }
    hls?.destroy();
    const instance = new Hls({ enableWorker: true, lowLatencyMode: false });
    instance.on(Hls.Events.ERROR, (_event: unknown, data: { fatal?: boolean }) => {
      if (data.fatal && !cancelled) {
        setState({ status: "error", error: "Se cayó la señal. Tocá play de nuevo." });
      }
    });
    instance.loadSource(STREAM_URL);
    instance.attachMedia(audio);
    hls = instance as unknown as HlsHandle;
  }
}

export async function playRadio(): Promise<boolean> {
  if (state.status === "loading") return true;
  cancelled = false;
  const audio = getAudio();
  setState({ status: "loading", started: true, error: null });
  try {
    if (!audio.src && !hls) {
      await attachStream();
    }
    if (cancelled) return false;
    await audio.play();
    if (cancelled) {
      audio.pause();
      return false;
    }
    return true;
  } catch (err) {
    if (cancelled) return false;
    setState({
      status: "error",
      error: err instanceof Error ? err.message : "No se pudo conectar a la radio.",
    });
    return false;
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
