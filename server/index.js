// Martingale — serveur HTTP. Zéro dépendance : node:http, node:zlib, node:crypto.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { buildApi } from './api.js';
import { HttpError, SECURITY_HEADERS, clientIp, json, log, rateLimiter, requestId, send, staticDir } from './http.js';
import { scheduleDaily, freshPapers } from './ingest/run.js';
import { composeIssue, parisDate } from '../shared/calendar.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const servePublic = staticDir(`${ROOT}public`);
const serveShared = staticDir(`${ROOT}shared`);
const api = buildApi();
const apiLimit = rateLimiter({ capacity: 120, perSecond: 2 });
const writeLimit = rateLimiter({ capacity: 5, perSecond: 1 / 60 });

const escJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const plain = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\$([^$]+)\$/g, '$1');

/** Rendu serveur de la page d’accueil : métadonnées, données de l’édition, version sans JavaScript. */
async function renderIndex(req, res) {
  const template = await readFile(`${ROOT}public/index.html`, 'utf8');
  const issue = composeIssue(parisDate(), { freshPapers: await freshPapers() });
  const m = issue.model;
  const description = `N° ${issue.number}, ${issue.label}. ${plain(m.dek)}`;
  const meta = [
    `<meta name="description" content="${escAttr(description)}">`,
    `<meta property="og:title" content="${escAttr(`Martingale — ${m.title}`)}">`,
    `<meta property="og:description" content="${escAttr(description)}">`,
    '<meta property="og:type" content="article">',
    '<link rel="alternate" type="application/rss+xml" title="Martingale" href="/feed.xml">',
    `<script type="application/ld+json">${escJson({
      '@context': 'https://schema.org', '@type': 'Article', headline: m.title, description: plain(m.dek),
      datePublished: issue.date, inLanguage: 'fr-FR', isPartOf: { '@type': 'Periodical', name: 'Martingale' },
      citation: { '@type': 'ScholarlyArticle', name: m.paper.title, author: m.paper.authors, datePublished: String(m.paper.year) },
    })}</script>`,
  ].join('\n');
  const noscript = `<noscript><article class="noscript"><p>N° ${issue.number} · ${issue.label}</p><h1>${m.title}</h1><p>${plain(m.dek)}</p>${[...m.intuition, ...m.mechanics].map((p) => `<p>${plain(p)}</p>`).join('')}</article></noscript>`;
  const html = template
    .replace('<!--ssr:meta-->', meta)
    .replace('<!--ssr:data-->', `<script id="issue-data" type="application/json">${escJson(issue)}</script>`)
    .replace('<!--ssr:noscript-->', noscript);
  send(req, res, 200, html, { type: 'text/html; charset=utf-8', cache: 'no-cache' });
}

export function createApp() {
  return createServer(async (req, res) => {
    const id = requestId();
    const t0 = performance.now();
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
    res.setHeader('X-Request-Id', id);
    res.on('finish', () => log('info', 'requête', { id, method: req.method, path: req.url, status: res.statusCode, ms: +(performance.now() - t0).toFixed(1) }));

    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname;

      if (req.method === 'OPTIONS' && path.startsWith('/api/')) {
        res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' });
        return res.end();
      }

      const match = api.match(req.method, path);
      if (match?.handler) {
        const limiter = req.method === 'POST' ? writeLimit : apiLimit;
        const rl = limiter(`${req.method === 'POST' ? 'w' : 'r'}:${clientIp(req)}`);
        res.setHeader('RateLimit-Remaining', rl.remaining);
        if (!rl.ok) { res.setHeader('Retry-After', rl.retryAfter); throw new HttpError(429, `Trop de requêtes. Réessayez dans ${rl.retryAfter} s.`); }
        return await match.handler(req, res, match.params, url.searchParams);
      }
      if (match?.allowed) { res.setHeader('Allow', match.allowed.join(', ')); throw new HttpError(405, 'Méthode non autorisée.'); }
      if (path.startsWith('/api/')) throw new HttpError(404, 'Point d’accès inconnu. La liste est sur /#colophon.');

      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'Méthode non autorisée.');
      if (path === '/' || path === '/index.html') return await renderIndex(req, res);
      if (path.startsWith('/shared/') && await serveShared(req, res, path.slice('/shared'.length))) return;
      if (await servePublic(req, res, path)) return;
      throw new HttpError(404, 'Page introuvable.');
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) log('error', 'erreur serveur', { id, error: e.stack });
      if (!res.headersSent) json(req, res, status, { error: status === 500 ? 'Erreur interne. Elle a été journalisée.' : e.message, requestId: id });
      else res.end();
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8080);
  const server = createApp();
  server.listen(port, () => log('info', `Martingale en ligne sur http://localhost:${port}`));
  const stopScheduler = process.env.INGEST === 'off' ? () => {} : scheduleDaily();
  const shutdown = (sig) => {
    log('info', 'arrêt demandé', { sig });
    stopScheduler();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
