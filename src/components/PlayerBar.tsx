import { Loader2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useRef, useState } from "react";

import { pauseRadio, playRadio, setVolume, useRadio } from "../lib/radio";

export function PlayerBar() {
  const { status, error, volume } = useRadio();
  const [muted, setMuted] = useState(false);
  const lastVolume = useRef(volume);

  const playing = status === "playing";
  const loading = status === "loading";

  return (
    <div className="player-bar fixed inset-x-0 bottom-0 z-50 border-t-2 border-foreground bg-card text-card-foreground">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-3">
        <button
          type="button"
          onClick={() => (playing || loading ? pauseRadio() : playRadio())}
          aria-label={playing || loading ? "Pausar la radio" : "Escuchar la radio"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-primary text-primary-foreground shadow-brutal transition-transform hover:scale-105 active:scale-95"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : playing ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="h-5 w-5 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm">RADIO GVP2027 — la radio de la piolación</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground" aria-live="polite">
            {error ? (
              <span className="text-destructive">{error}</span>
            ) : loading ? (
              "Conectando con la radio..."
            ) : playing ? (
              <>
                <span className="live-dot mr-1.5 inline-block align-middle" aria-hidden="true" />
                EN VIVO
              </>
            ) : (
              "Tocá play para escuchar"
            )}
          </p>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => {
              if (muted) {
                setMuted(false);
                setVolume(lastVolume.current || 0.8);
              } else {
                lastVolume.current = volume;
                setMuted(true);
                setVolume(0);
              }
            }}
            aria-label={muted ? "Activar sonido" : "Silenciar"}
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            {muted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(event) => {
              setMuted(false);
              setVolume(Number(event.target.value));
            }}
            aria-label="Volumen"
            className="h-1 w-24 cursor-pointer accent-primary"
          />
        </div>
      </div>
    </div>
  );
}
