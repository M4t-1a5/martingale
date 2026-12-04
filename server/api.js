// Martingale — API publique JSON.
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Router } from './router.js';
import { HttpError, json, readJson, send } from './http.js';
import { JsonStore } from './store.js';
import { freshPapers, arxivStore } from './ingest/run.js';
import { rss, jsonFeed, sitemap } from './feeds.js';
import { composeIssue, parisDate, isIsoDate, schedule, modelMinutes, LAUNCH } from '../shared/calendar.js';
import {
  MODELS, CATEGORIES, ALGORITHMS, PATTERNS, PATTERN_SOURCES, FUNDAMENTALS, CRISES, CRISIS_SOURCES,
  SCIENCE_RECENT, SCIENCE_CLASSICS, PRESS, modelBySlug,
} from '../shared/content/index.js';
import { SearchIndex } from '../shared/search.js';
import { blackScholes, crr, mcPrice } from '../shared/quant.js';

// MARTINGALE_DATA permet d’isoler les données (tests, déploiements multiples).
const DATA = process.env.MARTINGALE_DATA ? `${process.env.MARTINGALE_DATA.replace(/\/$/, '')}/` : fileURLToPath(new URL('../data/', import.meta.url));
export const subscribers = new JsonStore(`${DATA}subscribers.json`, { subscribers: [] });
const index = new SearchIndex();
const started = Date.now();

const PUBLIC = 'public, max-age=60, stale-while-revalidate=600';
const CORS = { 'Access-Control-Allow-Origin': '*' };

const modelCard = (m) => ({
  slug: m.slug, number: m.number, title: m.title, category: m.category, categoryLabel: CATEGORIES[m.category].label,
  year: m.year, authors: m.authors, dek: m.dek, minutes: modelMinutes(m),
});

function num(q, key, { min, max, def }) {
  const raw = q.get(key);
  if (raw === null || raw === '') {
    if (def === undefined) throw new HttpError(400, `Paramètre manquant : ${key}.`);
    return def;
  }
  const v = Number(raw);
  if (!Number.isFinite(v) || v < min || v > max) throw new HttpError(400, `${key} doit être un nombre entre ${min} et ${max}.`);
  return v;
}

const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

