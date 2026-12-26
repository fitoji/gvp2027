import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallPromptWindow = Window & { __gvpInstallPrompt?: BeforeInstallPromptEvent | null };

const readCapturedPrompt = (): BeforeInstallPromptEvent | null => {
  if (typeof window === "undefined") return null;
  return (window as InstallPromptWindow).__gvpInstallPrompt ?? null;
};

const clearCapturedPrompt = () => {
  if (typeof window === "undefined") return;
  (window as InstallPromptWindow).__gvpInstallPrompt = null;
};

export function PwaInstallButton() {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [hidden, setHidden] = useState(true);
  const [isIos, setIsIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    setHidden(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(window.navigator.userAgent));

    // The inline script in __root.tsx may have captured beforeinstallprompt before hydration.
    const captured = readCapturedPrompt();
    if (captured) setInstallEvent(captured);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      (window as InstallPromptWindow).__gvpInstallPrompt = promptEvent;
      setInstallEvent(promptEvent);
    };
    const onPromptReady = () => {
      const current = readCapturedPrompt();
      if (current) setInstallEvent(current);
    };
    const onInstalled = () => {
      clearCapturedPrompt();
      setInstallEvent(null);
      setHidden(true);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("gvp-install-prompt", onPromptReady);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("gvp-install-prompt", onPromptReady);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!showHelp) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowHelp(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowHelp(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [showHelp]);

  if (hidden) return null;

  const install = async () => {
    const promptEvent = installEvent ?? readCapturedPrompt();
    if (!promptEvent) {
      setShowHelp(true);
      return;
    }
    await promptEvent.prompt();
    await promptEvent.userChoice;
    clearCapturedPrompt();
    setInstallEvent(null);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={install}
        aria-label="Instalar #GVP2027 en el celular"
        className="inline-flex items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-3 py-2 font-display text-sm text-foreground shadow-brutal transition-transform duration-200 hover:scale-105 active:scale-95"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Instalar</span>
      </button>

      {showHelp && (
        <div
          role="dialog"
          aria-label="Instalar #GVP2027"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border-2 border-foreground bg-card p-4 text-left text-sm shadow-brutal"
        >
          <p className="font-display text-base">Instalar #GVP2027</p>
          <p className="mt-2 text-muted-foreground">
            {isIos
              ? "Tocá Compartir y después “Agregar a pantalla de inicio”."
              : "Abrí el menú del navegador y elegí “Agregar a pantalla de inicio” o “Instalar app”."}
          </p>
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="mt-3 rounded-full border-2 border-foreground bg-primary px-3 py-1 font-display text-xs text-primary-foreground"
          >
            Entendido
          </button>
        </div>
      )}
    </div>
  );
}
