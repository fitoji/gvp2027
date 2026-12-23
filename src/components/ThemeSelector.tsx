import { useEffect, useState } from "react";

export const THEME_STORAGE_KEY = "gvp2027-theme";

type Theme = "classic" | "vice";

const VICE_CLASS = "vice";
const CLASSIC_CLASS = "classic";

function applyTheme(theme: Theme) {
  const root = document.documentElement.classList;
  root.toggle(VICE_CLASS, theme === "vice");
  root.toggle(CLASSIC_CLASS, theme === "classic");
}

const OPTIONS: Array<{ value: Theme; label: string; hint: string }> = [
  { value: "classic", label: "🏝️ Clásico", hint: "Tema clásico de #GVP2027" },
  { value: "vice", label: "🌆 Vice 80s", hint: "Tema Vice City: neón rosa y cyan" },
];

export function ThemeSelector() {
  // Vice 80s is the default theme for new visitors; only an explicit classic choice opts out.
  const [theme, setTheme] = useState<Theme>("vice");

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    const next: Theme = stored === "classic" ? "classic" : "vice";
    setTheme(next);
    applyTheme(next);
  }, []);

  const select = (next: Theme) => {
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode): the theme still applies for this page view.
    }
  };

  return (
    <div
      role="group"
      aria-label="Tema de la página"
      className="inline-flex items-center rounded-full border-2 border-foreground bg-card p-1 shadow-brutal"
    >
      {OPTIONS.map((option) => {
        const active = theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.hint}
            aria-pressed={active}
            onClick={() => select(option.value)}
            className={`rounded-full px-3 py-1.5 font-display text-xs transition-colors duration-200 sm:text-sm ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
