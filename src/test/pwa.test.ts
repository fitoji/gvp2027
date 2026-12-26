import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const publicFile = (file: string) => path.resolve(process.cwd(), "public", file);
const readPublic = (file: string) => readFileSync(publicFile(file), "utf8");

describe("PWA installability", () => {
  it("declares the required install metadata", () => {
    const manifest = JSON.parse(readPublic("manifest.webmanifest"));

    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.theme_color).toBe("#11022b");
    expect(manifest.background_color).toBe("#11022b");
  });

  it("ships 192/512 icons plus a maskable variant, all present on disk", () => {
    const manifest = JSON.parse(readPublic("manifest.webmanifest"));
    const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes);

    expect(sizes).toContain("192x192");
    expect(sizes).toContain("512x512");
    expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === "maskable")).toBe(
      true,
    );

    for (const icon of manifest.icons as { src: string }[]) {
      expect(existsSync(publicFile(icon.src.replace(/^\//, "")))).toBe(true);
    }
  });

  it("uses the island artwork for every favicon format", () => {
    for (const file of ["favicon.svg", "favicon.ico", "favicon-16x16.png", "favicon-32x32.png"]) {
      expect(existsSync(publicFile(file))).toBe(true);
    }

    const svg = readPublic("favicon.svg");
    expect(svg).not.toContain("<text");
    expect(svg).toContain("data:image/png;base64,");
  });

  it("registers a same-origin-only service worker with a fetch handler", () => {
    const sw = readPublic("sw.js");

    expect(sw).toContain('addEventListener("fetch"');
    expect(sw).toContain("url.origin !== self.location.origin");
  });

  it("never caches API routes, range requests or live media in the service worker", () => {
    const sw = readPublic("sw.js");

    expect(sw).toContain('url.pathname.startsWith("/api/")');
    expect(sw).toContain('request.headers.has("range")');
    expect(sw).toContain('request.destination === "audio"');
    expect(sw).toContain('request.destination === "video"');
    expect(sw).toContain('caches.match("/")');
  });

  it("paints the iOS safe areas and captures the install prompt before hydration", () => {
    const root = readFileSync(path.resolve(process.cwd(), "src/routes/__root.tsx"), "utf8");

    expect(root).toContain("viewport-fit=cover");
    expect(root).toContain("beforeinstallprompt");
    expect(root).toContain("#fbf5df");
  });
});
