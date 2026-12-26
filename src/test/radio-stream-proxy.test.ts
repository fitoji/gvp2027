import { describe, expect, it, vi } from "vitest";

import {
  PUGNAVT_BROADCAST_ID,
  PUGNAVT_MASTER_URL,
  RADIO_STREAM_PATH,
  proxyRadioStream,
} from "../lib/radio-stream-proxy";

const VARIANT_PATH = `/b/Transcoding/v1/hls/${PUGNAVT_BROADCAST_ID}/transcode/pdxa/periscope-replays-public/token/playlist_1.m3u8?type=replay`;
const VARIANT_DIR = VARIANT_PATH.slice(0, VARIANT_PATH.lastIndexOf("/"));

const request = (query = "") => new Request(`http://localhost${RADIO_STREAM_PATH}${query}`);

const fetchReturning = (body: string, init: ResponseInit = { status: 200 }) =>
  vi.fn(async () => new Response(body, init)) as unknown as typeof fetch;

describe("radio stream proxy", () => {
  it("rewrites the master playlist to same-origin variant URLs", async () => {
    const master = "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=600000\n" + VARIANT_PATH + "\n";
    const fetchImpl = fetchReturning(master, {
      headers: { "content-type": "application/x-mpegURL" },
    });

    const response = await proxyRadioStream(request(), fetchImpl);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("mpegurl");
    expect(fetchImpl).toHaveBeenCalledWith(PUGNAVT_MASTER_URL, expect.anything());

    const lines = (await response.text())
      .split("\n")
      .filter((line) => !line.startsWith("#") && line.trim());
    expect(lines).toHaveLength(1);
    const rewritten = new URL(lines[0]!, "http://localhost");
    expect(rewritten.pathname).toBe(RADIO_STREAM_PATH);
    expect(rewritten.searchParams.get("seg")).toBe(VARIANT_PATH);
  });

  it("rewrites relative chunk names into same-origin segment URLs", async () => {
    const fetchImpl = fetchReturning(
      "#EXTM3U\n#EXTINF:25.000,\nchunk_0_b.ts\n#EXTINF:25.000,\nchunk_1_b.ts\n",
    );

    const response = await proxyRadioStream(
      request(`?seg=${encodeURIComponent(VARIANT_PATH)}`),
      fetchImpl,
    );

    expect(fetchImpl).toHaveBeenCalledWith(
      `https://prod-fastly-p.video.pscp.tv${VARIANT_PATH}`,
      expect.anything(),
    );
    const lines = (await response.text())
      .split("\n")
      .filter((line) => !line.startsWith("#") && line.trim());
    expect(lines).toHaveLength(2);
    for (const [index, line] of lines.entries()) {
      const url = new URL(line, "http://localhost");
      expect(url.pathname).toBe(RADIO_STREAM_PATH);
      expect(url.searchParams.get("seg")).toBe(VARIANT_DIR);
      expect(url.searchParams.get("file")).toBe(`chunk_${index}_b.ts`);
    }
  });

  it("streams segment bytes through with the upstream type and length", async () => {
    const fetchImpl = vi.fn(
      async () =>
        new Response(new Uint8Array([1, 2, 3]), {
          status: 200,
          headers: { "content-type": "video/mp2t", "content-length": "3" },
        }),
    ) as unknown as typeof fetch;

    const response = await proxyRadioStream(
      request(`?seg=${encodeURIComponent(VARIANT_DIR)}&file=chunk_0_b.ts`),
      fetchImpl,
    );

    expect(fetchImpl).toHaveBeenCalledWith(
      `https://prod-fastly-p.video.pscp.tv${VARIANT_DIR}/chunk_0_b.ts`,
      expect.anything(),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("video/mp2t");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3]));
  });

  it("rejects paths outside the allowlisted broadcast and traversals", async () => {
    const fetchImpl = fetchReturning("");

    const otherBroadcast = `/b/Transcoding/v1/hls/otherBroadcast/transcode/pdxa/x/playlist.m3u8`;
    const traversal = `/b/Transcoding/v1/hls/${PUGNAVT_BROADCAST_ID}/../../etc/passwd`;
    const badFile = `?seg=${encodeURIComponent(VARIANT_DIR)}&file=${encodeURIComponent("../secret.ts")}`;

    for (const query of [
      `?seg=${encodeURIComponent(otherBroadcast)}`,
      `?seg=${encodeURIComponent(traversal)}`,
      badFile,
    ]) {
      const response = await proxyRadioStream(request(query), fetchImpl);
      expect(response.status).toBe(400);
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("returns 502 when the upstream master is unavailable", async () => {
    const fetchImpl = vi.fn(
      async () => new Response("gone", { status: 404 }),
    ) as unknown as typeof fetch;

    const response = await proxyRadioStream(request(), fetchImpl);

    expect(response.status).toBe(502);
  });
});
