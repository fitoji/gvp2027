import { useState } from 'react';
import {
  Play,
  Pause,
  Radio as RadioIcon,
  Volume2,
  VolumeX,
  Twitter,
  Heart,
  Music2,
  Palmtree,
  Loader2,
} from 'lucide-react';
import { TurntableScene, PalmHeroScene } from '@/components/Turntable';
import { useRadio, playRadio, pauseRadio, setVolume } from '@/radio';

function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-red-400">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
      </span>
      En vivo
    </span>
  );
}

function PlayerBar() {
  const { status, volume } = useRadio();
  const [muted, setMuted] = useState(false);

  const playing = status === 'playing';
  const loading = status === 'loading';

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-neutral-950/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <button
          onClick={() => (playing || loading ? pauseRadio() : playRadio())}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-500 text-neutral-950 transition hover:scale-105 hover:bg-orange-400 active:scale-95"
          aria-label={playing || loading ? 'Pausar la radio' : 'Escuchar la radio'}
        >
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : playing ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="h-6 w-6 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <RadioIcon className="h-4 w-4 shrink-0 text-orange-400" />
            <p className="truncate text-sm font-bold text-white">
              RADIO GVP2027 — Todos los hits en un solo lugar
            </p>
          </div>
          <div className="mt-1 flex h-4 items-end gap-[3px]">
            {playing
              ? Array.from({ length: 24 }, (_, i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-sm bg-gradient-to-t from-orange-500 to-lime-400"
                    style={{
                      height: `${20 + Math.abs(Math.sin(i * 1.7)) * 80}%`,
                      animation: `eq 0.9s ease-in-out ${i * 0.07}s infinite alternate`,
                    }}
                  />
                ))
              : Array.from({ length: 24 }, (_, i) => (
                  <span key={i} className="h-[3px] w-[3px] rounded-sm bg-white/20" />
                ))}
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setVolume(next ? 0 : 0.8);
            }}
            className="text-white/60 transition hover:text-white"
            aria-label={muted ? 'Activar sonido' : 'Silenciar'}
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-5 w-5" />
            ) : (
              <Volume2 className="h-5 w-5" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={muted ? 0 : volume}
            onChange={(e) => {
              setMuted(false);
              setVolume(Number(e.target.value));
            }}
            className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-white/20 accent-orange-500"
            aria-label="Volumen"
          />
        </div>
      </div>
    </div>
  );
}

function Hero() {
  const { status, error } = useRadio();
  const playing = status === 'playing';

  return (
    <header className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-lime-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌴</span>
          <span className="font-black tracking-tight text-white">
            RADIO <span className="text-orange-400">GVP2027</span>
          </span>
        </div>
        <a
          href="https://x.com/hashtag/GVP2027"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-orange-400/60 hover:text-white"
        >
          <Twitter className="h-4 w-4" />
          #GVP2027
        </a>
      </nav>

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-6 pb-28 pt-8 lg:grid-cols-2 lg:pb-40">
        <div className="text-center lg:text-left">
          <LiveBadge />
          <h1 className="mt-6 text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            RADIO
            <br />
            <span className="bg-gradient-to-r from-orange-400 via-orange-500 to-lime-400 bg-clip-text text-transparent">
              GVP2027
            </span>{' '}
            🌴
          </h1>
          <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-white/70 lg:mx-0">
            Buen día a todos los gordos GVP. Todos los hits en un solo lugar,
            24/7 para ir cargando.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <button
              onClick={() => (playing || status === 'loading' ? pauseRadio() : playRadio())}
              className="group flex items-center gap-3 rounded-full bg-orange-500 px-8 py-4 text-lg font-black text-neutral-950 shadow-lg shadow-orange-500/30 transition hover:scale-105 hover:bg-orange-400 active:scale-95"
            >
              {status === 'loading' ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : playing ? (
                <Pause className="h-6 w-6 fill-current" />
              ) : (
                <Play className="h-6 w-6 fill-current transition group-hover:scale-110" />
              )}
              {status === 'loading'
                ? 'Cargando…'
                : playing
                  ? 'Sonando'
                  : 'Dale play'}
            </button>
            <span className="text-sm text-white/50">gratis, sin registro, puro hit</span>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}
        </div>

        <div className="relative h-[380px] sm:h-[460px]">
          <PalmHeroScene playing={playing} />
        </div>
      </div>
    </header>
  );
}

