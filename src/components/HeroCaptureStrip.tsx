import { CAPTURES } from "@/lib/captures";
import { cn } from "@/lib/utils";

// Vertical strip of X captures that rolls upward on its own; no state, timers or controls.
export function HeroCaptureStrip({ className }: { className?: string }) {
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Capturas de X"
      className={cn(
        "group relative mx-auto w-[320px] rounded-3xl border-2 border-foreground bg-card p-3 shadow-brutal",
        className,
      )}
    >
      <div className="h-[420px] overflow-hidden rounded-2xl border-2 border-foreground bg-black motion-reduce:overflow-y-auto">
        <div className="flex flex-col gap-3 pb-3 motion-safe:animate-capture-roll group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]">
          {CAPTURES.map((capture) => (
            <div key={capture.src} className="h-[420px] shrink-0 p-2.5">
              <img className="h-full w-full object-contain" src={capture.src} alt={capture.alt} />
            </div>
          ))}
          {CAPTURES.map((capture) => (
            <div
              key={`dup-${capture.src}`}
              className="h-[420px] shrink-0 p-2.5 motion-reduce:hidden"
              aria-hidden="true"
            >
              <img className="h-full w-full object-contain" src={capture.src} alt="" />
            </div>
          ))}
        </div>
      </div>
      <a
        href="#capturas"
        aria-label="Ver todas las capturas de X"
        className="absolute inset-0 rounded-3xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring"
      />
      <p aria-hidden="true" className="mt-2 text-center text-xs text-muted-foreground">
        Ver todas las capturas ↓
      </p>
    </div>
  );
}
