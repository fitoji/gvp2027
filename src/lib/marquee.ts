// Marquee helpers: the ticker must show every phrase, at a readable constant speed.

const ITEM_PREFIX = "🏝️ ";
const CHARS_PER_SECOND = 10;

/** Split the phrases file: one phrase per line, `#` lines are comments, `1. ` numbering is stripped. */
export function parseFrases(raw: string): string[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.replace(/^\d+\.\s*/, ""));
}

/** One pass of the ticker: every item once, separated by the palm prefix. */
export function buildMarqueeText(items: string[]): string {
  return items.map((item) => `${ITEM_PREFIX}${item} `).join("");
}

/**
 * Duration in seconds for one loop of the track. Derived from the text length so the
 * phrases always travel at the same readable speed, no matter how many there are.
 */
export function marqueeDurationSeconds(textLength: number): number {
  return Math.max(20, Math.round(textLength / CHARS_PER_SECOND));
}

/** Split the phrases into two contiguous, balanced tracks so each one shows a different half. */
export function splitMarqueeItems<T>(items: T[]): [T[], T[]] {
  const middle = Math.ceil(items.length / 2);
  return [items.slice(0, middle), items.slice(middle)];
}
