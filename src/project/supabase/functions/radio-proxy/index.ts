// Proxy HLS para RADIO GVP2027.
// El CDN de la transmisión (pscp.tv) rechaza pedidos desde navegadores
// con un Origin externo, así que el playlist y los segmentos se piden
// desde acá y se reescriben las URLs para que vuelvan a pasar por el proxy.

const BROADCAST_ID = "2zkWOaggMZkYkj";
const UPSTREAM =
  "https://prod-fastly-p.video.pscp.tv/Transcoding/v1/hls/" +
  `${BROADCAST_ID}/non_transcode/pdxa/periscope-replays-public/` +
  "master_dynamic_16649552248436275722.m3u8?type=replay";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey, Range",
  "Access-Control-Expose-Headers": "Content-Length, Content-Type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function proxyUrl(path: string, file?: string) {
  // Supabase ve la request interna como http; el navegador necesita https.
  const base = Deno.env.get("SUPABASE_URL") ?? "";
  const params = new URLSearchParams({ seg: path });
  if (file) params.set("file", file);
  return `${base}/functions/v1/radio-proxy?${params.toString()}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);

    // Segmento (.ts) o playlist variante pedido por upstream path.
    const seg = url.searchParams.get("seg");
    if (seg) {
      if (!seg.startsWith("/b/Transcoding/") || seg.includes("..")) {
        return json({ error: "bad segment" }, 400);
      }
      const file = url.searchParams.get("file");
      if (file && (file.includes("..") || file.includes("/"))) {
        return json({ error: "bad file" }, 400);
      }
      // seg puede traer query propia (ej: "...m3u8?type=replay"); al pedir un
      // archivo relativo hay que separarla para no corromper la ruta.
      const qIndex = seg.indexOf("?");
      const basePath = qIndex >= 0 ? seg.slice(0, qIndex) : seg;
      const baseQuery = qIndex >= 0 ? seg.slice(qIndex) : "";
      const upstream = new URL(
        `https://prod-fastly-p.video.pscp.tv${
          file ? `${basePath}/${file}${baseQuery}` : seg
        }`,
      );
      const upstreamRes = await fetch(upstream);
      if (!upstreamRes.ok) {
        return json({ error: `upstream ${upstreamRes.status}` }, 502);
      }

      // Playlist variante: los segmentos son nombres relativos
      // (chunk_xxx.ts); los reescribo a URLs absolutas del proxy.
      if (seg.endsWith(".m3u8") || basePath.endsWith(".m3u8")) {
        const dir = seg.slice(0, seg.lastIndexOf("/"));
        const body = (await upstreamRes.text())
          .split("\n")
          .map((line) => {
            const t = line.trim();
            if (t && !t.startsWith("#")) return proxyUrl(dir, t);
            return line;
          })
          .join("\n");
        return new Response(body, {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/vnd.apple.mpegurl",
          },
        });
      }

      const headers = new Headers({
        ...corsHeaders,
        "Content-Type": upstreamRes.headers.get("content-type") ?? "video/mp2t",
      });
      const len = upstreamRes.headers.get("content-length");
      const cr = upstreamRes.headers.get("content-range");
      if (len) headers.set("Content-Length", len);
      if (cr) headers.set("Content-Range", cr);
      return new Response(upstreamRes.body, { status: upstreamRes.status, headers });
    }

    // Master playlist: reescribir variantes al proxy.
    const masterRes = await fetch(UPSTREAM);
    if (!masterRes.ok) {
      return json(
        { error: `La transmisión no está disponible (upstream ${masterRes.status})` },
        502,
      );
    }
    const master = await masterRes.text();
    const rewritten = master
      .split("\n")
      .map((line) => {
        const t = line.trim();
        if (t && !t.startsWith("#")) {
          return proxyUrl(t);
        }
        return line;
      })
      .join("\n");

    return new Response(rewritten, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/vnd.apple.mpegurl",
      },
    });
  } catch (err) {
    return json(
      { error: err instanceof Error ? err.message : "proxy error" },
      500,
    );
  }
});
