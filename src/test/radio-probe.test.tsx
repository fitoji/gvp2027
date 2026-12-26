import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

let canPlayNative = false;
let playGate: Promise<void> | null = null;
let audios: FakeAudio[] = [];
let failingSrcs = new Set<string>();

class FakeAudio extends EventTarget {
  attempted: string[] = [];
  private currentSrc = "";
  get src() {
    return this.currentSrc;
  }
  set src(value: string) {
    this.currentSrc = value;
    if (value) this.attempted.push(value);
  }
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
  removeAttribute(name: string) {
    if (name === "src") this.currentSrc = "";
  }
  load() {}
  async play() {
    this.playCalls++;
    if (this.src.includes("bad") || failingSrcs.has(this.src)) throw new Error("bad source");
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
  failingSrcs = new Set();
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

  it("P6 tries the URLs in order and plays the first that works", async () => {
    const radio = await load();
    canPlayNative = true;
    const { result } = renderHook(() => radio.useRadio());

    await expect(radio.playRadio(["bad-first", "good-second"])).resolves.toBe(true);

    expect(audios[0]!.attempted).toEqual(["bad-first", "good-second"]);
    expect(result.current.status).toBe("playing");
    expect(result.current.error).toBeNull();
  });

  it("P7 reports the last error when every URL fails", async () => {
    const radio = await load();
    canPlayNative = true;
    const { result } = renderHook(() => radio.useRadio());

    await expect(radio.playRadio(["bad-1", "bad-2"])).resolves.toBe(false);

    expect(audios[0]!.attempted).toEqual(["bad-1", "bad-2"]);
    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("bad source");
  });

  it("P8 parses a comma-separated URL list, falling back to the default", async () => {
    const { parseStreamUrls } = await load();

    expect(parseStreamUrls(" https://a.test , ,https://b.test ")).toEqual([
      "https://a.test",
      "https://b.test",
    ]);
    expect(parseStreamUrls("")).toEqual([
      "https://hwdyqwtbrixymenbhaga.supabase.co/functions/v1/radio-proxy",
    ]);
    expect(parseStreamUrls(undefined)).toEqual(parseStreamUrls(""));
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

  it("P9 tries the PugnaVT card stream first, then the configured fallback chain", async () => {
    const { buildStreamUrls } = await load();

    expect(buildStreamUrls("https://a.test,https://b.test")).toEqual([
      "/api/radio-stream",
      "https://a.test",
      "https://b.test",
    ]);
    expect(buildStreamUrls(undefined)).toEqual([
      "/api/radio-stream",
      "https://hwdyqwtbrixymenbhaga.supabase.co/functions/v1/radio-proxy",
    ]);
  });

  it("P10 default playRadio starts with the PugnaVT card stream", async () => {
    const radio = await load();
    canPlayNative = true;

    await expect(radio.playRadio()).resolves.toBe(true);
    expect(audios[0]!.attempted).toEqual(["/api/radio-stream"]);
  });

  it("P11 falls back to the current stream when the PugnaVT card stream fails", async () => {
    const radio = await load();
    canPlayNative = true;
    failingSrcs.add("/api/radio-stream");

    await expect(radio.playRadio()).resolves.toBe(true);
    expect(audios[0]!.attempted[0]).toBe("/api/radio-stream");
    expect(audios[0]!.attempted.length).toBeGreaterThan(1);
  });
});
