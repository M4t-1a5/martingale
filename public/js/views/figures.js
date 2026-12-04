// Martingale — les figures de marché : une galerie animée et une fiche détaillée en surimpression.

import { PATTERNS, PATTERN_SOURCES } from '../../shared/content/index.js';
import { mountPattern } from '../charts/pattern.js';
import { esc, frTypo, icons } from '../util.js';
import { prose } from './article.js';

export function render(root, params) {
  root.innerHTML = `
  <header class="wrap page-head">
    <p class="eyebrow">Figures de marché · ${PATTERNS.length} motifs</p>
    <h1 class="page-title">Ce que voient les chartistes, <em>ce qu’en dit la recherche</em>.</h1>
    <p class="page-intro">${frTypo('Têtes et épaules, triangles, croisements de moyennes : les motifs que guettent les traders depuis un siècle. Chacun est dessiné ici à partir de points clés, puis confronté aux études qui l’ont testé.')}</p>
  </header>
  <div class="wrap">
    <div class="figures">
      ${PATTERNS.map((p, i) => `<button class="figure-card tilt-in" type="button" style="--i:${i % 6}" data-slug="${p.slug}" aria-haspopup="dialog">
        <div class="figure-canvas"><canvas aria-hidden="true"></canvas></div>
        <div><span class="eyebrow">${esc(p.family)}</span><h3>${esc(p.name)}</h3></div>
      </button>`).join('')}
    </div>
    <ul class="sources" aria-label="Sources">
      <li class="label">Sources académiques</li>
      ${PATTERN_SOURCES.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.text)}</a></li>`).join('')}
    </ul>
  </div>`;
  document.title = 'Figures de marché · Martingale';

  const cleanups = [...root.querySelectorAll('.figure-card')].map((b) => mountPattern(b.querySelector('canvas'), PATTERNS.find((p) => p.slug === b.dataset.slug)));
  let sheet = null, opener = null;

  const close = (fromRoute = false) => {
    if (!sheet) return;
    sheet.cleanup(); sheet.el.remove(); sheet = null;
    document.removeEventListener('keydown', onKey);
    opener?.focus();
    if (!fromRoute && location.hash !== '#figures') history.replaceState(null, '', '#figures');
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab' && sheet) {
      const f = [...sheet.el.querySelectorAll('button, a[href]')];
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  };
  const open = (slug) => {
    const p = PATTERNS.find((x) => x.slug === slug);
    if (!p) return close(true);
    if (sheet) close(true);
    opener = root.querySelector(`.figure-card[data-slug="${CSS.escape(slug)}"]`);
    const el = document.createElement('div');
    el.className = 'sheet-backdrop';
    el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet-head"><div><span class="eyebrow">${esc(p.family)}</span><h2 id="sheet-title">${esc(p.name)}</h2></div>
        <button class="icon-btn" type="button" data-close aria-label="Fermer">${icons.close}</button></div>
      <div class="sheet-body">
        <div class="figure-canvas"><canvas aria-label="Figure : ${esc(p.name)}"></canvas></div>
        <div><p class="label">Lecture</p><p>${prose(p.read)}</p><p class="label">Ce qu’en dit la recherche</p><p>${prose(p.research)}</p></div>
      </div>
    </div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('[data-close]')) close(); });
    document.body.append(el);
    sheet = { el, cleanup: mountPattern(el.querySelector('canvas'), p, { detail: true }) };
    document.addEventListener('keydown', onKey);
    el.querySelector('[data-close]').focus();
  };

  root.addEventListener('click', (e) => {
    const card = e.target.closest('.figure-card');
    if (!card) return;
    history.pushState(null, '', `#f-${card.dataset.slug}`);
    open(card.dataset.slug);
  });
  if (params.slug) open(params.slug);
  return {
    update: (p) => (p.slug ? open(p.slug) : close(true)),
    destroy: () => { close(true); cleanups.forEach((f) => f()); },
  };
}
