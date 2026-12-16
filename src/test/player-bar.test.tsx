import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const radio = vi.hoisted(() => ({
  state: { status: "idle", error: null as string | null, volume: 0.8 },
  play: vi.fn(),
  pause: vi.fn(),
  setVolume: vi.fn(),
}));

vi.mock("../lib/radio", () => ({
  useRadio: () => radio.state,
  playRadio: radio.play,
  pauseRadio: radio.pause,
  setVolume: radio.setVolume,
}));

import { PlayerBar } from "../components/PlayerBar";

describe("Player bar", () => {
  beforeEach(() => {
    radio.state = { status: "idle", error: null, volume: 0.8 };
    radio.play.mockClear();
    radio.pause.mockClear();
    radio.setVolume.mockClear();
  });

  it("shows the station tagline", () => {
    render(<PlayerBar />);

    expect(screen.getByText("RADIO GVP2027 — la radio de la piolación")).toBeInTheDocument();
  });

  it("starts the radio from the play button", () => {
    render(<PlayerBar />);

    fireEvent.click(screen.getByRole("button", { name: "Escuchar la radio" }));

    expect(radio.play).toHaveBeenCalledOnce();
  });

  it("pauses when the radio is playing", () => {
    radio.state = { status: "playing", error: null, volume: 0.8 };
    render(<PlayerBar />);

    fireEvent.click(screen.getByRole("button", { name: "Pausar la radio" }));

    expect(radio.pause).toHaveBeenCalledOnce();
  });

  it("shows the stream error instead of the idle hint", () => {
    radio.state = { status: "error", error: "Se cayó la señal.", volume: 0.8 };
    render(<PlayerBar />);

    expect(screen.getByText("Se cayó la señal.")).toBeInTheDocument();
  });
});
