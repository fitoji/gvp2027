import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { THEME_STORAGE_KEY, ThemeSelector } from "../components/ThemeSelector";

describe("ThemeSelector", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "dark";
  });

  it("starts on the classic theme and switches to vice and back", () => {
    render(<ThemeSelector />);
    const classic = screen.getByRole("button", { name: /clásico/i });
    const vice = screen.getByRole("button", { name: /vice/i });

    expect(classic.getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.classList.contains("vice")).toBe(false);

    fireEvent.click(vice);
    expect(document.documentElement.classList.contains("vice")).toBe(true);
    expect(vice.getAttribute("aria-pressed")).toBe("true");
    expect(classic.getAttribute("aria-pressed")).toBe("false");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("vice");

    fireEvent.click(classic);
    expect(document.documentElement.classList.contains("vice")).toBe(false);
    expect(classic.getAttribute("aria-pressed")).toBe("true");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("classic");
  });

  it("restores a stored vice theme on mount", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "vice");

    render(<ThemeSelector />);

    expect(document.documentElement.classList.contains("vice")).toBe(true);
    expect(screen.getByRole("button", { name: /vice/i }).getAttribute("aria-pressed")).toBe("true");
  });
});
