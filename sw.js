// Martingale — service worker (produit par scripts/build-pages.js, ne pas modifier).
const CACHE = 'martingale-a4fbf9983039';
const FONTS = 'martingale-polices';
const FILES = ["./","css/main.css","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","icons/maskable.svg","js/api.js","js/charts/glyphs.js","js/charts/pattern.js","js/charts/plot.js","js/charts/surface3d.js","js/labs/index.js","js/main.js","js/util.js","js/views/algorithms.js","js/views/article.js","js/views/atlas.js","js/views/colophon.js","js/views/figures.js","js/views/lab.js","js/views/library.js","js/views/model.js","js/views/revue.js","js/views/today.js","manifest.webmanifest","shared/calendar.js","shared/content/algorithms.js","shared/content/atlas.js","shared/content/index.js","shared/content/models-a.js","shared/content/models-b.js","shared/content/patterns.js","shared/content/press.js","shared/content/reviews.js","shared/quant.js","shared/search.js","shared/tex.js"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('martingale-') && k !== CACHE && k !== FONTS) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Polices Google : copie locale d’abord, mise à jour en arrière-plan.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(async (c) => {
      const hit = await c.match(e.request);
      const net = fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }).catch(() => hit);
      return hit ?? net;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // Site : réseau d’abord (pour les mises à jour), copie gardée si hors ligne.
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? caches.match('./')));
});
