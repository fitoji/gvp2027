import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { THEME_STORAGE_KEY, ThemeSelector } from "../components/ThemeSelector";

describe("ThemeSelector", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "dark vice";
  });

  it("defaults to vice and switches to classic and back", () => {
    render(<ThemeSelector />);
    const classic = screen.getByRole("button", { name: /clásico/i });
    const vice = screen.getByRole("button", { name: /vice/i });

    expect(vice.getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.classList.contains("vice")).toBe(true);

    fireEvent.click(classic);
    expect(document.documentElement.classList.contains("vice")).toBe(false);
    expect(document.documentElement.classList.contains("classic")).toBe(true);
    expect(classic.getAttribute("aria-pressed")).toBe("true");
    expect(vice.getAttribute("aria-pressed")).toBe("false");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("classic");

    fireEvent.click(vice);
    expect(document.documentElement.classList.contains("vice")).toBe(true);
    expect(document.documentElement.classList.contains("classic")).toBe(false);
    expect(vice.getAttribute("aria-pressed")).toBe("true");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("vice");
  });

  it("restores a stored classic theme on mount", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "classic");

    render(<ThemeSelector />);

    expect(document.documentElement.classList.contains("vice")).toBe(false);
    expect(document.documentElement.classList.contains("classic")).toBe(true);
    expect(screen.getByRole("button", { name: /clásico/i }).getAttribute("aria-pressed")).toBe("true");
  });
});
