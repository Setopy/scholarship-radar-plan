// Scholarship Radar service worker: keeps the app shell available offline.
// Plan data (data/, files/) is never cached, so updates and privacy are unaffected.
const CACHE = "sr-shell-v1";
const SHELL = ["./", "index.html", "style.css", "app.js", "public.json", "privacy.html",
  "manifest.json", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (/\/(data|files)\//.test(url.pathname)) return;           // always live from the network
  e.respondWith(
    fetch(e.request).then((res) => {                            // network first, cache as fallback
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match("index.html")))
  );
});
