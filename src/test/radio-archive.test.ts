import { describe, expect, it, vi } from "vitest";

import { fetchRadioArchive, parseRadioArchive, RADIO_ARCHIVE_URL } from "../lib/radio-archive";

describe("radio archive", () => {
  it("keeps valid broadcasts and drops malformed entries", () => {
    const archive = parseRadioArchive({
      status: "live",
      live: { id: "live123", title: "  En vivo  ", start: 1 },
      replays: [
        { id: "rep1", title: "Repetición 1", start: 2 },
        { id: "bad id", title: "Inválida", start: 3 },
        { id: "notitle", title: "   ", start: 4 },
        { id: "nostart", title: "Sin fecha", start: "x" },
        null,
      ],
    });

    expect(archive.live).toEqual({ id: "live123", title: "En vivo", start: 1 });
    expect(archive.replays).toEqual([{ id: "rep1", title: "Repetición 1", start: 2 }]);
  });

  it("returns an empty archive for payloads without broadcasts", () => {
    expect(parseRadioArchive(null)).toEqual({ live: null, replays: [] });
    expect(parseRadioArchive({ status: "offline" })).toEqual({ live: null, replays: [] });
  });

  it("fetches and parses the upstream archive without caching", async () => {
    const fetchImpl = vi.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({
            live: null,
            replays: [{ id: "rep1", title: "Repetición 1", start: 2 }],
          }),
        }) as Response,
    );

    await expect(fetchRadioArchive(fetchImpl as unknown as typeof fetch)).resolves.toEqual({
      live: null,
      replays: [{ id: "rep1", title: "Repetición 1", start: 2 }],
    });
    expect(fetchImpl).toHaveBeenCalledWith(
      RADIO_ARCHIVE_URL,
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("throws when the upstream responds with an error", async () => {
    const fetchImpl = vi.fn(
      async () => ({ ok: false, status: 502, json: async () => ({}) }) as Response,
    );

    await expect(fetchRadioArchive(fetchImpl as unknown as typeof fetch)).rejects.toThrow("502");
  });
});
