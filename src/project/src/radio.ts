import { useSyncExternalStore } from 'react';

export type RadioStatus = 'idle' | 'loading' | 'playing' | 'error';

interface RadioState {
  status: RadioStatus;
  error: string | null;
  volume: number;
  started: boolean;
}

let state: RadioState = {
  status: 'idle',
  error: null,
  volume: 0.8,
  started: false,
};

let audioEl: HTMLAudioElement | null = null;
let hls: { destroy: () => void } | null = null;

const STREAM_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/radio-proxy`;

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
  audioEl.crossOrigin = 'anonymous';
  audioEl.preload = 'none';
  audioEl.volume = state.volume;
  audioEl.addEventListener('playing', () => setState({ status: 'playing', error: null }));
  audioEl.addEventListener('waiting', () => setState({ status: 'loading' }));
  audioEl.addEventListener('pause', () => {
    if (state.status === 'playing') setState({ status: 'idle' });
  });
  audioEl.addEventListener('error', () => {
    if (state.started) {
      setState({ status: 'error', error: 'Se cayó la señal. Tocá play de nuevo.' });
    }
  });
  return audioEl;
}

async function attachStream() {
  const audio = getAudio();
  const src: string = STREAM_URL;

  if (audio.canPlayType('application/vnd.apple.mpegurl')) {
    audio.src = src;
  } else {
    const Hls = (await import('hls.js')).default;
    if (Hls.isSupported()) {
      hls?.destroy();
      const instance = new Hls({ enableWorker: true, lowLatencyMode: false });
      instance.loadSource(src);
      instance.attachMedia(audio);
      hls = instance;
    } else {
      throw new Error('Tu navegador no soporta streaming.');
    }
  }
}

export async function playRadio() {
  if (state.status === 'loading') return;
  const audio = getAudio();
  setState({ status: 'loading', started: true, error: null });
  try {
    if (!audio.src && !hls) {
      await attachStream();
    }
    await audio.play();
  } catch (err) {
    setState({
      status: 'error',
      error: err instanceof Error ? err.message : 'No se pudo conectar a la radio.',
    });
  }
}

export function pauseRadio() {
  const audio = getAudio();
  audio.pause();
  setState({ status: 'idle' });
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
  );
}
