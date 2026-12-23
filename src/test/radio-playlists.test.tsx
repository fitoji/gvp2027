import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RadioPlaylists } from "../routes/index";

const PLAYLIST_URLS = [
  "https://x.com/ThySerpent73/status/2132088361481384109",
  "https://x.com/PugnaVT/status/2133785490927022417",
];

describe("radio playlists", () => {
  it("renders both X playlists side by side on desktop and stacked on mobile", () => {
    const { container } = render(<RadioPlaylists />);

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
});
