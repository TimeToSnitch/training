// Offline im Gym: App-Dateien zwischenspeichern. Bei Änderungen V hochzählen, sonst bleibt die alte Version.
const V = "training-v17";
const FILES = ["./", "index.html", "brand.html", "manifest.webmanifest", "logo.svg", "favicon.svg", "favicon-32.png", "icon-180.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // App-Seite: erst online die neueste Version holen (max. 3 s), sonst die gespeicherte. So kommen Updates sofort an.
  // Nur gute Antworten unter der eigenen Adresse speichern, sonst landet brand.html oder eine Fehlerseite als App im Speicher.
  if (e.request.mode === "navigate") {
    e.respondWith(Promise.race([
      fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok && !r.redirected) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }),
      new Promise((_, no) => setTimeout(no, 3000))
    ]).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html"))));
    return;
  }
  // Schriften von Google beim ersten Laden mit speichern, sonst fehlen sie offline im Gym
  const font = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url);
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(r => { if (font && (r.ok || r.type === "opaque")) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; })));
});
