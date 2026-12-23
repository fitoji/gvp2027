import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@vercel/analytics/react", () => ({
  Analytics: () => <div data-testid="vercel-analytics" />,
}));

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    HeadContent: () => null,
    Scripts: () => null,
  };
});

import { Route } from "../routes/__root";

describe("Vercel Analytics", () => {
  it("mounts the Analytics component in the root shell", () => {
    const Shell = Route.options.shellComponent as React.ComponentType<{
      children: React.ReactNode;
    }>;

    render(
      <Shell>
        <p>content</p>
      </Shell>,
    );

    expect(screen.getByTestId("vercel-analytics")).toBeInTheDocument();
  });
});
