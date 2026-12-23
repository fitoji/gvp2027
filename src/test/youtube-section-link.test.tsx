import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Route } from "../routes/index";

const Index = Route.options.component as React.ComponentType;

vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

describe("YouTube hero button", () => {
  it("scrolls to the channels section instead of opening an external channel", () => {
    const { container } = render(<Index />);

    const button = screen.getByRole("link", { name: "Miranos en YouTube" });
    expect(button.getAttribute("href")).toBe("#canales");
    expect(button.getAttribute("target")).toBeNull();

    const section = container.querySelector("section#canales");
    expect(section).not.toBeNull();
    expect(section?.querySelectorAll("iframe")).toHaveLength(2);
  });
});
