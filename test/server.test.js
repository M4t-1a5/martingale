// Serveur : ingestion arXiv sur fixture, flux, et API de bout en bout sur un port éphémère.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.MARTINGALE_DATA = await mkdtemp(join(tmpdir(), 'martingale-test-'));
const { createApp } = await import('../server/index.js');
const { parseArxivFeed, tagModels } = await import('../server/ingest/arxiv.js');
const { parseXml, textOf, findAll } = await import('../server/ingest/xml.js');

let server, base;
before(async () => {
  server = createApp();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((r) => server.close(r)));

test('analyseur XML : entités, CDATA, commentaires', () => {
  const doc = parseXml('<a x="1"><!-- c --><b>&lt;ok&gt; &amp; &#233;</b><b><![CDATA[<brut>]]></b></a>');
  const bs = findAll(doc, 'b');
  assert.equal(textOf(bs[0]), '<ok> & é');
  assert.equal(textOf(bs[1]), '<brut>');
});

test('ingestion arXiv : flux Atom → dépôts étiquetés', async () => {
  const xml = await readFile(new URL('./fixtures/arxiv-sample.xml', import.meta.url), 'utf8');
  const papers = parseArxivFeed(xml);
  assert.equal(papers.length, 2);
  assert.equal(papers[0].id, 'arxiv-2612.00001');
  assert.equal(papers[0].title, 'Rough Volatility and the Implied Skew: A Note');
  assert.ok(papers[0].models.includes('volatilite-rugueuse'));
  assert.match(papers[1].authors, /et al\.$/);
  assert.ok(papers[1].models.includes('deep-hedging'));
  assert.ok(tagModels('mean-variance portfolio optimization').includes('markowitz'));
});

const get = (path, init) => fetch(base + path, init);

test('santé, édition du jour et page d’accueil rendue côté serveur', async () => {
  const h = await (await get('/api/health')).json();
  assert.equal(h.status, 'ok');
  const issue = await (await get('/api/issue/today')).json();
  assert.ok(issue.model.slug && issue.budget.total <= 10);
  const res = await get('/');
  const html = await res.text();
  assert.match(html, /<script id="issue-data" type="application\/json">/);
  assert.match(html, /og:title/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('content-security-policy'), /script-src 'self'/);
});

test('erreurs : date invalide, édition future, route inconnue, méthode', async () => {
  assert.equal((await get('/api/issue/2026-13-40')).status, 400);
  assert.equal((await get('/api/issue/2999-01-01')).status, 404);
  assert.equal((await get('/api/rien')).status, 404);
  assert.equal((await get('/api/models', { method: 'DELETE' })).status, 405);
  assert.equal((await get('/shared/../server/index.js')).status, 404);
});

test('pricing serveur : trois méthodes cohérentes', async () => {
  const q = 'S=100&K=100&T=1&r=0.05&sigma=0.2';
  const bs = await (await get(`/api/price?${q}&method=bs`)).json();
  const crr = await (await get(`/api/price?${q}&method=crr&steps=800`)).json();
  const mc = await (await get(`/api/price?${q}&method=mc&n=200000`)).json();
  assert.ok(Math.abs(bs.price - 10.4506) < 1e-3);
  assert.ok(Math.abs(crr.price - bs.price) < 0.01);
  assert.ok(Math.abs(mc.price - bs.price) < 4 * mc.stderr);
  assert.equal((await get('/api/price?S=-1&K=100&T=1&sigma=0.2')).status, 400);
});

test('abonnement : validation, création puis doublon', async () => {
  const post = (body, type = 'application/json') => get('/api/subscribe', { method: 'POST', headers: { 'Content-Type': type }, body });
  assert.equal((await post('{"email":"pas-une-adresse"}')).status, 422);
  assert.equal((await post('email=a@b.fr', 'text/plain')).status, 415);
  assert.equal((await post('{"email":"lecteur@example.org"}')).status, 201);
  assert.equal((await post('{"email":"LECTEUR@example.org"}')).status, 200);
  const stored = JSON.parse(await readFile(join(process.env.MARTINGALE_DATA, 'subscribers.json'), 'utf8'));
  assert.equal(stored.subscribers.length, 1);
});

test('flux RSS, JSON Feed, plan du site, recherche', async () => {
  assert.match(await (await get('/feed.xml')).text(), /<rss version="2.0"/);
  const feed = await (await get('/feed.json')).json();
  assert.equal(feed.version, 'https://jsonfeed.org/version/1.1');
  assert.match(await (await get('/sitemap.xml')).text(), /<urlset/);
  const s = await (await get('/api/search?q=kelly')).json();
  assert.equal(s.results[0].href, '#m-critere-de-kelly');
});

test('compression et cache conditionnel', async () => {
  const r1 = await get('/css/main.css', { headers: { 'Accept-Encoding': 'br' } });
  assert.equal(r1.headers.get('content-encoding'), 'br');
  const etag = r1.headers.get('etag');
  assert.ok(etag);
  const r2 = await get('/css/main.css', { headers: { 'If-None-Match': etag } });
  assert.equal(r2.status, 304);
});
