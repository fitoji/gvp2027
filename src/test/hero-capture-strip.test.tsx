import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeroCaptureStrip } from "../components/HeroCaptureStrip";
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

const CAPTURE_ALTS = [
  "Grok responde que un peronegro no hierve, se piola, a 2027 grados de bronca patriótica.",
  "Post en vivo del Ministerio GVP: si llorás por la pioladera es porque estás piolado.",
  "Pregunta a Grok sobre el significado de #GVP2027 y su respuesta sobre el meme ultra antiperonista.",
  "Otro usuario pide a Grok que explique #GVP2027 y aparece la respuesta sobre el peronegro que se piola.",
  "Meme de dos payasos verdes con la leyenda preparate para ser piolado y la respuesta de Grok.",
  "Grok describe el GVP2027 como la Gran Violadora Patriótica y menciona a Santiago Bausili y el BCRA.",
  "Captura de Mercado Libre: una olla de acero de 130 litros para cerveza artesanal y la consulta de si sirve para hervir un peronegro en polenta.",
];

describe("Hero capture strip", () => {
  it("exposes a named region with a link to the full captures section", () => {
    render(<HeroCaptureStrip />);

    expect(screen.getByRole("region", { name: "Capturas de X" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Ver todas las capturas de X" });
    expect(link).toHaveAttribute("href", "#capturas");
  });

  it("shows the seven captures with their alt texts", () => {
    render(<HeroCaptureStrip />);

    const images = screen.getAllByRole("img");
    expect(images).toHaveLength(7);
    expect(images.map((image) => image.getAttribute("alt"))).toEqual(CAPTURE_ALTS);
  });

  it("duplicates the seven captures for the loop, hidden from the accessibility tree", () => {
    const { container } = render(<HeroCaptureStrip />);

    const allImages = Array.from(container.querySelectorAll("img"));
    expect(allImages).toHaveLength(14);
    const duplicates = allImages.slice(7);
    for (const duplicate of duplicates) {
      expect(duplicate).toHaveAttribute("alt", "");
      expect(duplicate.parentElement).toHaveAttribute("aria-hidden", "true");
      expect(duplicate.parentElement).toHaveClass("motion-reduce:hidden");
    }
    expect(allImages.slice(0, 7).map((image) => image.getAttribute("src"))).toEqual(
      duplicates.map((image) => image.getAttribute("src")),
    );
  });

  it("pauses the roll on hover and focus via the track utilities", () => {
    render(<HeroCaptureStrip />);

    const firstImage = screen.getAllByRole("img")[0]!;
    const item = firstImage.parentElement!;
    const track = item.parentElement!;
    expect(track).toHaveClass("motion-safe:animate-capture-roll");
    expect(track).toHaveClass("group-hover:[animation-play-state:paused]");
    expect(track).toHaveClass("group-focus-within:[animation-play-state:paused]");
  });

  it("renders inside the hero and provides the #capturas target", () => {
    render(<Index />);

    const hero = screen.getByRole("heading", { level: 1 }).closest("section");
    expect(hero).not.toBeNull();
    expect(
      within(hero as HTMLElement).getByRole("region", { name: "Capturas de X" }),
    ).toBeInTheDocument();
    expect(document.getElementById("capturas")).not.toBeNull();
  });
});
