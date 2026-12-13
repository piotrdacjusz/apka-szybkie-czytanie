// Service worker wersji zielonej (zakres /zielona/). Logika i karty wspólne z ../ . WERSJA podbija `npm run build`.
const WERSJA = '0bb8c8fcc6';
const CACHE = `scz-${WERSJA}`;
const RYSUNKI = ['start', 'test', 'wynik', 'pusto', ...['seneka', 'marek-aureliusz', 'epiktet', 'franklin', 'thoreau', 'sun-zi'].flatMap(n => [n, `${n}-m`])];
const PLIKI = [
  './', 'index.html', 'zielona.css', 'manifest.webmanifest', '../app.js', '../karty.json',
  '../ikony/ikona-192.png', '../ikony/ikona-512.png', '../ikony/apple-touch-icon.png', '../ikony/ikona-maskable-512.png',
  ...['400', '700', '900'].flatMap(w => [`fonty/lato-latin-${w}-normal.woff2`, `fonty/lato-latin-ext-${w}-normal.woff2`]),
  'fonty/caveat-latin-700-normal.woff2', 'fonty/caveat-latin-ext-700-normal.woff2',
  ...RYSUNKI.map(n => `rysunki/${n}.webp`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PLIKI)).then(() => {
    if (!self.registration.active) return self.skipWaiting();
  }));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('scz-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('/karty.json')) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(CACHE).then(c => c.put('../karty.json', k)); return r; })
      .catch(() => caches.match('../karty.json')));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => caches.match('index.html'))));
});
