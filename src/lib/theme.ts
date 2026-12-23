import { useSyncExternalStore } from "react";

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
