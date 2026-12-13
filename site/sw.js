// Service worker: apka i karty działają bez internetu. WERSJA podbija `npm run build`.
const WERSJA = '2f2dd384e1';
const CACHE = `sc-${WERSJA}`;
const PLIKI = [
  './', 'index.html', 'app.js', 'styles.css', 'karty.json', 'manifest.webmanifest',
  'ikony/ikona-192.png', 'ikony/ikona-512.png', 'ikony/apple-touch-icon.png', 'ikony/ikona-maskable-512.png',
  ...['400-normal', '400-italic', '700-normal', '800-normal', '900-normal'].flatMap(w => [
    `fonty/alegreya-sans-latin-${w}.woff2`, `fonty/alegreya-sans-latin-ext-${w}.woff2`]),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PLIKI)).then(() => {
    // pierwsza instalacja: od razu przejmij stronę; aktualizacja czeka na „Odśwież”
    if (!self.registration.active) return self.skipWaiting();
  }));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sc-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // karty: z sieci, gdy jest; bez sieci z pamięci
  if (url.pathname.endsWith('/karty.json')) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(CACHE).then(c => c.put('karty.json', k)); return r; })
      .catch(() => caches.match('karty.json')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => caches.match('index.html'))));
});
