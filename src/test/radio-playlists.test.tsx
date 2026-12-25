import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RadioPlaylists } from "../routes/index";

const PLAYLIST_URLS = [
  "https://x.com/ThySerpent73/status/2132088361481384109",
  "https://x.com/PugnaVT/status/2133785490927022417",
];

const EMPTY_ARCHIVE = { live: null, replays: [] };

function jsonResponse(payload: unknown) {
  return { ok: true, status: 200, json: async () => payload } as Response;
}

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => jsonResponse(EMPTY_ARCHIVE)),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("radio playlists", () => {
  it("embeds the X live broadcast iframe before the playlists", async () => {
    const { container } = render(<RadioPlaylists />);
    await screen.findByText("Todavía no hay emisiones anteriores.");

    const grid = container.firstElementChild;
    const iframe = grid?.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute("src")).toBe("https://studio.x.com/embed/broadcast/2nQbgroOEpLPOp");
    expect(iframe?.getAttribute("title")).toBeTruthy();
    expect(iframe?.getAttribute("allow")).toContain("autoplay");
    expect(iframe?.getAttribute("allowfullscreen")).not.toBeNull();
    expect(grid?.firstElementChild?.contains(iframe!)).toBe(true);
  });

  it("renders both X playlists side by side on desktop and stacked on mobile", async () => {
    const { container } = render(<RadioPlaylists />);
    await screen.findByText("Todavía no hay emisiones anteriores.");

    const grid = container.firstElementChild;
    expect(grid?.className).toContain("grid-cols-1");
    expect(grid?.className).toContain("md:grid-cols-2");

    const tweets = container.querySelectorAll("blockquote.twitter-tweet");
    expect(tweets).toHaveLength(2);
    tweets.forEach((tweet, index) => {
      expect(tweet.getAttribute("data-media-max-width")).toBe("560");
      expect(tweet.querySelector("a")?.getAttribute("href")).toBe(PLAYLIST_URLS[index]);
    });
  });

  it("lists previous broadcasts and plays the selected replay in the iframe", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse({
          live: { id: "liveX", title: "En vivo", start: 1 },
          replays: [
            {
              id: "replayONE",
              title: "#GVP2027 RADIO | Repetición uno",
              start: 1798129915464,
            },
            {
              id: "replayTWO",
              title: "#GVP2027 RADIO | Repetición dos",
              start: 1798048158866,
            },
          ],
        }),
      ),
    );

    const { container } = render(<RadioPlaylists />);
    const replayButton = await screen.findByRole("button", { name: /Repetición uno/ });
    const iframe = container.querySelector("iframe");

    expect(iframe?.getAttribute("src")).toBe("https://studio.x.com/embed/broadcast/2nQbgroOEpLPOp");
    expect(replayButton.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(replayButton);
    expect(iframe?.getAttribute("src")).toBe("https://studio.x.com/embed/broadcast/replayONE");
    expect(iframe?.getAttribute("title")).toContain("Repetición uno");
    expect(replayButton.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Volver al vivo" }));
    expect(iframe?.getAttribute("src")).toBe("https://studio.x.com/embed/broadcast/2nQbgroOEpLPOp");
    expect(screen.queryByRole("button", { name: "Volver al vivo" })).toBeNull();
  });

  it("reports when the archive cannot be loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: false, status: 502, json: async () => ({}) }) as Response),
    );

    render(<RadioPlaylists />);

    expect(
      await screen.findByText("No pudimos cargar las emisiones anteriores."),
    ).toBeInTheDocument();
  });
});
