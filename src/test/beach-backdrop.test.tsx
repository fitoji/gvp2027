import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BeachBackdrop } from "../components/BeachBackdrop";

describe("Beach backdrop", () => {
  it("renders a decorative, non-interactive beach scene with sea and palms", () => {
    const { container } = render(<BeachBackdrop />);
    const backdrop = container.querySelector("[data-beach-backdrop]");

    expect(backdrop).not.toBeNull();
    expect(backdrop).toHaveAttribute("aria-hidden", "true");
    expect(backdrop?.querySelector(".beach-sky")).not.toBeNull();
    expect(backdrop?.querySelector(".beach-sea")).not.toBeNull();
    expect(backdrop?.querySelectorAll(".beach-palm")).toHaveLength(2);
  });
});
