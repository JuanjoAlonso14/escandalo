// Service worker de la app instalable: primero siempre la red (el sitio se ve actualizado),
// y si no hay conexión, la última copia guardada. No toca nada de otros dominios (la base),
// ni videos, ni las fotos de la galería.
const CACHE = "escandalo-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/css/style.css"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const guardable = (req, url) => {
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range")) return false;
  if (["document", "script", "style", "font", "manifest"].includes(req.destination)) return true;
  return req.destination === "image" && /^\/assets\/(logos|jugadores)\//.test(url.pathname);
};

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (!guardable(req, url)) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(req);
      if (res.ok && res.type === "basic") { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      return res;
    } catch (err) {
      const guardada = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
      if (guardada) return guardada;
      if (req.mode === "navigate") { const inicio = await caches.match("/"); if (inicio) return inicio; }
      throw err;
    }
  })());
});
