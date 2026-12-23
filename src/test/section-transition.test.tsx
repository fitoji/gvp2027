import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Route } from "../routes/index";

const Index = Route.options.component as React.ComponentType;

const scrollIntoView = vi.fn<() => Promise<void>>(() => Promise.resolve());
let reducedMotion = false;

vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
vi.stubGlobal("matchMedia", (query: string) => ({
  matches: query.includes("prefers-reduced-motion: reduce") && reducedMotion,
  media: query,
  addEventListener() {},
  removeEventListener() {},
}));

describe("smooth section transitions", () => {
  beforeEach(() => {
    scrollIntoView.mockClear();
    reducedMotion = false;
    window.history.replaceState(null, "", "/");
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      writable: true,
      value: scrollIntoView,
    });
  });

  it("smoothly scrolls to the target section and animates its arrival", async () => {
    render(<Index />);

    fireEvent.click(screen.getByRole("link", { name: "Miranos en YouTube" }));

    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" }),
    );
    expect(window.location.hash).toBe("#canales");
    await waitFor(() => {
      expect(document.querySelector("section#canales")?.getAttribute("data-section-arrived")).toBe(
        "true",
      );
    });
  });

  it("uses an instant scroll when reduced motion is preferred", async () => {
    reducedMotion = true;
    render(<Index />);

    fireEvent.click(screen.getByRole("link", { name: "▶ Dale play a la radio ↓" }));

    await waitFor(() =>
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" }),
    );
    expect(window.location.hash).toBe("#radio");
  });

  it("leaves external links untouched", () => {
    render(<Index />);

    fireEvent.click(screen.getByRole("link", { name: "Escuchanos en 𝕏" }));

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
