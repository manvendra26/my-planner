/* Service worker for offline planner. Bump CACHE when app files change. */
const CACHE = 'riya-planner-v31';
const CORE = [
  './',
  'index.html',
  'styles.css?v=31',
  'app.js?v=31',
  'squad.js?v=31',
  'sessions.js?v=31',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png'
];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap';

async function cacheFonts(cache) {
  try {
    const res = await fetch(FONT_CSS, { mode: 'cors' });
    if (!res.ok) return;
    await cache.put(FONT_CSS, res.clone());
    const css = await res.text();
    const urls = Array.from(css.matchAll(/url\((https:\/\/[^)]+)\)/g)).map(m => m[1]);
    await Promise.allSettled(urls.map(u => cache.add(new Request(u, { mode: 'cors' }))));
  } catch (e) {
    /* fonts are optional for offline use */
  }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE.map(u => cache.add(new Request(u, { cache: 'reload' }))));
    await cacheFonts(cache);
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
    if (cached) {
      if (req.url.startsWith('https://fonts.')) {
        event.waitUntil(
          fetch(req).then(res => { if (res && res.ok) return cache.put(req, res.clone()); }).catch(() => {})
        );
      }
      return cached;
    }
    try {
      const res = await fetch(req);
      const sameOrigin = new URL(req.url).origin === self.location.origin;
      if (res && res.ok && (sameOrigin || req.url.startsWith('https://fonts.'))) {
        cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (e) {
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});
