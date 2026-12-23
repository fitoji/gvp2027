import raw from "@/data/frases.md.txt?raw";
import { describe, expect, it } from "vitest";

import { buildMarqueeText, marqueeDurationSeconds, parseFrases, splitMarqueeItems } from "@/lib/marquee";

describe("marquee", () => {
  it("parses every phrase, dropping the header and list numbering", () => {
    const frases = parseFrases(raw);

    expect(frases).toHaveLength(30);
    expect(frases.some((f) => f.startsWith("# "))).toBe(false);
    expect(frases.some((f) => /^\d+\.\s/.test(f))).toBe(false);
    expect(frases[0]).toBe("La #GVP2027 no se negocia: es el destino de la Argentina libre. 🏝️");
  });

  it("puts every phrase into the marquee track exactly once", () => {
    const items = ["GVP2027", ...parseFrases(raw)];
    const text = buildMarqueeText(items);

    for (const item of items) {
      const occurrences = text.split(`🏝️ ${item} `).length - 1;
      expect(occurrences).toBe(1);
    }
  });

  it("splits the items into two balanced halves with no loss or overlap", () => {
    const items = ["GVP2027", ...parseFrases(raw)];
    const [first, second] = splitMarqueeItems(items);

    expect([...first, ...second]).toEqual(items);
    expect(Math.abs(first.length - second.length)).toBeLessThanOrEqual(1);
  });

  it("scales the animation duration with the track length", () => {
    expect(marqueeDurationSeconds(2000)).toBeGreaterThan(marqueeDurationSeconds(500));
    expect(marqueeDurationSeconds(1)).toBeGreaterThan(0);
  });
});
