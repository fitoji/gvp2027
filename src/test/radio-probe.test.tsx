import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

let canPlayNative = false;
let playGate: Promise<void> | null = null;
let audios: FakeAudio[] = [];

class FakeAudio extends EventTarget {
  src = "";
  volume = 1;
  crossOrigin = "";
  preload = "";
  playCalls = 0;
  constructor() {
    super();
    audios.push(this);
  }
  canPlayType() {
    return canPlayNative ? "probably" : "";
  }
  async play() {
    this.playCalls++;
    if (playGate) await playGate;
    this.dispatchEvent(new Event("playing"));
  }
  pause() {
    this.dispatchEvent(new Event("pause"));
  }
  fire(type: string) {
    this.dispatchEvent(new Event(type));
  }
}
vi.stubGlobal("Audio", FakeAudio);
vi.mock("hls.js", () => ({
  default: class {
    static Events = { ERROR: "error" };
    static isSupported() {
      return true;
    }
    loadSource() {}
    attachMedia() {}
    destroy() {}
    on() {}
  },
}));

async function load() {
  vi.resetModules();
  audios = [];
  canPlayNative = false;
  playGate = null;
  return await import("../lib/radio");
}

describe("radio probes", () => {
  it("P1 SSR renders PlayerBar without getServerSnapshot crash", async () => {
    const { PlayerBar } = await import("../components/PlayerBar");
    expect(renderToString(<PlayerBar />)).toContain("Tocá play para escuchar");
  });

  it("P2 play->loading->playing; pause->idle; volume clamped", async () => {
    canPlayNative = true;
    const radio = await load();
    const { result } = renderHook(() => radio.useRadio());
    await act(async () => {
      await radio.playRadio();
    });
    expect(result.current.status).toBe("playing");
    act(() => {
      radio.pauseRadio();
    });
    expect(result.current.status).toBe("idle");
    act(() => {
      radio.setVolume(5);
    });
    expect(result.current.volume).toBe(1);
    act(() => {
      radio.setVolume(-2);
    });
    expect(result.current.volume).toBe(0);
  });

  it("P3 pause during loading must not start playback later", async () => {
    canPlayNative = true;
    const radio = await load();
    let resolve!: () => void;
    playGate = new Promise<void>((r) => {
      resolve = r;
    });
    const { result } = renderHook(() => radio.useRadio());
    act(() => {
      void radio.playRadio();
    });
    expect(result.current.status).toBe("loading");
    act(() => {
      radio.pauseRadio();
    });
    expect(result.current.status).toBe("idle");
    await act(async () => {
      resolve();
      await Promise.resolve();
    });
    expect(result.current.status).toBe("idle");
  });

  it("P4 native error sets error state with message", async () => {
    canPlayNative = true;
    const radio = await load();
    const { result } = renderHook(() => radio.useRadio());
    await act(async () => {
      await radio.playRadio();
    });
    expect(result.current.status).toBe("playing");
    act(() => {
      audios[0]!.fire("error");
    });
    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("Se cayó la señal. Tocá play de nuevo.");
  });

  it("P5 playRadio resolves true on success and false on failure", async () => {
    canPlayNative = true;
    const radio = await load();
    const { result } = renderHook(() => radio.useRadio());

    await expect(radio.playRadio()).resolves.toBe(true);
    expect(result.current.status).toBe("playing");

    audios[0]!.play = () => Promise.reject(new Error("autoplay blocked"));
    await expect(radio.playRadio()).resolves.toBe(false);
    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("autoplay blocked");
  });
});
