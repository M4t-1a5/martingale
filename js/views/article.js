// Martingale — l’article d’un modèle : intuition, équation, mécanique, laboratoire, pratique, limites.

import { MODELS, CATEGORIES } from '../../shared/content/index.js';
import { tex, inlineTex } from '../../shared/tex.js';
import { modelMinutes } from '../../shared/calendar.js';
import { esc, frTypo, riseWords, icons } from '../util.js';
import { labMarkup, mountLab } from './lab.js';

export const prose = (s) => inlineTex(frTypo(s));
const paras = (arr, lede = false) => arr.map((p, i) => `<p${lede && i === 0 ? ' class="lede"' : ''}>${prose(p)}</p>`).join('');

const SECTIONS = [
  ['intuition', 'L’intuition'], ['equation', 'L’équation'], ['mecanique', 'La mécanique'], ['labo', 'Le laboratoire'],
  ['pratique', 'En pratique'], ['limites', 'Les limites'], ['retenir', 'À retenir'], ['papier', 'Le papier fondateur'],
];

export function articleMarkup(m, { headingLevel = 1, kicker } = {}) {
  const H = `h${headingLevel}`;
  const cat = CATEGORIES[m.category];
  const related = MODELS.filter((x) => x.category === m.category && x.slug !== m.slug).slice(0, 3);
  const label = (id, text) => `<h2 class="section-label label" id="s-${id}" data-sec="${id}">${text}</h2>`;
  const ext = (url, text) => (url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${text}</a>` : text);
  return `<article class="wrap article" data-article="${m.slug}">
    <aside class="article-aside" aria-label="Plan de l’article"><div>
      <p class="eyebrow">Plan</p>
      <ol class="toc">${SECTIONS.map(([id, t]) => `<li><a href="#s-${id}" data-target="s-${id}">${t}</a></li>`).join('')}</ol>
    </div></aside>
    <div class="article-body">
      <header class="article-head">
        <p class="eyebrow">${esc(kicker ?? `Modèle ${String(m.number).padStart(2, '0')} · ${cat.label}`)}</p>
        <${H} class="article-title">${riseWords(esc(m.title))}</${H}>
        <p class="article-dek">${prose(m.dek)}</p>
        <div class="byline"><span>${esc(m.authors)}, ${m.year}</span><span class="mono">${modelMinutes(m)} min de lecture</span></div>
      </header>
      ${label('intuition', 'L’intuition')}
      <div class="prose">${paras(m.intuition, true)}</div>
      ${label('equation', 'L’équation')}
      <div class="equation">
        <span class="eq-tag eyebrow">(1)</span>
        ${tex(m.equation.tex, { display: true })}
        <dl class="legend">${m.equation.legend.map(([s, d]) => `<div><dt>${tex(s, { display: false })}</dt><dd>${prose(d)}</dd></div>`).join('')}</dl>
      </div>
      ${label('mecanique', 'La mécanique')}
      <div class="prose">${paras(m.mechanics)}</div>
      ${label('labo', 'Le laboratoire')}
      ${labMarkup(m.lab.id, prose(m.lab.caption))}
      ${label('pratique', 'En pratique')}
      <div class="prose">${paras(m.practice)}</div>
      ${label('limites', 'Les limites')}
      <div class="prose">${paras(m.limits)}</div>
      ${label('retenir', 'À retenir')}
      <ol class="takeaways">${m.takeaways.map((t) => `<li><span>${prose(t)}</span></li>`).join('')}</ol>
      ${label('papier', 'Le papier fondateur')}
      <div class="citation">
        <span class="eyebrow">${esc(m.paper.authors)} · ${m.paper.year}</span>
        <span class="citation-title">${ext(m.paper.url, esc(m.paper.title))}</span>
        <span class="citation-meta">${esc(m.paper.journal)}</span>
      </div>
      ${m.further?.length ? `<ul class="further">${m.further.map((f) => `<li>${ext(f.url, prose(esc(f.text)))}</li>`).join('')}</ul>` : ''}
    </div>
    <aside class="article-notes" aria-label="Notes"><div>
      <div class="note"><strong>Famille</strong><span>${esc(cat.label)}</span></div>
      <div class="note"><strong>Publication</strong><span>${esc(m.paper.journal)}</span></div>
      ${related.length ? `<div class="note"><strong>Dans la même famille</strong>${related.map((r) => `<a href="#m-${r.slug}">${esc(r.title)}</a>`).join('')}</div>` : ''}
      <div class="note"><strong>Avertissement</strong><span>Exposé pédagogique, pas un conseil en investissement.</span></div>
    </div></aside>
  </article>`;
}

/** Active le laboratoire et le plan de lecture (lien actif, défilement doux). */
export function mountArticle(root) {
  const cleanups = [];
  for (const fig of root.querySelectorAll('figure.lab')) cleanups.push(mountLab(fig));
  const toc = root.querySelector('.toc');
  if (toc) {
    toc.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-target]');
      if (!a) return;
      e.preventDefault();
      document.getElementById(a.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const links = new Map([...toc.querySelectorAll('a')].map((a) => [a.dataset.target, a]));
    // Section active : la dernière dont le titre a franchi le tiers supérieur de l’écran.
    const heads = [...root.querySelectorAll('[data-sec]')];
    let raf = 0, active = null;
    const update = () => {
      raf = 0;
      const line = innerHeight * 0.35;
      let cur = null;
      for (const h of heads) if (h.getBoundingClientRect().top < line) cur = h.id;
      const art = root.querySelector('.article');
      if (art && art.getBoundingClientRect().bottom < line) cur = null;
      if (cur === active) return;
      active = cur;
      for (const [id, a] of links) a.classList.toggle('active', id === cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    cleanups.push(() => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); });
  }
  return () => cleanups.forEach((f) => f());
}

export { icons };