function TurntableSection() {
  const { status, error } = useRadio();
  const playing = status === 'playing';
  const loading = status === 'loading';

  return (
    <section className="relative mx-auto max-w-6xl px-6 pb-24">
      <div className="grid items-center gap-10 rounded-3xl border border-white/10 bg-white/[0.03] p-8 sm:p-12 lg:grid-cols-2">
        <div className="order-2 h-[360px] sm:h-[440px] lg:order-1">
          <TurntableScene />
        </div>
        <div className="order-1 text-center lg:order-2 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-lime-400/30 bg-lime-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-lime-300">
            <Music2 className="h-3.5 w-3.5" />
            Click en el tocadiscos
          </span>
          <h2 className="mt-5 text-4xl font-black tracking-tight text-white sm:text-5xl">
            Tocá el disco,
            <br />
            <span className="text-orange-400">arranca la fiesta</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-white/70 lg:mx-0">
            El vinilo gira cuando la radio suena. Dale click para ponerla o
            sacarla de aire.
          </p>
          <button
            onClick={() => (playing || loading ? pauseRadio() : playRadio())}
            className="mt-8 inline-flex items-center gap-3 rounded-full border-2 border-orange-500 px-8 py-4 text-lg font-black text-orange-400 transition hover:bg-orange-500 hover:text-neutral-950 active:scale-95"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : playing ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
            {playing ? 'Parar' : 'Escuchar'}
          </button>
          {error && (
            <p className="mt-4 text-sm text-red-300">{error}</p>
          )}
        </div>
      </div>
    </section>
  );
}

const PROGRAMS = [
  {
    emoji: '🌅',
    name: 'Buen día gordos GVP',
    time: 'Todas las mañanas',
    desc: 'Arrancá el día cargando con los clásicos.',
  },
  {
    emoji: '🌞',
    name: 'Tardes Pioladoras',
    time: 'De 14 a 18',
    desc: 'Hits, humor y nada de productividad.',
  },
  {
    emoji: '🌙',
    name: 'Modo Espiral',
    time: 'Después de las 00',
    desc: 'Para los insomnes del archipiélago.',
  },
];

function Sections() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-center text-3xl font-black tracking-tight text-white sm:text-4xl">
          La grilla <span className="text-lime-400">más pioladora</span>
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {PROGRAMS.map((p) => (
            <div
              key={p.name}
              className="group rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-orange-400/40 hover:bg-white/[0.05]"
            >
              <span className="text-4xl transition group-hover:scale-125 inline-block">
                {p.emoji}
              </span>
              <h3 className="mt-4 text-xl font-bold text-white">{p.name}</h3>
              <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-orange-400">
                {p.time}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-28">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-10 text-center sm:p-16">
          <span className="pointer-events-none absolute -top-6 left-8 text-8xl opacity-30 rotate-12">
            🌴
          </span>
          <span className="pointer-events-none absolute -bottom-8 right-6 text-9xl opacity-30 -rotate-12">
            🏝️
          </span>
          <Palmtree className="mx-auto h-10 w-10 text-neutral-900/70" />
          <h2 className="mt-4 text-3xl font-black tracking-tight text-neutral-950 sm:text-4xl">
            Sumate al archipiélago GVP
          </h2>
          <p className="mx-auto mt-3 max-w-lg font-medium text-neutral-900/80">
            Seguinos en X para no perderte ni un hit, ni un meme, ni una
            trasmisión en vivo.
          </p>
          <a
            href="https://x.com/hashtag/GVP2027"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-8 py-4 font-black text-white transition hover:scale-105 active:scale-95"
          >
            <Twitter className="h-5 w-5" />
            Seguir #GVP2027
          </a>
        </div>
      </section>
    </>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 py-10 pb-28">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 text-center">
        <span className="text-3xl">🌴</span>
        <p className="font-bold text-white">
          RADIO GVP2027 — todos los hits en un solo lugar
        </p>
        <p className="text-sm text-white/50">
          Hecha con amor por y para los gordos GVP 🏝️
        </p>
        <a
          href="https://x.com/ThySerpent73/status/2132088361481384109"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-orange-400"
        >
          <Heart className="h-4 w-4" />
          Fuente de la radio
        </a>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white antialiased">
      <Hero />
      <TurntableSection />
      <Sections />
      <Footer />
      <PlayerBar />
    </div>
  );
}
