import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { XBroadcastEmbed } from "../routes/index";

const BROADCAST_URL = "https://x.com/i/broadcasts/2zkWOaggMZkYkj";
const BROADCAST_ID = "2zkWOaggMZkYkj";

describe("X radio broadcast embed", () => {
  it("renders the official broadcast widget for the configured link", () => {
    const { container } = render(<XBroadcastEmbed />);

    const broadcast = container.querySelector("blockquote.twitter-broadcast");
    expect(broadcast).not.toBeNull();
    expect(broadcast?.getAttribute("data-broadcast-id")).toBe(BROADCAST_ID);
    expect(broadcast?.querySelector("a")?.getAttribute("href")).toBe(BROADCAST_URL);
  });
});
