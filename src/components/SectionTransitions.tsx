import { useEffect } from "react";
import { scrollToSection } from "../lib/section-transition";

export function SectionTransitions() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const element = event.target;
      const anchor = element instanceof Element ? element.closest('a[href^="#"]') : null;
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#" || !document.getElementById(hash.slice(1))) return;

      event.preventDefault();
      window.history.pushState(null, "", hash);
      void scrollToSection(hash);
    };

    const onPopState = () => {
      if (window.location.hash) void scrollToSection(window.location.hash);
    };

    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  return null;
}
