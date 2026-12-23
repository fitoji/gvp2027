import { fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Route } from "../routes/index";

const Index = Route.options.component as React.ComponentType;

vi.stubGlobal("IntersectionObserver", class {
  observe() {}
  unobserve() {}
  disconnect() {}
});
vi.stubGlobal("ResizeObserver", class {
  observe() {}
  unobserve() {}
  disconnect() {}
});
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
}));

let scrollY = 0;
Object.defineProperty(window, "scrollY", {
  configurable: true,
  get: () => scrollY,
});

describe("Sticky header scroll state", () => {
  afterEach(() => {
    scrollY = 0;
  });

  it("fades in the header backdrop only after scrolling", () => {
    scrollY = 0;
    render(<Index />);
    const header = document.querySelector("header")!;

    expect(header.classList.contains("is-scrolled")).toBe(false);

    scrollY = 200;
    fireEvent.scroll(window);
    expect(header.classList.contains("is-scrolled")).toBe(true);

    scrollY = 0;
    fireEvent.scroll(window);
    expect(header.classList.contains("is-scrolled")).toBe(false);
  });
});
