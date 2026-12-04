// Martingale — le colophon : comment la revue est fabriquée, de la police au serveur.

import * as Q from '../../shared/quant.js';
import { MODELS, ALGORITHMS, PATTERNS, CRISES } from '../../shared/content/index.js';
import { priceOnServer, serverOnline, health } from '../api.js';
import { esc, fmt, frTypo, highlight } from '../util.js';

const ENDPOINTS = [
  ['GET', '/api/issue/today', 'Édition du jour : modèle, revues, figure, budget de lecture'],
  ['GET', '/api/issue/:date', 'Édition d’une date (AAAA-MM-JJ), depuis le lancement'],
  ['GET', '/api/schedule?from&days', 'Calendrier de parution des modèles'],
  ['GET', '/api/models · /api/models/:slug', 'Fiches modèles complètes'],
  ['GET', '/api/algorithms · /api/patterns · /api/atlas', 'Algorithmes, figures, fondamentaux et crises'],
  ['GET', '/api/reviews', 'Dépôts arXiv ingérés (48 h), classiques, presse'],
  ['GET', '/api/search?q', 'Recherche plein texte (BM25, racinisation française)'],
  ['GET', '/api/price?S&K&T&r&sigma&method', 'Pricing serveur : bs, crr ou mc'],
  ['POST', '/api/subscribe', 'Abonnement à l’édition du matin (limité à 5 / min)'],
  ['GET', '/feed.xml · /feed.json · /sitemap.xml', 'RSS 2.0, JSON Feed 1.1, plan du site'],
];

const ARCH = `<svg class="arch" viewBox="0 0 720 330" role="img" aria-label="Architecture : le navigateur et le serveur Node partagent le même moteur de calcul et le même contenu.">
  <defs><marker id="arr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="var(--ink-3)"/></marker></defs>
  <g font-family="var(--f-ui)" font-size="12" fill="var(--ink)">
    <rect x="8" y="20" width="220" height="250" rx="6" fill="var(--paper-3)" stroke="var(--rule-strong)"/>
    <text x="24" y="44" font-weight="500">Navigateur</text>
    <text x="24" y="70" fill="var(--ink-2)">Routeur et transitions 3D</text>
    <text x="24" y="92" fill="var(--ink-2)">Moteur de graphiques Canvas</text>
    <text x="24" y="114" fill="var(--ink-2)">Moteur 3D fil de fer</text>
    <text x="24" y="136" fill="var(--ink-2)">26 laboratoires en direct</text>
    <text x="24" y="158" fill="var(--ink-2)">Recherche locale</text>
    <text x="24" y="246" fill="var(--ink-3)" font-family="var(--f-mono)" font-size="11">public/</text>

    <rect x="250" y="70" width="220" height="150" rx="6" fill="var(--accent-soft)" stroke="var(--accent)"/>
    <text x="266" y="94" font-weight="500" fill="var(--accent)">Code partagé (isomorphe)</text>
    <text x="266" y="120" fill="var(--ink-2)">quant.js · 40 fonctions</text>
    <text x="266" y="142" fill="var(--ink-2)">tex.js · TeX → MathML</text>
    <text x="266" y="164" fill="var(--ink-2)">calendar.js · budget 10 min</text>
    <text x="266" y="186" fill="var(--ink-2)">search.js · contenu éditorial</text>
    <text x="266" y="208" fill="var(--ink-3)" font-family="var(--f-mono)" font-size="11">shared/</text>

    <rect x="492" y="20" width="220" height="250" rx="6" fill="var(--paper-3)" stroke="var(--rule-strong)"/>
    <text x="508" y="44" font-weight="500">Serveur Node, zéro dépendance</text>
    <text x="508" y="70" fill="var(--ink-2)">HTTP, Brotli, ETag, CSP</text>
    <text x="508" y="92" fill="var(--ink-2)">API JSON et limitation</text>
    <text x="508" y="114" fill="var(--ink-2)">Rendu serveur des métadonnées</text>
    <text x="508" y="136" fill="var(--ink-2)">Ingestion arXiv à 6 h</text>
    <text x="508" y="158" fill="var(--ink-2)">Flux RSS et JSON</text>
    <text x="508" y="180" fill="var(--ink-2)">Stockage JSON atomique</text>
    <text x="508" y="246" fill="var(--ink-3)" font-family="var(--f-mono)" font-size="11">server/</text>
  </g>
  <g stroke="var(--ink-3)" stroke-width="1.2" fill="none" marker-end="url(#arr)">
    <path d="M250 145 H232"/><path d="M470 145 H488"/>
    <path d="M118 270 V306 H600 V274" stroke-dasharray="4 4"/>
  </g>
  <text x="360" y="322" text-anchor="middle" font-family="var(--f-mono)" font-size="11" fill="var(--ink-3)">fetch /api/* — repli sur le calcul local si le serveur est absent</text>
</svg>`;

