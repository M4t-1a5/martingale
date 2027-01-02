// Martingale — la revue complète : dépôts récents, classiques et presse, filtrables.

import { SCIENCE_RECENT, SCIENCE_CLASSICS, PRESS } from '../../shared/content/index.js';
import { serverOnline } from '../api.js';
import { frTypo } from '../util.js';
import { paperMarkup, pressMarkup } from './today.js';

let filter = 'all';

export async function load() {
  // Avec le serveur, on ajoute les dépôts arXiv ingérés dans les dernières 48 heures.
  if (!(await serverOnline())) return { fresh: [] };
  try {
    const res = await fetch('api/reviews', { headers: { Accept: 'application/json' } });
    const body = await res.json();
    const known = new Set(SCIENCE_RECENT.map((x) => x.id));
    return { fresh: (body.recent ?? []).filter((x) => !known.has(x.id)).slice(0, 6) };
  } catch { return { fresh: [] }; }
}

export function render(root, params, data = { fresh: [] }) {
  const recent = [...data.fresh, ...SCIENCE_RECENT];
  const press = [...PRESS].sort((a, b) => b.date.localeCompare(a.date));
  root.innerHTML = `
  <header class="wrap page-head">
    <p class="eyebrow">La revue · science et presse</p>
    <h1 class="page-title">Lire la recherche <em>au moment où elle s’écrit</em>.</h1>
    <p class="page-intro">${frTypo('Les dépôts arXiv de finance quantitative, les articles fondateurs qui les éclairent, et une revue de presse sourcée. Chaque jour, l’édition en retient trois minutes.')}</p>
  </header>
  <div class="wrap">
    <div class="toolbar">
      <div class="chips" role="group" aria-label="Filtrer">
        ${[['all', 'Tout'], ['recent', 'Dépôts récents'], ['classic', 'Classiques'], ['press', 'Presse']].map(([k, l]) => `<button class="chip" type="button" data-f="${k}" aria-pressed="false">${l}</button>`).join('')}
      </div>
      <span class="eyebrow">${recent.length} dépôts · ${SCIENCE_CLASSICS.length} classiques · ${press.length} brèves</span>
    </div>
    <section data-group="recent" aria-label="Dépôts récents"><h2 class="section-label label">Dépôts récents</h2><div class="papers">${recent.map(paperMarkup).join('')}</div></section>
    <section data-group="classic" aria-label="Classiques"><h2 class="section-label label" style="margin-top:56px">Les classiques</h2><div class="papers">${SCIENCE_CLASSICS.map(paperMarkup).join('')}</div></section>
    <section data-group="press" aria-label="Presse" style="padding-bottom:64px"><h2 class="section-label label" style="margin-top:56px">Revue de presse</h2><div class="press">${press.map(pressMarkup).join('')}</div>
      <p class="disclaimer">Synthèse de sources publiques datées ; les chiffres sont ceux rapportés par les sources citées. Rien ici ne constitue un conseil en investissement.</p></section>
  </div>`;
  document.title = 'La revue · Martingale';
  const apply = () => {
    for (const b of root.querySelectorAll('[data-f]')) b.setAttribute('aria-pressed', String(b.dataset.f === filter));
    for (const s of root.querySelectorAll('[data-group]')) s.hidden = filter !== 'all' && s.dataset.group !== filter;
  };
  root.querySelector('.chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-f]');
    if (b) { filter = b.dataset.f; apply(); }
  });
  apply();
  return {};
}
