import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useIsViceTheme } from "../lib/theme";

describe("useIsViceTheme", () => {
  afterEach(() => {
    document.documentElement.className = "";
  });

  it("tracks the vice class on <html> as the theme switches", async () => {
    document.documentElement.className = "dark vice";
    const { result } = renderHook(() => useIsViceTheme());
    expect(result.current).toBe(true);

    act(() => {
      document.documentElement.className = "dark classic";
    });
    await waitFor(() => expect(result.current).toBe(false));

    act(() => {
      document.documentElement.className = "dark vice";
    });
    await waitFor(() => expect(result.current).toBe(true));
  });
});
