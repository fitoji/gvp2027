import { createFileRoute } from "@tanstack/react-router";

import { fetchRadioArchive } from "../../lib/radio-archive";

export const Route = createFileRoute("/api/radio")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const archive = await fetchRadioArchive();
          return Response.json(archive, {
            headers: { "cache-control": "public, max-age=60, stale-while-revalidate=300" },
          });
        } catch {
          return Response.json({ live: null, replays: [] }, { status: 502 });
        }
      },
    },
  },
});
