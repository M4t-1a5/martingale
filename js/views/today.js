// Martingale — l’édition du jour : couverture en 3D, sommaire, article, revues, figure, et demain.

import { CATEGORIES, modelBySlug } from '../../shared/content/index.js';
import { shortDate, longDate, parisDate, BUDGET_MINUTES } from '../../shared/calendar.js';
import { getIssue, subscribe } from '../api.js';
import { Surface3D, COVERS } from '../charts/surface3d.js';
import { mountPattern } from '../charts/pattern.js';
import { esc, frTypo, riseWords, minutes, icons } from '../util.js';
import { articleMarkup, mountArticle, prose } from './article.js';

const ext = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>`;

export function paperMarkup(p, i = 0) {
  const kind = p.kind === 'classic' ? `Classique · ${p.year}` : `Dépôt récent · ${shortDate(p.date)}`;
  const models = (p.models ?? []).map(modelBySlug).filter(Boolean);
  return `<article class="paper tilt-in" style="--i:${i}">
    <div class="paper-kind"><span class="eyebrow">${kind}</span>${p.lang === 'en' ? '<span class="eyebrow">Résumé original</span>' : ''}</div>
    <h3>${ext(p.url, esc(p.title))}</h3>
    <p class="paper-authors">${esc(p.authors)} · ${esc(p.venue)}</p>
    <p>${prose(p.summary)}</p>
    ${p.why ? `<p class="why">${prose(p.why)}</p>` : ''}
    ${models.length ? `<div class="chips">${models.map((m) => `<a class="chip" href="#m-${m.slug}">${esc(m.title)}</a>`).join('')}</div>` : ''}
  </article>`;
}

export function pressMarkup(p) {
  return `<article class="press-item">
    <div><p class="eyebrow" style="margin:0 0 6px">${esc(p.section)}</p><p class="eyebrow" style="margin:0">${shortDate(p.date)}</p></div>
    <div><h3>${frTypo(esc(p.title))}</h3><p>${prose(p.text)}</p></div>
    <div class="press-sources"><span class="label">Sources</span>${p.sources.map((s) => ext(s.url, `${esc(s.name)} ↗`)).join('')}</div>
  </article>`;
}

export async function load({ date } = {}) {
  return getIssue(date);
}

export function render(root, params, issue) {
  const m = issue.model;
  const cat = CATEGORIES[m.category];
  const cover = COVERS[m.category] ?? COVERS.volatilite;
  const b = issue.budget;
  const isToday = issue.date === parisDate();
  const parts = [['model', 'Le modèle'], ['science', 'Revue scientifique'], ['press', 'Revue de presse'], ['figure', 'La figure']].filter(([k]) => b[k] > 0);
  const titleWords = esc(m.title).split(' ');
  const coverTitle = titleWords.length > 1 ? `${titleWords.slice(0, -1).join(' ')} <em>${titleWords.at(-1)}</em>` : `<em>${titleWords[0]}</em>`;

  root.innerHTML = `
  <section class="cover" aria-labelledby="cover-title">
    <div class="cover-numeral" aria-hidden="true">${issue.number}</div>
    <div class="wrap cover-grid">
      <div class="cover-text">
        <div class="cover-meta"><span class="eyebrow">Édition n° ${issue.number}</span><span class="dot"></span><span class="eyebrow">${esc(issue.label)}</span>${isToday ? '' : '<span class="dot"></span><span class="eyebrow">Archive</span>'}</div>
        <p class="cover-kicker">Le modèle du jour · ${esc(cat.label)} · ${m.year}</p>
        <h1 class="cover-title" id="cover-title">${riseWords(coverTitle)}</h1>
        <p class="cover-dek">${prose(m.dek)}</p>
        <div class="cover-actions">
          <a class="btn" href="#m-${m.slug}" data-scroll="lecture">Commencer la lecture ${icons.arrow}</a>
          <div class="budget" aria-label="Temps de lecture : ${minutes(b.total)} sur ${BUDGET_MINUTES}">
            <div class="budget-head"><span class="label">Lecture du jour</span><span class="budget-total">${minutes(b.total)} <span style="color:var(--ink-3)">/ ${BUDGET_MINUTES} min</span></span></div>
            <div class="budget-bar">${parts.map(([k]) => `<span style="width:${(b[k] / BUDGET_MINUTES) * 100}%"></span>`).join('')}<span class="rest"></span></div>
            <div class="budget-legend">${parts.map(([k, l], i) => `<span><i style="background:var(${['--accent', '--teal', '--ochre', '--ink-3'][i]})"></i>${l}</span>`).join('')}</div>
          </div>
        </div>
      </div>
      <div class="cover-visual">
        <canvas aria-label="${esc(cover.caption)}. Faites glisser pour tourner la surface."></canvas>
        <div class="cover-caption"><span class="eyebrow">${esc(cover.caption)}</span><span class="cover-readout" aria-live="off"></span></div>
      </div>
    </div>
  </section>

  <nav class="wrap contents" aria-label="Sommaire de l’édition">
    ${[['lecture', 'Le modèle', m.title, b.model], ['science', 'Revue scientifique', `${issue.science.length} articles`, b.science], ['presse', 'Revue de presse', `${issue.press.length} brèves`, b.press], ...(issue.figure ? [['figure', 'La figure du jour', issue.figure.name, b.figure]] : [])]
      .map(([id, k, t, min]) => `<a href="#aujourdhui" data-scroll="${id}"><span class="label">${k}</span><span class="contents-title">${esc(t)}</span><span class="contents-min">${minutes(min)}</span></a>`).join('')}
  </nav>

  <div id="lecture">${articleMarkup(m, { headingLevel: 2, kicker: `Modèle du jour · ${cat.label}` })}</div>

  <section class="wrap band" id="science" aria-labelledby="science-title">
    <div class="band-head"><h2 class="band-title" id="science-title">La revue <em>scientifique</em></h2>
      <p class="band-intro">Un dépôt récent pris dans les listes arXiv de finance quantitative, et un classique qui l’éclaire. Les liens mènent aux textes originaux.</p></div>
    <div class="papers">${issue.science.map(paperMarkup).join('')}</div>
  </section>

  <section class="wrap band" id="presse" aria-labelledby="press-title">
    <div class="band-head"><h2 class="band-title" id="press-title">La revue <em>de presse</em></h2>
      <p class="band-intro">${issue.pressIsArchive ? 'Les dernières brèves disponibles dans nos archives, datées.' : 'L’essentiel des marchés, en trois brèves sourcées.'}</p></div>
    <div class="press">${issue.press.map(pressMarkup).join('')}</div>
    <p class="disclaimer">Synthèse de sources publiques datées ; les chiffres sont ceux rapportés par les sources citées à la date indiquée. Revue pédagogique : rien ici ne constitue un conseil en investissement.</p>
  </section>

  ${issue.figure ? `<section class="wrap band" id="figure" aria-labelledby="figure-title">
    <div class="figure-day">
      <div class="figure-canvas"><canvas aria-label="Figure : ${esc(issue.figure.name)}"></canvas></div>
      <div>
        <p class="eyebrow">La figure du jour · ${esc(issue.figure.family)}</p>
        <h2 class="band-title" id="figure-title" style="margin:10px 0 18px">${esc(issue.figure.name)}</h2>
        <div class="prose"><p>${prose(issue.figure.read)}</p><p style="color:var(--ink-2)"><em>Ce qu’en dit la recherche.</em> ${prose(issue.figure.research)}</p></div>
        <a class="btn ghost" href="#figures">Les douze figures ${icons.arrow}</a>
      </div>
    </div>
  </section>` : ''}

  <section class="wrap tomorrow" aria-labelledby="tomorrow-title">
    <div><p class="eyebrow">Demain · ${esc(longDate(issue.tomorrow.date))}</p>
      <h2 class="tomorrow-title" id="tomorrow-title">${riseWords(`Demain, <em>${esc(issue.tomorrow.title)}</em>.`)}</h2></div>
    <div class="subscribe">
      <label class="label" for="sub-email">Recevoir l’édition chaque matin à 6 h</label>
      <form novalidate><input id="sub-email" type="email" name="email" autocomplete="email" placeholder="vous@exemple.fr" required><button class="btn" type="submit">S’abonner</button></form>
      <p class="form-msg" role="status"></p>
    </div>
  </section>`;

  document.title = issue.date === parisDate() ? 'Martingale' : `Édition du ${shortDate(issue.date)} · Martingale`;
  const cleanups = [mountArticle(root)];

  // Couverture 3D
  const canvas = root.querySelector('.cover-visual canvas');
  const readout = root.querySelector('.cover-readout');
  const s3d = new Surface3D(canvas, { surface: cover, onReadout: (txt) => { readout.textContent = txt; } });
  cleanups.push(() => s3d.destroy());

  // Figure du jour
  const fig = root.querySelector('.figure-day canvas');
  if (fig) cleanups.push(mountPattern(fig, issue.figure, { detail: true }));

  // Sommaire et bouton : défilement doux sans changer de route
  root.addEventListener('click', (e) => {
    const a = e.target.closest('[data-scroll]');
    if (!a) return;
    e.preventDefault();
    document.getElementById(a.dataset.scroll)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Abonnement
  const form = root.querySelector('.subscribe form'), msg = root.querySelector('.form-msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    msg.className = 'form-msg';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'Cette adresse ne semble pas valide.'; msg.classList.add('err'); form.email.focus(); return; }
    msg.textContent = 'Envoi…';
    const res = await subscribe(email);
    msg.textContent = res.message;
    msg.classList.add(res.ok ? 'ok' : 'err');
    if (res.ok) form.reset();
  });

  return { destroy: () => cleanups.forEach((f) => f()) };
}

