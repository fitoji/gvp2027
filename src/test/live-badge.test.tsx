import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LiveBadge } from "../components/LiveBadge";

describe("Live badge", () => {
  it("uses the destructive color token and renders a blinking live dot", () => {
    render(<LiveBadge />);

    const badge = screen.getByText(/AL AIRE/);
    expect(badge).toHaveClass("bg-destructive", "text-destructive-foreground");
    expect(badge.querySelector(".live-dot")).not.toBeNull();
  });
});
