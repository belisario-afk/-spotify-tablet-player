/* eslint-disable no-restricted-globals */
const CACHE_NAME = "spotify-tablet-player-v1";
const BASE = "/-spotify-tablet-player/";
const CORE_ASSETS = [
  `${BASE}`,
  `${BASE}index.html`,
  `${BASE}styles/variables.css`,
  `${BASE}styles/base.css`,
  `${BASE}styles/components.css`,
  `${BASE}styles/screens.css`,
  `${BASE}src/app.js`,
  `${BASE}assets/images/logo.svg`,
  `${BASE}assets/images/placeholder-album.svg`
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        }),
      ),
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Do not cache any Spotify API or SDK
  if (url.host.endsWith("spotify.com") || url.host.endsWith("scdn.co")) return;

  // Navigation requests: network first, fallback to cache, then to index.html (SPA offline screen)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(`${BASE}index.html`)) || Response.error();
      }),
    );
    return;
  }

  // Static assets: cache-first
  if (url.pathname.startsWith(BASE)) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return res;
      })),
    );
  }
});