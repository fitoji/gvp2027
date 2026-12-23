import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, OG_IMAGE } from "../lib/seo";

describe("Radio slogan in metadata", () => {
  it("uses LA RADIO DE LA PIOLACIÓN and never the nobody-asked phrase", () => {
    const manifest = readFileSync(resolve(process.cwd(), "public/manifest.webmanifest"), "utf8");
    const copy = [DEFAULT_TITLE, DEFAULT_DESCRIPTION, OG_IMAGE.alt, manifest].join("\n");

    expect(copy).toContain("LA RADIO DE LA PIOLACIÓN");
    expect(copy).not.toMatch(/nadie pidi/i);
  });
});
