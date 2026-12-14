import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useRef, useState } from "react";
import { Youtube } from "lucide-react";
import frasesRaw from "../data/frases.md.txt?raw";

const PalmScene = lazy(() => import("../components/Scenes").then((m) => ({ default: m.PalmScene })));
const TurntableScene = lazy(() => import("../components/Scenes").then((m) => ({ default: m.TurntableScene })));

// Stream de prueba: reemplazar por el stream real de GVP2027.
const X_URL = "https://x.com/ThySerpent73/status/2132088361481384109";
const YOUTUBE_URL = "https://www.youtube.com/@MinisterioGVP";
const STREAM_URL = "https://ice1.somafm.com/groovesalad-128-mp3";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GVP2027 🌴 La radio online que nadie pidió" },
      { name: "description", content: "GVP2027, radio online argentina. Música, joda y cero seriedad las 24 hs." },
      { property: "og:title", content: "GVP2027 🌴 Radio online" },
      { property: "og:description", content: "Radio online argentina. Música, joda y cero seriedad las 24 hs." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const baseMarquee = [
  "GVP2027",
  "EN VIVO DESDE EL CONURBANO",
  "SIN PAUTA OFICIAL (TODAVÍA)",
  "EL ALGORITMO NOS ODIA",
];

const frases = frasesRaw
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => line.replace(/^\d+\.\s*/, ""));

const marquee = [...baseMarquee, ...frases].map((item) => `🌴 ${item} `).join("");

function Index() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); }
    else { a.src = STREAM_URL; a.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }
  };

  return (
    <main className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <audio ref={audio} preload="none" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="font-display text-2xl">🌴 GVP2027</span>
        <button onClick={toggle} className="rounded-full border-2 border-foreground bg-primary px-4 py-2 font-display text-sm text-primary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95">
          {playing ? "⏸ Pausa" : "▶ Escuchar"}
        </button>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-6 px-5 pt-4 md:grid-cols-2">
        <div>
          <p className="inline-block -rotate-2 bg-accent px-3 py-1 font-display text-sm text-accent-foreground">● AL AIRE · 24/7</p>
          <h1 className="mt-4 font-display text-6xl leading-[0.9] md:text-8xl">
            LA RADIO <span className="text-primary">QUE NADIE</span> PIDIÓ
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            GVP2027 es la radio online más argentina del mundo. Temazos, opiniones que no consultamos con nadie y cero seriedad. Si te ofendiste, subile el volumen.
          </p>
          <p className="mt-4 max-w-md text-base text-muted-foreground">
            #GVP2027 es un hashtag viral de la política argentina, sobre todo en X, impulsado por sectores libertarios y seguidores de Javier Milei.
          </p>
          <a href="#tocadiscos" className="mt-6 inline-block rounded-full border-2 border-foreground bg-secondary px-6 py-3 font-display text-secondary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95">
            Dale play al vinilo ↓
          </a>
          <a href={X_URL} target="_blank" rel="noreferrer" className="ml-3 mt-6 inline-block rounded-full border-2 border-foreground bg-accent px-6 py-3 font-display text-accent-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95">
            Escuchanos en 𝕏
          </a>
          <a href={YOUTUBE_URL} target="_blank" rel="noreferrer" className="ml-3 mt-3 inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-[#FF0000] px-6 py-3 font-display text-white shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95">
            <Youtube className="h-5 w-5" />
            Miranos en YouTube
          </a>
        </div>
        <div className="h-[420px] md:h-[560px]">
          <ClientOnly fallback={<div className="grid h-full place-items-center text-9xl">🌴</div>}>
            <Suspense fallback={<div className="grid h-full place-items-center text-9xl">🌴</div>}>
              <PalmScene />
            </Suspense>
          </ClientOnly>
        </div>
      </section>

      <div className="my-10 -rotate-2 overflow-hidden border-y-2 border-foreground bg-primary py-3 text-primary-foreground">
        <div className="animate-marquee whitespace-nowrap font-display text-xl">{marquee.repeat(6)}</div>
      </div>

      <section id="tocadiscos" className="mx-auto max-w-6xl px-5 py-10 text-center">
        <h2 className="font-display text-4xl md:text-6xl">Tocá el <span className="text-secondary">tocadiscos</span></h2>
        <p className="mt-3 text-muted-foreground">Clic para que suene. Arrastrá para girarlo. Sí, es 3D. Sí, nos costó.</p>
        <div className="relative mx-auto mt-6 h-[420px] max-w-3xl rounded-3xl border-2 border-foreground bg-card shadow-brutal">
          <ClientOnly fallback={null}>
            <Suspense fallback={null}>
              <TurntableScene playing={playing} onToggle={toggle} />
            </Suspense>
          </ClientOnly>
          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-background px-3 py-1 font-display text-xs">
            {playing ? "🔊 SONANDO" : "🔇 EN SILENCIO (COMO LOS KUKAS)"}
          </span>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 text-center">
        <h2 className="font-display text-4xl md:text-6xl">Mirá el <span className="text-primary">canal</span></h2>
        <p className="mt-3 text-muted-foreground">El Ministerio en vivo y en directo. Suscribite o hacete el que no viste nada.</p>
        <div className="mx-auto mt-6 aspect-video max-w-4xl overflow-hidden rounded-3xl border-2 border-foreground bg-card shadow-brutal">
          <iframe
            className="h-full w-full"
            src="https://www.youtube.com/embed/videoseries?list=UU0rrq0e4CY-y1mmaHIKm1lg"
            title="Canal de YouTube de Ministerio GVP"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-5 px-5 py-14 md:grid-cols-3">
        {[
          ["📻", "Programación", "Ponele que hay grilla. Hay música todo el día y a veces alguien habla."],
          ["🧉", "Hecho en Argentina", "Con mate, inflación y un router que se cuelga los martes."],
          ["🤡", "Cero seriedad", "Si buscás noticias serias, te equivocaste de dial, amigo."],
        ].map(([e, t, d]) => (
          <div key={t} className="rounded-3xl border-2 border-foreground bg-card p-6 shadow-brutal odd:rotate-1 even:-rotate-1">
            <div className="text-4xl">{e}</div>
            <h3 className="mt-3 font-display text-2xl">{t}</h3>
            <p className="mt-2 text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>

      <footer className="border-t-2 border-foreground px-5 py-8 text-center text-sm text-muted-foreground">
        🌴 GVP2027 · Radio online argentina · Ningún derecho reservado, chorros.
      </footer>
    </main>
  );
}
