const CACHE_NAME = "gvp2027-shell-v3";

const SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/favicon.svg?v=2",
  "/favicon.ico",
  "/favicon-32x32.png",
];

function cacheThenReturn(request, response) {
  if (!response.ok || response.type === "opaque") return response;
  const copy = response.clone();
  return caches
    .open(CACHE_NAME)
    .then((cache) => cache.put(request, copy))
    .then(() => response)
    .catch(() => response);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.allSettled(
      SHELL.map((url) => caches.open(CACHE_NAME).then((cache) => cache.add(url))),
    ).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  // Never touch the live stream, X, YouTube, fonts or any third party.
  if (url.origin !== self.location.origin) return;

  // API routes (radio archive, HLS proxy) and media/range requests always go to the network:
  // their payloads are live, signed and short-lived, so caching them breaks playback.
  if (url.pathname.startsWith("/api/")) return;
  if (request.headers.has("range")) return;
  if (request.destination === "audio" || request.destination === "video") return;

  // Navigations are network-first so a deploy is never hidden behind a stale HTML shell.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => cacheThenReturn(request, response))
        .catch(() => caches.match(request).then((cached) => cached || caches.match("/"))),
    );
    return;
  }

  // Hashed build assets are immutable and safe to reuse from cache.
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches
        .match(request)
        .then(
          (cached) =>
            cached || fetch(request).then((response) => cacheThenReturn(request, response)),
        ),
    );
    return;
  }

  // Everything else same-origin (icons, manifest, fonts) is network-first with a cache fallback.
  event.respondWith(
    fetch(request)
      .then((response) => cacheThenReturn(request, response))
      .catch(() => caches.match(request)),
  );
});
