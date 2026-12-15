/* Service worker de Mini-Chars 2D
   Son rôle : garder une copie du jeu dans le téléphone pour qu'il s'ouvre même sans Internet.
   Stratégie « réseau d'abord » : si Internet marche, on prend la dernière version (et on met la copie à jour) ;
   sinon, on sert la copie. Les fichiers venant d'autres sites (polices, PeerJS, webcam) ne sont pas touchés. */
const CACHE = "mini-chars-v1";
const FICHIERS = ["./", "./index.html", "./manifest.webmanifest", "./icone-192.png", "./icone-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {          // on efface les anciennes copies
  e.waitUntil(caches.keys().then(cles => Promise.all(cles.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(rep => {
      if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
      return rep;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match("./index.html")))
  );
});
