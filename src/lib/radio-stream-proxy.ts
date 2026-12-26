// Proxy HLS para la transmisión que muestra el card de PugnaVT
// (https://x.com/PugnaVT/status/2133785490927022417 -> broadcast 2evJoMEMYRLmRW).
// pscp.tv rechaza pedidos del navegador con un Origin externo (403), así que el
// master, las variantes y los segmentos se piden desde el server y se reescriben
// para volver a pasar por este route, igual que el proxy de Supabase del fallback.
export const RADIO_STREAM_PATH = "/api/radio-stream";
export const PUGNAVT_BROADCAST_ID = "2evJoMEMYRLmRW";

const UPSTREAM_ORIGIN = "https://prod-fastly-p.video.pscp.tv";
export const PUGNAVT_MASTER_URL = `${UPSTREAM_ORIGIN}/Transcoding/v1/hls/${PUGNAVT_BROADCAST_ID}/non_transcode/pdxa/periscope-replays-public/master_dynamic_16649105545016774187.m3u8?type=replay`;

const PLAYLIST_CONTENT_TYPE = "application/vnd.apple.mpegurl";

function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}

function proxyUrl(seg: string, file?: string): string {
  const params = new URLSearchParams({ seg });
  if (file) params.set("file", file);
  return `${RADIO_STREAM_PATH}?${params.toString()}`;
}

function playlistResponse(body: string): Response {
  return new Response(body, { headers: { "content-type": PLAYLIST_CONTENT_TYPE } });
}

function isAllowedSegment(seg: string): boolean {
  return (
    seg.startsWith("/b/Transcoding/") &&
    !seg.includes("..") &&
    seg.includes(`/hls/${PUGNAVT_BROADCAST_ID}/`)
  );
}

function isAllowedFile(file: string): boolean {
  return /^[A-Za-z0-9._-]+$/.test(file) && !file.includes("..");
}

function rewriteMaster(body: string): string {
  return body
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      return proxyUrl(trimmed);
    })
    .join("\n");
}

function rewriteVariant(body: string, directory: string): string {
  return body
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      return proxyUrl(directory, trimmed);
    })
    .join("\n");
}

function upstreamFetch(url: string, request: Request, fetchImpl: typeof fetch): Promise<Response> {
  const headers = new Headers();
  const range = request.headers.get("range");
  if (range) headers.set("range", range);
  return fetchImpl(url, { headers });
}

export async function proxyRadioStream(
  request: Request,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  try {
    const url = new URL(request.url);
    const seg = url.searchParams.get("seg");

    if (!seg) {
      const masterRes = await upstreamFetch(PUGNAVT_MASTER_URL, request, fetchImpl);
      if (!masterRes.ok) {
        return errorResponse(
          `La transmisión no está disponible (upstream ${masterRes.status})`,
          502,
        );
      }
      return playlistResponse(rewriteMaster(await masterRes.text()));
    }

    if (!isAllowedSegment(seg)) return errorResponse("bad segment", 400);

    const file = url.searchParams.get("file");
    if (file !== null && !isAllowedFile(file)) return errorResponse("bad file", 400);

    const queryIndex = seg.indexOf("?");
    const basePath = queryIndex >= 0 ? seg.slice(0, queryIndex) : seg;
    const baseQuery = queryIndex >= 0 ? seg.slice(queryIndex) : "";
    const upstreamUrl = file
      ? `${UPSTREAM_ORIGIN}${basePath}/${file}${baseQuery}`
      : `${UPSTREAM_ORIGIN}${seg}`;

    const upstreamRes = await upstreamFetch(upstreamUrl, request, fetchImpl);
    if (!upstreamRes.ok) {
      return errorResponse(`upstream ${upstreamRes.status}`, 502);
    }

    if (basePath.endsWith(".m3u8")) {
      const directory = basePath.slice(0, basePath.lastIndexOf("/"));
      return playlistResponse(rewriteVariant(await upstreamRes.text(), directory));
    }

    const headers = new Headers({
      "content-type": upstreamRes.headers.get("content-type") ?? "video/mp2t",
    });
    const contentLength = upstreamRes.headers.get("content-length");
    const contentRange = upstreamRes.headers.get("content-range");
    if (contentLength) headers.set("content-length", contentLength);
    if (contentRange) headers.set("content-range", contentRange);
    return new Response(upstreamRes.body, { status: upstreamRes.status, headers });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "proxy error", 500);
  }
}
