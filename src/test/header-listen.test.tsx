import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const radio = vi.hoisted(() => ({
  play: vi.fn<() => Promise<boolean>>(),
}));

vi.mock("../lib/radio", () => ({
  playRadio: radio.play,
}));

import { Route } from "../routes/index";

const Index = Route.options.component as React.ComponentType;
const scrollIntoView = vi.fn();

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

describe("header listen button", () => {
  beforeEach(() => {
    radio.play.mockReset();
    scrollIntoView.mockClear();
    window.history.replaceState(null, "", "/");
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      writable: true,
      value: scrollIntoView,
    });
  });

  it("tries the footer radio stream first and stays on the page when it plays", async () => {
    radio.play.mockResolvedValue(true);
    render(<Index />);

    fireEvent.click(screen.getByRole("link", { name: "▶ Escuchar" }));

    await waitFor(() => expect(radio.play).toHaveBeenCalledOnce());
    expect(window.location.hash).toBe("");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("falls back to #radio when playback fails", async () => {
    radio.play.mockResolvedValue(false);
    render(<Index />);

    fireEvent.click(screen.getByRole("link", { name: "▶ Escuchar" }));

    await waitFor(() => expect(window.location.hash).toBe("#radio"));
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("falls back to #radio when playRadio throws", async () => {
    radio.play.mockRejectedValue(new Error("stream unavailable"));
    render(<Index />);

    fireEvent.click(screen.getByRole("link", { name: "▶ Escuchar" }));

    await waitFor(() => expect(window.location.hash).toBe("#radio"));
    expect(scrollIntoView).toHaveBeenCalled();
  });
});
