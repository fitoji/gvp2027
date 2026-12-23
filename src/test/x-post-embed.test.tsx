import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { XPostEmbed } from "../routes/index";

const POST_URL = "https://x.com/ThySerpent73/status/2132088361481384109";
const widgetsScript = 'script[data-twitter-widgets="true"]';

afterEach(() => {
  vi.unstubAllGlobals();
  document.querySelectorAll(widgetsScript).forEach((script) => script.remove());
});

describe("X post embed", () => {
  it("renders the tweet widget for the configured post", () => {
    const { container } = render(<XPostEmbed />);

    const tweet = container.querySelector("blockquote.twitter-tweet");
    expect(tweet).not.toBeNull();
    expect(tweet?.getAttribute("data-media-max-width")).toBe("560");
    expect(tweet?.querySelector("a")?.getAttribute("href")).toBe(POST_URL);
  });

  it("starts one script immediately without IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { unmount } = render(<XPostEmbed />);

    expect(document.querySelectorAll(widgetsScript)).toHaveLength(1);

    unmount();
  });

  it("defers loading the widgets script until the embed nears the viewport", () => {
    let callback: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(observerCallback: IntersectionObserverCallback) {
          callback = observerCallback;
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );

    render(<XPostEmbed />);
    expect(document.querySelector(widgetsScript)).toBeNull();

    act(() => {
      callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });

    expect(document.querySelector(widgetsScript)).not.toBeNull();
  });
});
