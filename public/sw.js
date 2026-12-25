const CACHE_NAME = "gvp2027-shell-v2";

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
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)),
        ),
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

  // Navigations are network-first so a deploy is never hidden behind a stale HTML shell.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => cacheThenReturn(request, response))
        .catch(() => caches.match(request)),
    );
    return;
  }

  // Hashed build assets are safe to reuse from cache.
  event.respondWith(
    caches
      .match(request)
      .then((cached) => cached || fetch(request).then((response) => cacheThenReturn(request, response))),
  );
});
