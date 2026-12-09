// Offline im Gym: App-Dateien zwischenspeichern. Bei Änderungen V hochzählen, sonst bleibt die alte Version.
const V = "training-v4";
const FILES = ["./", "index.html", "brand.html", "manifest.webmanifest", "logo.svg", "favicon.svg", "favicon-32.png", "icon-180.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
