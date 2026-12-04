// Martingale — build pour GitHub Pages : site statique complet, installable comme application.
// Produit site/ : index.html (document complet), css/, js/, shared/, icons/, manifest.webmanifest et sw.js.
// Comme la version statique, tout est calculé dans le navigateur ; l’édition du jour dépend de la date,
// donc aucune reconstruction quotidienne n’est nécessaire.

import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join, relative, sep } from 'node:path';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(ROOT, 'site');

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const dir of ['css', 'js', 'icons']) await cp(join(ROOT, 'public', dir), join(OUT, dir), { recursive: true });
await cp(join(ROOT, 'shared'), join(OUT, 'shared'), { recursive: true, filter: (src) => !src.endsWith('.md') });

const html = (await readFile(join(ROOT, 'public/index.html'), 'utf8'))
  .replace('<!--ssr:meta-->', [
    '<meta name="description" content="Revue quotidienne de finance quantitative : un modèle par jour, dix minutes de lecture.">',
    '<meta name="martingale:mode" content="static">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="icon" href="icons/icon.svg" type="image/svg+xml">',
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">',
    '<meta name="apple-mobile-web-app-title" content="Martingale">',
  ].join('\n'))
  .replace(/<!--ssr:[a-z]+-->\n?/g, '')
  .replace(/<li><a href="feed\.xml">Flux RSS<\/a><\/li>\n?/, '')
  .replace(/<li><a href="feed\.json">JSON Feed<\/a><\/li>\n?/, '')
  .replace('</body>', `<script>if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script>\n</body>`);
await writeFile(join(OUT, 'index.html'), html);
await writeFile(join(OUT, '.nojekyll'), '');

await writeFile(join(OUT, 'manifest.webmanifest'), JSON.stringify({
  name: 'Martingale',
  short_name: 'Martingale',
  description: 'Revue quotidienne de finance quantitative : un modèle par jour, dix minutes de lecture.',
  lang: 'fr',
  start_url: './#aujourdhui',
  scope: './',
  display: 'standalone',
  background_color: '#080b14',
  theme_color: '#080b14',
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
  shortcuts: [
    { name: 'Édition du jour', url: './#aujourdhui' },
    { name: 'Modèles', url: './#modeles' },
    { name: 'Atlas des crises', url: './#atlas' },
  ],
}, null, 2));

// Service worker : tout le site est gardé à la première visite, lisible ensuite sans connexion.
async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}
const paths = (await walk(OUT)).map((p) => relative(OUT, p).split(sep).join('/')).filter((p) => p !== '.nojekyll').sort();
const hash = createHash('sha256');
for (const p of paths) hash.update(p).update(await readFile(join(OUT, p)));
const version = hash.digest('hex').slice(0, 12);
const precache = ['./', ...paths.filter((p) => p !== 'index.html')];

await writeFile(join(OUT, 'sw.js'), `// Martingale — service worker (produit par scripts/build-pages.js, ne pas modifier).
const CACHE = 'martingale-${version}';
const FONTS = 'martingale-polices';
const FILES = ${JSON.stringify(precache)};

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
`);

console.log(`site/ prêt : ${paths.length + 1} fichiers, version ${version}`);
