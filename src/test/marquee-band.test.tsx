import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MarqueeBand } from "../components/MarqueeBand";

describe("Marquee band", () => {
  it("renders a forward track with one accessible copy and a hidden duplicate", () => {
    const { container } = render(<MarqueeBand text="🏝️ GVP2027 " duration={30} />);
    const track = container.querySelector("[data-marquee]");

    expect(track).toHaveClass("animate-marquee");
    expect(track?.children).toHaveLength(2);
    expect(track?.children[1]).toHaveAttribute("aria-hidden", "true");
    expect(track).toHaveStyle({ animationDuration: "30s" });
  });

  it("renders a reverse track when direction is reverse", () => {
    const { container } = render(<MarqueeBand text="🏝️ GVP2027 " duration={30} direction="reverse" />);

    expect(container.querySelector("[data-marquee]")).toHaveClass("animate-marquee-reverse");
  });
});
