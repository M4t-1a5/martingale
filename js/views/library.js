// Martingale — la bibliothèque : tous les modèles, en cartes inclinables ou en calendrier de parution.

import { MODELS, CATEGORIES } from '../../shared/content/index.js';
import { schedule, parisDate, shortDate, modelMinutes } from '../../shared/calendar.js';
import { esc, tilt, frTypo } from '../util.js';
import { prose } from './article.js';

let remembered = { cat: 'all', mode: 'cards' };

export function render(root) {
  const today = parisDate();
  const todaySlug = schedule(today, 1)[0].slug;
  const cal = schedule(today, MODELS.length);
  const cats = Object.entries(CATEGORIES).filter(([k]) => MODELS.some((m) => m.category === k));

  root.innerHTML = `
  <header class="wrap page-head">
    <p class="eyebrow">La bibliothèque · ${MODELS.length} modèles</p>
    <h1 class="page-title">Soixante-dix ans de finance <em>quantitative</em>.</h1>
    <p class="page-intro">${frTypo('Chaque fiche se lit en moins de dix minutes : l’intuition, l’équation, un laboratoire interactif, ses usages et ses limites. Un modèle paraît chaque jour dans l’édition ; tous restent consultables ici.')}</p>
  </header>
  <div class="wrap">
    <div class="toolbar">
      <div class="chips" role="group" aria-label="Filtrer par famille">
        <button class="chip" type="button" data-cat="all" aria-pressed="false">Tout</button>
        ${cats.map(([k, c]) => `<button class="chip" type="button" data-cat="${k}" aria-pressed="false">${esc(c.short)}</button>`).join('')}
      </div>
      <div class="seg" role="group" aria-label="Affichage">
        <button type="button" data-mode="cards" aria-pressed="false">Cartes</button>
        <button type="button" data-mode="calendar" aria-pressed="false">Calendrier</button>
      </div>
    </div>
    <div class="cards" data-view="cards">
      ${MODELS.map((m, i) => `<a class="card tilt-in${m.slug === todaySlug ? ' is-today' : ''}" style="--i:${i % 9}" href="#m-${m.slug}" data-cat="${m.category}">
        <div class="card-top"><span class="eyebrow">N° ${String(m.number).padStart(2, '0')}</span><span class="eyebrow card-flag">${m.slug === todaySlug ? 'Aujourd’hui' : esc(CATEGORIES[m.category].short)}</span></div>
        <h2>${esc(m.title)}</h2>
        <p>${prose(m.dek)}</p>
        <div class="card-foot"><span class="eyebrow">${m.year} · ${esc(m.authors.split(/[,;(]/)[0].trim())}</span><span class="eyebrow">${modelMinutes(m)} min</span></div>
      </a>`).join('')}
    </div>
    <ol class="calendar" data-view="calendar" hidden>
      ${cal.map((d) => `<li class="${d.date === today ? 'today' : ''}" data-cat="${d.category}">
        <span class="eyebrow">${d.date === today ? 'Aujourd’hui' : shortDate(d.date)} · n° ${d.number}</span>
        <a href="#m-${d.slug}">${esc(d.title)}</a>
        <span class="eyebrow">${esc(CATEGORIES[d.category].short)}</span>
      </li>`).join('')}
    </ol>
  </div>`;
  document.title = 'La bibliothèque · Martingale';

  const cards = root.querySelector('[data-view="cards"]'), calendar = root.querySelector('[data-view="calendar"]');
  for (const c of cards.children) tilt(c);
  const apply = () => {
    for (const b of root.querySelectorAll('[data-cat].chip')) b.setAttribute('aria-pressed', String(b.dataset.cat === remembered.cat));
    for (const b of root.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', String(b.dataset.mode === remembered.mode));
    for (const el of [...cards.children, ...calendar.children]) el.hidden = remembered.cat !== 'all' && el.dataset.cat !== remembered.cat;
    cards.hidden = remembered.mode !== 'cards';
    calendar.hidden = remembered.mode !== 'calendar';
  };
  root.querySelector('.toolbar').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.cat) remembered.cat = b.dataset.cat;
    if (b.dataset.mode) remembered.mode = b.dataset.mode;
    apply();
  });
  apply();
  return {};
}
