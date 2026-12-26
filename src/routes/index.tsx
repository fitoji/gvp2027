import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from "react";
import { Play, Youtube } from "lucide-react";
import { playRadio } from "../lib/radio";
import { parseRadioArchive, type RadioBroadcast } from "../lib/radio-archive";
import { scrollToSection } from "../lib/section-transition";
import { SectionTransitions } from "../components/SectionTransitions";
import frasesRaw from "../data/frases.md.txt?raw";
import { PwaInstallButton } from "../components/PwaInstallButton";
import { BeachBackdrop } from "../components/BeachBackdrop";
import { HeroCaptureStrip } from "../components/HeroCaptureStrip";
import { LiveBadge } from "../components/LiveBadge";
import { LazyOnVisible } from "../components/LazyOnVisible";
import { MarqueeBand } from "../components/MarqueeBand";
import { ThemeSelector } from "../components/ThemeSelector";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, OG_IMAGE, SITE_URL, structuredData } from "../lib/seo";
import {
  buildMarqueeText,
  marqueeDurationSeconds,
  parseFrases,
  splitMarqueeItems,
} from "../lib/marquee";

const PalmScene = lazy(() =>
  import("../components/Scenes").then((m) => ({ default: m.PalmScene })),
);
const ScreenshotCarousel = lazy(() =>
  import("../components/ScreenshotCarousel").then((m) => ({ default: m.ScreenshotCarousel })),
);

// Link del post con la radio; el embed reproduce el post de X.
const X_URL = "https://x.com/ThySerpent73/status/2132088361481384109";
const X_PLAYLIST_URLS = [X_URL, "https://x.com/PugnaVT/status/2133785490927022417"];
// Transmisión en vivo: el iframe usa el embed oficial de X Studio.
const X_BROADCAST_ID = "2nQbgroOEpLPOp";
const X_BROADCAST_URL = `https://x.com/i/broadcasts/${X_BROADCAST_ID}`;
const xBroadcastEmbedUrl = (id: string) => `https://studio.x.com/embed/broadcast/${id}`;
const REPLAY_TIME_FORMAT = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});
type ArchiveStatus = "loading" | "ready" | "error";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: DEFAULT_TITLE },
      { name: "description", content: DEFAULT_DESCRIPTION },
      { property: "og:title", content: DEFAULT_TITLE },
      { property: "og:description", content: DEFAULT_DESCRIPTION },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:image", content: OG_IMAGE.url },
      { property: "og:image:width", content: String(OG_IMAGE.width) },
      { property: "og:image:height", content: String(OG_IMAGE.height) },
      { property: "og:image:alt", content: OG_IMAGE.alt },
      { name: "twitter:title", content: DEFAULT_TITLE },
      { name: "twitter:description", content: DEFAULT_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE.url },
      { name: "twitter:image:alt", content: OG_IMAGE.alt },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(structuredData),
      },
    ],
  }),
  component: Index,
});

const baseMarquee = [
  "#GVP2027",
  "EN VIVO DESDE EL CONURBANO",
  "SIN PAUTA OFICIAL (TODAVÍA)",
  "EL ALGORITMO NOS ODIA",
];

const [firstHalf, secondHalf] = splitMarqueeItems([...baseMarquee, ...parseFrases(frasesRaw)]);
const firstMarqueeText = buildMarqueeText(firstHalf);
const firstMarqueeDuration = marqueeDurationSeconds(firstMarqueeText.length);
const secondMarqueeText = buildMarqueeText(secondHalf);
const secondMarqueeDuration = marqueeDurationSeconds(secondMarqueeText.length);

