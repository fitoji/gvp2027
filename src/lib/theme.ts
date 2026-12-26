import { useSyncExternalStore } from "react";

export const VICE_THEME_COLOR = "#11022b";
export const CLASSIC_THEME_COLOR = "#fbf5df";

/** Keeps the browser/PWA chrome color aligned with the active theme. */
export function syncThemeColor(theme: "classic" | "vice") {
  if (typeof document === "undefined") return;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", theme === "classic" ? CLASSIC_THEME_COLOR : VICE_THEME_COLOR);
}

function subscribe(callback: () => void) {
  if (typeof document === "undefined") return () => {};
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

function getSnapshot() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("vice");
}

/** Reactive read of the active theme class: true while the Vice 80s theme is applied. */
export function useIsViceTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
