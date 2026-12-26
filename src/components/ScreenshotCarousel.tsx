import { useEffect, useRef, useState, type FocusEvent } from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import { CAPTURES } from "@/lib/captures";
import { cn } from "@/lib/utils";

const AUTOPLAY_DELAY_MS = 5000;
const X_CAPTURE_URL = "https://x.com/intent/post?text=%23gvp2027%20%23web%20%23gvp2027webcapturas";

const pad = (value: number) => String(value).padStart(2, "0");

export function ScreenshotCarousel() {
  const sectionRef = useRef<HTMLElement>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (!api) {
      return;
    }

    const sync = () => setSelected(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    api.on("reInit", sync);

    return () => {
      api.off("select", sync);
      api.off("reInit", sync);
    };
  }, [api]);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry) setInView(entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!api || paused || !inView) {
      return;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    // Restarts on every slide change so manual navigation gets a full interval.
    const timer = window.setInterval(() => api.scrollNext(), AUTOPLAY_DELAY_MS);
    return () => window.clearInterval(timer);
  }, [api, paused, inView, selected]);

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setPaused(false);
    }
  };

  const total = CAPTURES.length;

  return (
    <section ref={sectionRef} className="mx-auto max-w-7xl px-5 py-10 text-center">
      <h2 className="font-display text-4xl md:text-6xl">
        Lo que pasó en <span className="text-primary">𝕏</span>
      </h2>
      <p className="mt-3 text-muted-foreground">
        Capturas del feed. Deslizá o usá las flechas, como en la vida real.
      </p>
      <p className="mt-2 text-muted-foreground">
        ¿Tenés otras capturas?{" "}
        <a
          href={X_CAPTURE_URL}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-foreground underline underline-offset-4 hover:text-primary"
        >
          Agregalas en 𝕏 con #gvp2027 #web por #gvp2027webcapturas
        </a>
      </p>

      <div className="mx-auto mt-6 max-w-4xl rounded-3xl border-2 border-foreground bg-card p-4 shadow-brutal md:p-6">
        <Carousel
          aria-label="Capturas de X"
          opts={{ loop: true }}
          setApi={setApi}
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={handleBlur}
        >
          <div className="relative overflow-hidden rounded-2xl border-2 border-foreground bg-black">
            <CarouselContent className="-ml-0">
              {CAPTURES.map((capture, index) => (
                <CarouselItem
                  key={capture.src}
                  className="pl-0"
                  aria-label={`${index + 1} de ${total}`}
                >
                  <div className="flex h-[340px] items-center justify-center p-3 sm:h-[460px] md:h-[600px]">
                    <img
                      src={capture.src}
                      alt={capture.alt}
                      loading="lazy"
                      className="max-h-full w-auto max-w-full rounded-sm object-contain"
                      decoding="async"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            <CarouselPrevious
              aria-label="Captura anterior"
              className="left-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full border-2 border-foreground bg-primary text-primary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            />
            <CarouselNext
              aria-label="Captura siguiente"
              className="right-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full border-2 border-foreground bg-primary text-primary-foreground shadow-brutal transition-transform duration-200 hover:scale-105 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            />
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            Captura {selected + 1} de {total}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <span className="rounded-full border-2 border-foreground bg-secondary px-3 py-1 font-display text-xs text-secondary-foreground">
              {pad(selected + 1)} / {pad(total)}
            </span>

            <nav aria-label="Elegir captura" className="flex items-center gap-0.5">
              {CAPTURES.map((capture, index) => (
                <button
                  key={capture.src}
                  type="button"
                  aria-label={`Ir a la captura ${index + 1}`}
                  aria-current={selected === index ? "true" : undefined}
                  onClick={() => api?.scrollTo(index)}
                  className="grid h-6 w-6 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2"
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full border border-foreground transition-all duration-200",
                      selected === index ? "w-5 bg-primary" : "w-2 bg-muted",
                    )}
                  />
                </button>
              ))}
            </nav>
          </div>
        </Carousel>
      </div>
    </section>
  );
}
