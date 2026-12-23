import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { YoutubeChannels } from "../routes/index";

const CHANNEL_PLAYLISTS = ["UU0rrq0e4CY-y1mmaHIKm1lg", "UUTdicZZjnYVZ9oNuO-uNvQw"];

describe("YouTube channels", () => {
  it("renders both channel embeds side by side on desktop and stacked on mobile", () => {
    const { container } = render(<YoutubeChannels />);

    const grid = container.firstElementChild;
    expect(grid?.className).toContain("grid-cols-1");
    expect(grid?.className).toContain("md:grid-cols-2");

    const iframes = container.querySelectorAll("iframe");
    expect(iframes).toHaveLength(2);
    iframes.forEach((iframe, index) => {
      expect(iframe.getAttribute("src")).toBe(
        `https://www.youtube.com/embed/videoseries?list=${CHANNEL_PLAYLISTS[index]}`,
      );
      expect(iframe.getAttribute("title")).toBeTruthy();
      expect(iframe.getAttribute("allowfullscreen")).not.toBeNull();
      expect(iframe.getAttribute("loading")).toBe("lazy");
    });
  });
});