export function buildApi() {
  const r = new Router();

  r.get('/api/health', async (req, res) => {
    const ingest = await arxivStore.read();
    json(req, res, 200, {
      status: 'ok', uptimeSeconds: Math.round((Date.now() - started) / 1000), launch: LAUNCH, today: parisDate(),
      content: { models: MODELS.length, algorithms: ALGORITHMS.length, patterns: PATTERNS.length, crises: CRISES.length },
      ingest: { fetchedAt: ingest.fetchedAt, papers: ingest.papers.length },
    }, { headers: CORS });
  });

  const issue = async (req, res, date) => {
    if (!isIsoDate(date)) throw new HttpError(400, 'Date attendue au format AAAA-MM-JJ.');
    if (date < LAUNCH) throw new HttpError(404, `La première édition paraît le ${LAUNCH}.`);
    if (date > parisDate()) throw new HttpError(404, 'Cette édition n’est pas encore parue.');
    json(req, res, 200, composeIssue(date, { freshPapers: await freshPapers() }), { cache: PUBLIC, headers: CORS });
  };
  r.get('/api/issue/today', (req, res) => issue(req, res, parisDate()));
  r.get('/api/issue/:date', (req, res, { date }) => issue(req, res, date));

  r.get('/api/schedule', (req, res, _p, q) => {
    const from = q.get('from') ?? parisDate();
    if (!isIsoDate(from)) throw new HttpError(400, 'from doit être une date AAAA-MM-JJ.');
    json(req, res, 200, schedule(from, num(q, 'days', { min: 1, max: 120, def: MODELS.length })), { cache: PUBLIC, headers: CORS });
  });

  r.get('/api/models', (req, res) => json(req, res, 200, { categories: CATEGORIES, models: MODELS.map(modelCard) }, { cache: PUBLIC, headers: CORS }));
  r.get('/api/models/:slug', (req, res, { slug }) => {
    const m = modelBySlug(slug);
    if (!m) throw new HttpError(404, `Aucun modèle « ${slug} ».`);
    json(req, res, 200, m, { cache: PUBLIC, headers: CORS });
  });
  r.get('/api/algorithms', (req, res) => json(req, res, 200, ALGORITHMS, { cache: PUBLIC, headers: CORS }));
  r.get('/api/patterns', (req, res) => json(req, res, 200, { patterns: PATTERNS, sources: PATTERN_SOURCES }, { cache: PUBLIC, headers: CORS }));
  r.get('/api/atlas', (req, res) => json(req, res, 200, { fundamentals: FUNDAMENTALS, crises: CRISES, sources: CRISIS_SOURCES }, { cache: PUBLIC, headers: CORS }));
  r.get('/api/reviews', async (req, res) => json(req, res, 200, {
    recent: (await freshPapers()).length ? await freshPapers() : SCIENCE_RECENT, classics: SCIENCE_CLASSICS, press: PRESS,
  }, { cache: PUBLIC, headers: CORS }));

  r.get('/api/search', (req, res, _p, q) => {
    const query = (q.get('q') ?? '').slice(0, 120);
    const limit = num(q, 'limit', { min: 1, max: 50, def: 10 });
    json(req, res, 200, { query, results: index.search(query, limit) }, { cache: PUBLIC, headers: CORS });
  });

  // Moteur de pricing côté serveur : même code que le laboratoire du navigateur.
  r.get('/api/price', (req, res, _p, q) => {
    const p = {
      S: num(q, 'S', { min: 0.01, max: 1e7 }), K: num(q, 'K', { min: 0.01, max: 1e7 }),
      T: num(q, 'T', { min: 0.001, max: 50 }), r: num(q, 'r', { min: -0.2, max: 1, def: 0 }),
      sigma: num(q, 'sigma', { min: 0.001, max: 5 }),
      type: q.get('type') === 'put' ? 'put' : 'call',
    };
    const method = q.get('method') ?? 'bs';
    const t0 = process.hrtime.bigint();
    let out;
    if (method === 'bs') out = blackScholes(p);
    else if (method === 'crr') out = { price: crr({ ...p, steps: num(q, 'steps', { min: 1, max: 5000, def: 500 }), american: q.get('american') === 'true' }).price };
    else if (method === 'mc') {
      const mc = mcPrice({ ...p, n: num(q, 'n', { min: 100, max: 2_000_000, def: 100_000 }), checkpoints: 1 });
      out = { price: mc.price, stderr: mc.stderr };
    } else throw new HttpError(400, 'method doit valoir bs, crr ou mc.');
    const micros = Number(process.hrtime.bigint() - t0) / 1000;
    json(req, res, 200, { input: { ...p, method }, ...out, computeMicros: Math.round(micros) }, { headers: CORS });
  });

  r.post('/api/subscribe', async (req, res) => {
    const body = await readJson(req);
    const email = String(body.email ?? '').trim().toLowerCase();
    if (!EMAIL.test(email) || email.length > 254) throw new HttpError(422, 'Cette adresse e-mail n’est pas valide. Vérifiez la saisie.');
    const id = createHash('sha256').update(email).digest('hex').slice(0, 16);
    const created = await subscribers.update((d) => {
      if (d.subscribers.some((s) => s.id === id)) return false;
      d.subscribers.push({ id, email, createdAt: new Date().toISOString(), unsubscribeToken: randomBytes(16).toString('hex') });
      return true;
    });
    json(req, res, created ? 201 : 200, { status: created ? 'inscrit' : 'déjà inscrit', message: created ? 'Inscription enregistrée. La prochaine édition arrive demain à 6 h.' : 'Cette adresse reçoit déjà la revue.' });
  });

  r.get('/feed.xml', (req, res) => send(req, res, 200, rss(origin(req), parisDate()), { type: 'application/rss+xml; charset=utf-8', cache: PUBLIC }));
  r.get('/feed.json', (req, res) => send(req, res, 200, JSON.stringify(jsonFeed(origin(req), parisDate())), { type: 'application/feed+json; charset=utf-8', cache: PUBLIC }));
  r.get('/sitemap.xml', (req, res) => send(req, res, 200, sitemap(origin(req)), { type: 'application/xml; charset=utf-8', cache: PUBLIC }));
  r.get('/robots.txt', (req, res) => send(req, res, 200, `User-agent: *\nAllow: /\nSitemap: ${origin(req)}/sitemap.xml\n`, { cache: PUBLIC }));

  return r;
}

function origin(req) {
  const proto = String(req.headers['x-forwarded-proto'] ?? 'http').split(',')[0];
  return `${proto}://${req.headers.host ?? 'localhost'}`;
}
