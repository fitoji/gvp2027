import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { XPostEmbed } from "../routes/index";

const POST_URL = "https://x.com/ThySerpent73/status/2132088361481384109";

describe("X post embed", () => {
  it("renders the tweet widget for the configured post", () => {
    const { container } = render(<XPostEmbed />);

    const tweet = container.querySelector("blockquote.twitter-tweet");
    expect(tweet).not.toBeNull();
    expect(tweet?.getAttribute("data-media-max-width")).toBe("560");
    expect(tweet?.querySelector("a")?.getAttribute("href")).toBe(POST_URL);
  });
});
