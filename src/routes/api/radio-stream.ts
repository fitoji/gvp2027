import { createFileRoute } from "@tanstack/react-router";

import { proxyRadioStream } from "../../lib/radio-stream-proxy";

export const Route = createFileRoute("/api/radio-stream")({
  server: {
    handlers: {
      GET: ({ request }) => proxyRadioStream(request),
    },
  },
});
