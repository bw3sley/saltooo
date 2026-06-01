// Rede primeiro, cópia salva quando não há internet.
const COPIA = "salto-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          e.waitUntil(caches.open(COPIA).then((c) => c.put(e.request, copia)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request)) ?? Response.error()),
  );
});