export function XPostEmbed({ url = X_URL }: { url?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    let cancelled = false;
    let observer: IntersectionObserver | undefined;

    const load = () => {
      if (cancelled) return;
      const twttr = (
        window as unknown as { twttr?: { widgets?: { load: (el?: HTMLElement | null) => void } } }
      ).twttr;
      twttr?.widgets?.load(ref.current);
    };

    const start = () => {
      const existing = document.querySelector(
        'script[data-twitter-widgets="true"]',
      ) as HTMLScriptElement | null;
      if ((window as unknown as { twttr?: { widgets?: unknown } }).twttr?.widgets) {
        load();
        return;
      }

      if (existing) {
        existing.addEventListener("load", load, { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.charset = "utf-8";
      script.dataset["twitterWidgets"] = "true";
      script.addEventListener("load", load, { once: true });
      document.body.appendChild(script);
    };

    if (typeof IntersectionObserver === "undefined") {
      start();
    } else {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer?.disconnect();
          start();
        }
      });
      observer.observe(container);
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [url]);

  return (
    <div ref={ref} className="flex justify-center">
      <blockquote className="twitter-tweet" data-media-max-width="560">
        <a href={url}>#GVP2027 RADIO en X</a>
      </blockquote>
    </div>
  );
}

export function RadioPlaylists() {
  const [selectedId, setSelectedId] = useState(X_BROADCAST_ID);
  const [replays, setReplays] = useState<RadioBroadcast[]>([]);
  const [archiveStatus, setArchiveStatus] = useState<ArchiveStatus>("loading");
  const playerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const loadArchive = async () => {
      try {
        const response = await fetch("/api/radio", {
          cache: "no-store",
          signal: AbortSignal.timeout(12_000),
        });
        if (!response.ok) {
          throw new Error(`Radio archive request failed: ${response.status}`);
        }
        const archive = parseRadioArchive(await response.json());
        if (cancelled) return;
        setReplays(archive.replays);
        setArchiveStatus("ready");
      } catch {
        if (!cancelled) setArchiveStatus("error");
      }
    };

    void loadArchive();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedReplay = replays.find((replay) => replay.id === selectedId);
  const iframeTitle = selectedReplay
    ? `GVP Radio · ${selectedReplay.title}`
    : "GVP Radio en vivo en X";

  const playBroadcast = (id: string) => {
    setSelectedId(id);
    playerRef.current?.scrollIntoView?.({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="mx-auto mt-6 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2">
      <div
        ref={playerRef}
        className="aspect-video overflow-hidden rounded-3xl border-2 border-foreground bg-card shadow-brutal md:col-span-2"
      >
        <LazyOnVisible className="h-full w-full" rootMargin="0px">
          <iframe
            className="h-full w-full"
            src={xBroadcastEmbedUrl(selectedId)}
            title={iframeTitle}
            loading="lazy"
            allow="autoplay; muted; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </LazyOnVisible>
      </div>
      <div className="rounded-3xl border-2 border-foreground bg-card p-4 text-left shadow-brutal md:col-span-2 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-2xl">Emisiones anteriores</h3>
          {selectedId !== X_BROADCAST_ID && (
            <button
              type="button"
              onClick={() => playBroadcast(X_BROADCAST_ID)}
              className="rounded-full border-2 border-foreground bg-secondary px-4 py-1.5 font-display text-sm text-secondary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95"
            >
              Volver al vivo
            </button>
          )}
        </div>
        {archiveStatus === "loading" && (
          <p className="mt-2 text-sm text-muted-foreground">Cargando emisiones…</p>
        )}
        {archiveStatus === "error" && (
          <p className="mt-2 text-sm text-muted-foreground">
            No pudimos cargar las emisiones anteriores.
          </p>
        )}
        {archiveStatus === "ready" && replays.length === 0 && (
          <p className="mt-2 text-sm text-muted-foreground">Todavía no hay emisiones anteriores.</p>
        )}
        {replays.length > 0 && (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {replays.map((replay) => {
              const active = replay.id === selectedId;
              return (
                <li key={replay.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => playBroadcast(replay.id)}
                    className={`flex h-full w-full flex-col items-start gap-1 rounded-2xl border-2 border-foreground px-4 py-3 text-left font-display text-sm shadow-brutal transition-transform duration-200 hover:scale-[1.02] hover:brightness-110 active:scale-95 ${
                      active ? "bg-primary text-primary-foreground" : "bg-background"
                    }`}
                  >
                    <span>{replay.title}</span>
                    <span
                      className={`text-xs font-normal ${
                        active ? "text-primary-foreground/80" : "text-muted-foreground"
                      }`}
                    >
                      {REPLAY_TIME_FORMAT.format(replay.start)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {X_PLAYLIST_URLS.map((url) => (
        <div
          key={url}
          className="rounded-3xl border-2 border-foreground bg-card p-4 shadow-brutal md:p-6"
        >
          <ClientOnly
            fallback={<p className="font-display text-muted-foreground">Cargando la radio...</p>}
          >
            <XPostEmbed url={url} />
          </ClientOnly>
        </div>
      ))}
    </div>
  );
}

export function ScheduleCards() {
  return (
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 md:grid-cols-3">
      {[
        {
          icon: "☕",
          title: "Buen día gordos #GVP",
          slot: "Todas las mañanas",
          description: "Arrancá el día cargando con los clásicos.",
          badge: "bg-primary text-primary-foreground",
        },
        {
          icon: "🌞",
          title: "Tardes Pioladoras",
          slot: "De 14 a 18",
          description: "Hits, humor y nada de productividad.",
          badge: "bg-accent text-accent-foreground",
        },
        {
          icon: "🌙",
          title: "Modo Espiral",
          slot: "Después de las 00",
          description: "Para los insomnes del archipiélago.",
          badge: "bg-secondary text-secondary-foreground",
        },
      ].map(({ icon, title, slot, description, badge }) => (
        <div
          key={title}
          className="rounded-3xl border-2 border-foreground bg-card p-6 shadow-brutal odd:rotate-1 even:-rotate-1"
        >
          <div
            className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl border-2 border-foreground text-3xl shadow-brutal ${badge}`}
          >
            {icon}
          </div>
          <h3 className="font-display text-2xl">{title}</h3>
          <p className="mt-1 font-display text-sm text-primary">{slot}</p>
          <p className="mt-2 text-muted-foreground">{description}</p>
        </div>
      ))}
    </section>
  );
}

async function handleHeaderListen(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  let started = false;
  try {
    started = await playRadio();
  } catch {
    started = false;
  }
  if (!started) {
    window.history.pushState(null, "", "#radio");
    void scrollToSection("#radio");
  }
}

const YOUTUBE_CHANNELS = [
  {
    title: "Canal de YouTube de Ministerio #GVP",
    playlistId: "UU0rrq0e4CY-y1mmaHIKm1lg",
  },
  {
    title: "Canal de YouTube de Seguidor de la GVP2027",
    playlistId: "UUTdicZZjnYVZ9oNuO-uNvQw",
  },
];

export function YoutubeChannels() {
  return (
    <div className="mx-auto mt-6 grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2">
      {YOUTUBE_CHANNELS.map(({ title, playlistId }) => (
        <div
          key={playlistId}
          className="aspect-video overflow-hidden rounded-3xl border-2 border-foreground bg-card shadow-brutal"
        >
          <LazyOnVisible className="h-full w-full" rootMargin="0px">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube.com/embed/videoseries?list=${playlistId}`}
              title={title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </LazyOnVisible>
        </div>
      ))}
    </div>
  );
}

function Index() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <main className="isolate min-h-screen overflow-x-clip bg-background text-foreground">
      <SectionTransitions />
      <BeachBackdrop />
      <header className={`site-header sticky top-0 z-40 ${scrolled ? "is-scrolled" : ""}`}>
        <div className="site-header-inner mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5">
          <span className="site-logo font-display text-xl sm:text-2xl">🏝️ #GVP2027</span>
          <div className="site-header-actions flex flex-wrap items-center justify-end gap-2">
            <ThemeSelector />
            <PwaInstallButton />
            <a
              href="#radio"
              onClick={handleHeaderListen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-foreground bg-primary p-0 font-display text-sm text-primary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95 sm:h-auto sm:w-auto sm:px-4 sm:py-2"
            >
              <Play className="h-4 w-4 fill-current sm:hidden" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">▶ Escuchar</span>
            </a>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-6 px-5 pt-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_420px_260px]">
        <div>
          <LiveBadge />
          <h1 className="mt-4 font-display text-6xl leading-[0.9] md:text-8xl xl:text-6xl">
            LA RADIO <span className="whitespace-nowrap text-primary">DE LA</span> PIOLACIÓN
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            #GVP2027 🏝️ es la Gran Victoria (o Violadera) Patriótica: meme y movimiento online ultra
            antiperonista fundado por argenzambio de cara a las elecciones argentinas de octubre
            2027. No es partido ni estructura formal. Es la anticipación celebratoria y agresiva de
            una derrota total del kirchnerismo/peronismo ("piolar a los peronegros"). Tono
            patriótico sin filtro, realizado por orden de Caputo. En X es fiesta de victoria
            anticipada.
          </p>
          <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href="#radio"
              className="rounded-full border-2 border-foreground bg-secondary px-6 py-3 text-center font-display text-secondary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95 sm:w-auto"
            >
              ▶ Dale play a la radio ↓
            </a>
            <a
              href={X_BROADCAST_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border-2 border-foreground bg-accent px-6 py-3 text-center font-display text-accent-foreground shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95 sm:w-auto"
            >
              Escuchanos en 𝕏
            </a>
            <a
              href="#canales"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-foreground bg-[#FF0000] px-6 py-3 font-display text-white shadow-brutal transition-transform duration-200 hover:scale-105 hover:brightness-110 active:scale-95 sm:w-auto"
            >
              <Youtube className="h-5 w-5" />
              Miranos en YouTube
            </a>
          </div>
        </div>
        <div className="relative z-10 h-[280px] sm:h-[420px] md:h-[560px]">
          <ClientOnly fallback={<div className="grid h-full place-items-center text-9xl">🏝️</div>}>
            <Suspense fallback={<div className="grid h-full place-items-center text-9xl">🏝️</div>}>
              <PalmScene />
            </Suspense>
          </ClientOnly>
        </div>
        <HeroCaptureStrip className="hidden sm:block md:col-start-2 xl:col-start-3 xl:-ml-15" />
      </section>

      <section id="radio" className="mx-auto max-w-7xl px-5 py-10 text-center">
        <h2 className="font-display text-4xl md:text-6xl">
          Escuchá la <span className="text-secondary">radio</span>
        </h2>
        <p className="mt-3 text-muted-foreground">
          El vivo, las emisiones anteriores y dos playlists directo de X. Dale play y subí el
          volumen.
        </p>
        <RadioPlaylists />
      </section>

      <div className="my-10 flex flex-col gap-6" data-marquees>
        <MarqueeBand text={firstMarqueeText} duration={firstMarqueeDuration} />
        <MarqueeBand
          text={secondMarqueeText}
          duration={secondMarqueeDuration}
          direction="reverse"
        />
      </div>

      <section id="canales" className="mx-auto max-w-7xl px-5 py-10 text-center">
        <h2 className="font-display text-4xl md:text-6xl">
          Mirá los <span className="text-primary">canales</span>
        </h2>
        <p className="mt-3 text-muted-foreground">
          El Ministerio y el Seguidor de la GVP2027. Suscribite o hacete el que no viste nada.
        </p>
        <YoutubeChannels />
      </section>

      <div id="capturas" className="scroll-mt-24">
        <LazyOnVisible className="min-h-[560px] md:min-h-[880px]">
          <Suspense fallback={null}>
            <ScreenshotCarousel />
          </Suspense>
        </LazyOnVisible>
      </div>

      <ScheduleCards />

      <footer className="border-t-2 border-foreground px-5 py-8 text-center text-sm text-muted-foreground">
        <p>🏝️</p>
        <p>RADIO #GVP2027 — todos los hits en un solo lugar</p>
        <p className="mt-2">Hecha por y para gordos #GVP 🏝️</p>
        <p className="mt-2">
          Código abierto en{" "}
          <a
            href="https://github.com/fitoji/gvp2027"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            GitHub
          </a>
        </p>
      </footer>
    </main>
  );
}
