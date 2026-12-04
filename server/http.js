// Martingale — briques HTTP : réponses, compression, ETag, fichiers statiques, limitation de débit.
import { createHash, randomUUID } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { brotliCompressSync, gzipSync, constants as zc } from 'node:zlib';

export const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};
const COMPRESSIBLE = /^(text\/|application\/(json|xml|javascript|manifest\+json|rss\+xml|feed\+json)|image\/svg)/;

export class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

export const etagOf = (buf) => `W/"${createHash('sha1').update(buf).digest('base64url').slice(0, 22)}"`;

/** Envoie un corps avec négociation de compression et validation conditionnelle. */
export function send(req, res, status, body, { type = 'text/plain; charset=utf-8', cache = 'no-cache', headers = {} } = {}) {
  let buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
  const etag = etagOf(buf);
  res.setHeader('Content-Type', type);
  res.setHeader('Cache-Control', cache);
  res.setHeader('ETag', etag);
  res.setHeader('Vary', 'Accept-Encoding');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  if (status === 200 && req.headers['if-none-match'] === etag) { res.writeHead(304); return res.end(); }
  const accept = String(req.headers['accept-encoding'] ?? '');
  if (buf.length > 1024 && COMPRESSIBLE.test(type)) {
    if (/\bbr\b/.test(accept)) { buf = brotliCompressSync(buf, { params: { [zc.BROTLI_PARAM_QUALITY]: 5 } }); res.setHeader('Content-Encoding', 'br'); }
    else if (/\bgzip\b/.test(accept)) { buf = gzipSync(buf, { level: 6 }); res.setHeader('Content-Encoding', 'gzip'); }
  }
  res.setHeader('Content-Length', buf.length);
  res.writeHead(status);
  res.end(req.method === 'HEAD' ? undefined : buf);
}

export const json = (req, res, status, data, opts = {}) =>
  send(req, res, status, JSON.stringify(data), { type: 'application/json; charset=utf-8', ...opts });

export async function readJson(req, limit = 16 * 1024) {
  const type = String(req.headers['content-type'] ?? '');
  if (!type.startsWith('application/json')) throw new HttpError(415, 'Envoyez le corps au format JSON (Content-Type: application/json).');
  let size = 0; const chunks = [];
  for await (const c of req) {
    size += c.length;
    if (size > limit) throw new HttpError(413, 'Corps de requête trop volumineux.');
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { throw new HttpError(400, 'JSON invalide.'); }
}

/** Sert un fichier d’un répertoire racine, sans traversée de chemin, avec cache mémoire. */
export function staticDir(root, { maxAge = 300 } = {}) {
  const cache = new Map();
  return async function serve(req, res, pathname) {
    let rel;
    try { rel = decodeURIComponent(pathname); } catch { return false; }
    const file = normalize(join(root, rel));
    if (!file.startsWith(root + sep) && file !== root) return false;
    let st;
    try { st = await stat(file); } catch { return false; }
    if (!st.isFile()) return false;
    const key = `${file}:${st.mtimeMs}:${st.size}`;
    let entry = cache.get(file);
    if (!entry || entry.key !== key) {
      entry = { key, buf: await readFile(file) };
      cache.set(file, entry);
    }
    const type = MIME[extname(file).toLowerCase()] ?? 'application/octet-stream';
    send(req, res, 200, entry.buf, { type, cache: `public, max-age=${maxAge}, stale-while-revalidate=86400` });
    return true;
  };
}

/** Seau à jetons par client : `capacity` requêtes, rechargées à `perSecond`. */
export function rateLimiter({ capacity, perSecond }) {
  const buckets = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, b] of buckets) if (now - b.t > 600_000) buckets.delete(k);
  }, 60_000).unref();
  return (key) => {
    const now = Date.now();
    const b = buckets.get(key) ?? { tokens: capacity, t: now };
    b.tokens = Math.min(capacity, b.tokens + ((now - b.t) / 1000) * perSecond);
    b.t = now;
    const ok = b.tokens >= 1;
    if (ok) b.tokens -= 1;
    buckets.set(key, b);
    return { ok, remaining: Math.floor(b.tokens), retryAfter: ok ? 0 : Math.ceil((1 - b.tokens) / perSecond) };
  };
}

export const clientIp = (req) => String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket.remoteAddress || 'inconnu';
export const requestId = () => randomUUID().slice(0, 8);

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '),
};

/** Journal structuré, une ligne JSON par événement. */
export function log(level, msg, fields = {}) {
  if (process.env.NODE_ENV === 'test' && level !== 'error') return;
  const line = JSON.stringify({ t: new Date().toISOString(), level, msg, ...fields });
  (level === 'error' ? process.stderr : process.stdout).write(line + '\n');
}
