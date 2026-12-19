// Service Worker der Web-App: legt das Spiel beim ersten Besuch im Handy ab,
// damit es danach auch ohne Internet startet.
// Bei jedem neuen Build ändert sich BUILD (setzt scripts/nachbearbeiten.mjs ein). Dann lädt das Handy
// die neue Version einmal im Hintergrund, und beim nächsten Start ist sie da.
const BUILD = '714889b9b9';
const CACHE = 'integration-' + BUILD;
const DATEIEN = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((alle) => Promise.all(alle.filter((k) => k.startsWith('integration-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Erst aus dem Speicher, sonst aus dem Netz (die Spieldatei ist groß, sie soll nicht bei jedem Start neu laden)
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((treffer) => {
      if (treffer) return treffer;
      if (req.mode === 'navigate') return caches.match('./index.html').then((t) => t || fetch(req));
      return fetch(req);
    }),
  );
});
