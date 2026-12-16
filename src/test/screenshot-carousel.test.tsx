import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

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

describe("Screenshot carousel", () => {
  it("exposes the six captures as labeled slides with accessible controls", () => {
    render(<ScreenshotCarousel />);

    expect(screen.getByRole("region", { name: "Capturas de X" })).toBeInTheDocument();
    expect(screen.getAllByRole("group", { name: /de 6$/ })).toHaveLength(6);
    expect(screen.getAllByRole("img")).toHaveLength(6);
    expect(screen.getByRole("button", { name: "Captura anterior" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Captura siguiente" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Ir a la captura/ })).toHaveLength(6);
  });

  it("starts on capture one and advances with the next control", async () => {
    render(<ScreenshotCarousel />);

    expect(screen.getByText("01 / 06")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Captura siguiente" }));

    expect(await screen.findByText("02 / 06")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Captura 2 de 6");
  });
});
