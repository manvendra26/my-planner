/* Service worker for offline planner. Bump CACHE when app files change. */
const CACHE = 'riya-planner-v33';
const CORE = [
  './',
  'index.html',
  'privacy.html',
  'styles.css?v=33',
  'app.js?v=33',
  'squad.js?v=33',
  'sessions.js?v=33',
  'fonts/fonts.css',
  'fonts/barlow-condensed-500-latin.woff2',
  'fonts/barlow-condensed-500-latin-ext.woff2',
  'fonts/barlow-condensed-600-latin.woff2',
  'fonts/barlow-condensed-600-latin-ext.woff2',
  'fonts/barlow-condensed-700-latin.woff2',
  'fonts/barlow-condensed-700-latin-ext.woff2',
  'fonts/barlow-condensed-800-latin.woff2',
  'fonts/barlow-condensed-800-latin-ext.woff2',
  'fonts/inter-latin.woff2',
  'fonts/inter-latin-ext.woff2',
  'libs/pdf.min.js',
  'libs/pdf.worker.min.js',
  'libs/tesseract.min.js',
  'libs/tesseract-worker.min.js',
  'libs/tesseract-core-simd-lstm.wasm.js',
  'libs/tesseract-core-lstm.wasm.js',
  'libs/eng.traineddata.gz',
  'manifest.webmanifest',
  'favicon.png',
  'og-image.png',
  'icon-192.png',
  'icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE.map(u => cache.add(new Request(u, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter(k => k.startsWith('riya-planner-') && k !== CACHE).map(k => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        const cache = await caches.open(CACHE);
        cache.put('index.html', res.clone()).catch(() => {});
        return res;
      } catch (e) {
        const cache = await caches.open(CACHE);
        return (await cache.match('index.html')) || (await cache.match('./')) || new Response('Offline', { status: 503, statusText: 'Offline' });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      const sameOrigin = new URL(req.url).origin === self.location.origin;
      if (res && res.ok && sameOrigin) {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (e) {
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});
