import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ThemeSelector } from "../components/ThemeSelector";
import { Route } from "../routes/index";

const Index = Route.options.component as React.ComponentType;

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
  matches: false,
  media: query,
  addEventListener() {},
  removeEventListener() {},
}));

// Below 640px (Tailwind `sm`) the header actions show icons only: the theme labels and the listen
// text stay in the DOM and in the accessibility tree (`sr-only`), the logo keeps its #GVP2027 text,
// and the hero capture strip is not shown at all.
describe("Header on small screens", () => {
  it("keeps the #GVP2027 text visible in the logo", () => {
    render(<Index />);

    const logo = document.querySelector(".site-logo") as HTMLElement;
    expect(logo).toHaveTextContent("🏝️ #GVP2027");
    expect(logo.querySelector(".sr-only")).toBeNull();
  });

  it("shows only the play icon in the listen link and keeps its accessible name", () => {
    render(<Index />);

    const link = screen.getByRole("link", { name: "▶ Escuchar" });
    expect(link.querySelector("svg")).toHaveClass("sm:hidden");
    expect(within(link).getByText("▶ Escuchar")).toHaveClass("sr-only", "sm:not-sr-only");
  });

  it("shows only the emoji of each theme option", () => {
    render(<ThemeSelector />);

    for (const name of [/clásico/i, /vice/i]) {
      const button = screen.getByRole("button", { name });
      expect(within(button).getByText(/clásico|vice/i)).toHaveClass("sr-only", "sm:not-sr-only");
    }
  });

  it("hides the hero capture strip", () => {
    render(<Index />);

    expect(screen.getByRole("region", { name: "Capturas de X" })).toHaveClass("hidden", "sm:block");
  });
});
