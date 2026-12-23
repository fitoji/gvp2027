import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ScreenshotCarousel } from "../components/ScreenshotCarousel";

beforeAll(() => {
  const observer = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  vi.stubGlobal("IntersectionObserver", observer);
  vi.stubGlobal("ResizeObserver", observer);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Screenshot carousel", () => {
  it("exposes the seven captures as labeled slides with accessible controls", () => {
    render(<ScreenshotCarousel />);

    expect(screen.getByRole("region", { name: "Capturas de X" })).toBeInTheDocument();
    expect(screen.getAllByRole("group", { name: /de 7$/ })).toHaveLength(7);
    expect(screen.getAllByRole("img")).toHaveLength(7);
    expect(screen.getByRole("button", { name: "Captura anterior" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Captura siguiente" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Ir a la captura/ })).toHaveLength(7);
  });

  it("includes the Mercado Libre capture", () => {
    render(<ScreenshotCarousel />);

    const capture = screen.getByAltText(/Mercado Libre/i);
    expect(capture).toHaveAttribute("src", "/screen_x/mercadolibre01.webp");
  });

  it("invites visitors to post more captures on X with the hashtag", () => {
    render(<ScreenshotCarousel />);

    const link = screen.getByRole("link", { name: /Agregalas en 𝕏 con #gvp2027\.dev\.ar/i });
    expect(link).toHaveAttribute("href", "https://x.com/intent/post?text=%23gvp2027.dev.ar");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("starts on capture one and advances with the next control", async () => {
    render(<ScreenshotCarousel />);

    expect(screen.getByText("01 / 07")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Captura siguiente" }));

    expect(await screen.findByText("02 / 07")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Captura 2 de 7");
  });

  it("advances automatically to the next capture", async () => {
    vi.useFakeTimers();
    render(<ScreenshotCarousel />);

    expect(screen.getByText("01 / 07")).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    vi.useRealTimers();

    expect(await screen.findByText("02 / 07")).toBeInTheDocument();
  });

  it("pauses automatic advance while the pointer is over the carousel", async () => {
    vi.useFakeTimers();
    render(<ScreenshotCarousel />);

    const region = screen.getByRole("region", { name: "Capturas de X" });
    fireEvent.pointerOver(region);
    await act(async () => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText("01 / 07")).toBeInTheDocument();

    fireEvent.pointerOut(region);
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    vi.useRealTimers();

    expect(await screen.findByText("02 / 07")).toBeInTheDocument();
  });

  it("lazy loads every capture image", () => {
    render(<ScreenshotCarousel />);

    for (const image of screen.getAllByRole("img")) {
      expect(image).toHaveAttribute("loading", "lazy");
    }
  });

  it("pauses automatic advance while the carousel is off screen", async () => {
    const originalObserver = globalThis.IntersectionObserver;
    let callback: IntersectionObserverCallback = () => {};
    globalThis.IntersectionObserver = class {
      private readonly observerCallback: IntersectionObserverCallback;
      constructor(observerCallback: IntersectionObserverCallback) {
        this.observerCallback = observerCallback;
      }
      observe(target: Element) {
        if (target.tagName === "SECTION") {
          callback = this.observerCallback;
        }
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;

    try {
      vi.useFakeTimers();
      render(<ScreenshotCarousel />);

      await act(async () => {
        callback(
          [{ isIntersecting: false } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      });
      expect(screen.getByText("01 / 07")).toBeInTheDocument();
      await act(async () => {
        vi.advanceTimersByTime(10000);
      });
      expect(screen.getByText("01 / 07")).toBeInTheDocument();

      await act(async () => {
        callback(
          [{ isIntersecting: true } as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
      });
      await act(async () => {
        vi.advanceTimersByTime(5000);
      });
      vi.useRealTimers();

      expect(await screen.findByText("02 / 07")).toBeInTheDocument();
    } finally {
      globalThis.IntersectionObserver = originalObserver;
    }
  });

  it("does not advance automatically when reduced motion is preferred", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });
    vi.useFakeTimers();
    render(<ScreenshotCarousel />);

    await act(async () => {
      vi.advanceTimersByTime(10000);
    });

    expect(screen.getByText("01 / 07")).toBeInTheDocument();
  });
});
