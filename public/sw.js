// Use the network first and fall back to the cached copy offline.
const CACHE_NAME = "salto-1";

async function precacheGame() {
  // The first navigation and its assets load before the worker takes control.
  const page = await fetch("/", { cache: "reload" });
  if (!page.ok) throw new Error("Could not load the game");
  const html = await page.clone().text();
  const assets = new Set(["/words.txt"]);
  for (const [, path] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    assets.add(path);
  }
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll([...assets]);
  await cache.put("/", page);
  await self.skipWaiting();
}

self.addEventListener("install", (event) => event.waitUntil(precacheGame()));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copy = r.clone();
          e.waitUntil(caches.open(CACHE_NAME).then((c) => c.put(e.request, copy)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request)) ?? Response.error()),
  );
});
