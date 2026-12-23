import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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

describe("Hero X link", () => {
  it("points the Escuchanos en X button to the live broadcast", () => {
    render(<Index />);

    expect(screen.getByRole("link", { name: "Escuchanos en 𝕏" }).getAttribute("href")).toBe(
      "https://x.com/i/broadcasts/2nQbgroOEpLPOp",
    );
  });

  it("keeps the embedded post pointing to the tweet", () => {
    render(<Index />);

    const embed = document.querySelector("blockquote.twitter-tweet a");
    expect(embed?.getAttribute("href")).toBe("https://x.com/ThySerpent73/status/2132088361481384109");
  });
});
