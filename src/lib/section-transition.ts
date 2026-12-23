export const SECTION_ARRIVAL_ATTR = "data-section-arrived";

let currentScrollId = 0;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function scrollIntoViewAsync(element: Element, smooth: boolean): Promise<void> {
  const result = element.scrollIntoView({
    behavior: smooth ? "smooth" : "auto",
    block: "start",
  });

  // Browsers without scroll-method promises resolve on `scrollend` or scroll idle.
  if (result instanceof Promise) return result;

  return new Promise((resolve) => {
    let idleTimer: ReturnType<typeof setTimeout>;
    const finish = () => {
      clearTimeout(idleTimer);
      window.removeEventListener("scrollend", finish);
      window.removeEventListener("scroll", onScroll);
      resolve();
    };
    const onScroll = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(finish, 100);
    };

    window.addEventListener("scrollend", finish, { once: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    idleTimer = setTimeout(finish, 100);
  });
}

export async function scrollToSection(hash: string): Promise<void> {
  const id = hash.replace(/^#/, "");
  const target = id ? document.getElementById(id) : null;
  if (!target) return;

  const scrollId = ++currentScrollId;
  document
    .querySelectorAll(`[${SECTION_ARRIVAL_ATTR}]`)
    .forEach((element) => element.removeAttribute(SECTION_ARRIVAL_ATTR));

  await scrollIntoViewAsync(target, !prefersReducedMotion());
  if (scrollId !== currentScrollId) return;

  target.setAttribute(SECTION_ARRIVAL_ATTR, "true");
  const heading = target.querySelector<HTMLElement>("h1, h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}
