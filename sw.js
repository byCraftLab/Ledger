const CACHE = "ledger-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add("./")).catch(() => {})); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request; if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === "navigate" ? "./" : r;                       // all page loads (even with ?shortcut params) share one cached copy
  e.respondWith(fetch(r).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); return res; })
    .catch(() => caches.match(key).then(m => m || caches.match("./"))));   // network first, cache when offline
});