export function render(root) {
  const swatches = [['--paper', 'Papier'], ['--paper-3', 'Feuille'], ['--ink', 'Encre'], ['--ink-2', 'Encre 2'], ['--ink-3', 'Encre 3'], ['--rule', 'Filet'], ['--accent', 'Outremer'], ['--ochre', 'Ocre'], ['--teal', 'Sarcelle'], ['--neg', 'Perte']];
  root.innerHTML = `
  <header class="wrap page-head">
    <p class="eyebrow">Colophon · fabrication</p>
    <h1 class="page-title">Une revue imprimée, <em>calculée à la volée</em>.</h1>
    <p class="page-intro">${frTypo('Pas de framework, pas de bibliothèque de graphiques, pas de dépendance : un moteur quantitatif, un compilateur TeX, deux moteurs de rendu et un serveur HTTP, écrits pour cette revue.')}</p>
  </header>
  <div class="wrap two-col">
    <div>
      <h2 class="section-label label">En chiffres</h2>
      <dl class="spec">
        <div><dt>Modèles</dt><dd>${MODELS.length} fiches, ${MODELS.length} laboratoires</dd></div>
        <div><dt>Algorithmes</dt><dd>${ALGORITHMS.length}, avec leur code</dd></div>
        <div><dt>Figures</dt><dd>${PATTERNS.length} motifs chartistes</dd></div>
        <div><dt>Crises</dt><dd>${CRISES.length}, de ${CRISES[0].year} à ${CRISES.at(-1).year}</dd></div>
        <div><dt>Lecture quotidienne</dt><dd>10 minutes au plus, à 220 mots par minute</dd></div>
        <div><dt>Dépendances</dt><dd>Aucune, côté serveur comme côté client</dd></div>
        <div><dt>Serveur</dt><dd id="srv">Vérification…</dd></div>
      </dl>
    </div>
    <div>
      <h2 class="section-label label">Architecture</h2>
      ${ARCH}
    </div>
  </div>
  <div class="wrap two-col">
    <div>
      <h2 class="section-label label">API publique</h2>
      <div>${ENDPOINTS.map(([v, p, d]) => `<div class="endpoint"><span class="verb">${v}</span><div><code>${esc(p)}</code><br><span style="color:var(--ink-2)">${esc(d)}</span></div></div>`).join('')}</div>
    </div>
    <div>
      <h2 class="section-label label">Console de pricing</h2>
      <form class="console" id="console">
        <div class="lab-grid" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px">
          ${[['S', 100], ['K', 105], ['T', 1], ['r', 0.03], ['sigma', 0.2]].map(([k, v]) => `<label class="field"><span class="field-head"><span>${k === 'sigma' ? 'σ' : k}</span></span><input class="mono" name="${k}" value="${v}" inputmode="decimal" style="width:100%;min-width:0;height:38px;padding:0 10px;border:1px solid var(--rule-strong);border-radius:4px;background:var(--paper);color:var(--ink)"></label>`).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div class="seg" role="group" aria-label="Méthode">${[['bs', 'Black-Scholes'], ['crr', 'Arbre 500 pas'], ['mc', 'Monte Carlo 10⁵']].map(([k, l], i) => `<button type="button" data-m="${k}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div>
          <button class="btn" type="submit" style="height:40px">Calculer</button>
        </div>
        <pre class="code" aria-live="polite"><code>…</code></pre>
      </form>
    </div>
  </div>
  <div class="wrap two-col">
    <div>
      <h2 class="section-label label">Caractères</h2>
      <div class="specimen"><span class="eyebrow">Bodoni Moda · titres</span><span style="font:400 2.6rem/1 var(--f-display);letter-spacing:-.03em">Martingale <em>& volatilité</em></span></div>
      <div class="specimen"><span class="eyebrow">Newsreader · lecture</span><span style="font:400 1.25rem/1.5 var(--f-text)">Un prix actualisé est une martingale sous la probabilité risque-neutre.</span></div>
      <div class="specimen"><span class="eyebrow">Geist · interface</span><span style="font:500 1rem/1.4 var(--f-ui)">Modèles · Algorithmes · Figures · Atlas</span></div>
      <div class="specimen"><span class="eyebrow">Geist Mono · données</span><span class="mono" style="font-size:1rem">σ = 20,00 % · Δ = 0,6368 · 10,4506 €</span></div>
    </div>
    <div>
      <h2 class="section-label label">Couleurs</h2>
      <div class="swatches">${swatches.map(([v, l]) => `<div class="swatch"><i style="background:var(${v})"></i><span>${l}</span><span data-var="${v}"></span></div>`).join('')}</div>
      <p class="disclaimer">${frTypo('Palette de données vérifiée pour les daltonismes et le contraste, en clair comme en sombre. Le gris n’est utilisé que pour les séries de référence.')}</p>
    </div>
  </div>`;
  document.title = 'Colophon · Martingale';

  const paintVars = () => { const cs = getComputedStyle(document.documentElement); for (const s of root.querySelectorAll('[data-var]')) s.textContent = cs.getPropertyValue(s.dataset.var).trim(); };
  paintVars();
  document.addEventListener('themechange', paintVars);

  serverOnline().then((on) => {
    const h = health();
    root.querySelector('#srv').textContent = on ? `En ligne depuis ${fmt((h?.uptimeSeconds ?? 0) / 60, 0)} min · ${h?.ingest?.papers ?? 0} dépôts arXiv en mémoire` : 'Version statique : tout est calculé dans votre navigateur';
  });

  const form = root.querySelector('#console'), out = form.querySelector('code');
  let method = 'bs';
  form.querySelector('.seg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    method = b.dataset.m;
    for (const x of form.querySelectorAll('.seg button')) x.setAttribute('aria-pressed', String(x === b));
  });
  const compute = async () => {
    const p = Object.fromEntries(['S', 'K', 'T', 'r', 'sigma'].map((k) => [k, parseFloat(String(form[k].value).replace(',', '.'))]));
    if (Object.values(p).some((v) => !Number.isFinite(v)) || p.S <= 0 || p.K <= 0 || p.T <= 0 || p.sigma <= 0) { out.textContent = '// Paramètres invalides : S, K, T et σ doivent être positifs.'; return; }
    const extra = method === 'crr' ? { steps: 500 } : method === 'mc' ? { n: 100000 } : {};
    out.textContent = '// calcul…';
    let res = await priceOnServer({ ...p, method, ...extra }), where = 'serveur';
    if (!res) {
      where = 'navigateur';
      const t0 = performance.now();
      const v = method === 'bs' ? Q.blackScholes(p) : method === 'crr' ? { price: Q.crr({ ...p, steps: 500 }).price } : (({ price, stderr }) => ({ price, stderr }))(Q.mcPrice({ ...p, n: 100000, checkpoints: 1 }));
      res = { input: { ...p, method }, ...v, computeMicros: Math.round((performance.now() - t0) * 1000) };
    }
    const show = Object.fromEntries(Object.entries(res).map(([k, v]) => [k, typeof v === 'number' && !Number.isInteger(v) ? +v.toFixed(6) : v]));
    const head = where === 'serveur' ? `// calculé par le serveur · GET /api/price?method=${method}` : '// calculé dans votre navigateur (version statique, même code que le serveur)';
    out.innerHTML = highlight(`${head}\n${JSON.stringify(show, null, 2)}`);
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); compute(); });
  compute();
  return { destroy: () => document.removeEventListener('themechange', paintVars) };
}
