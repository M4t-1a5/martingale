// Martingale — les algorithmes : un accordéon, un glyphe génératif et le code de chaque méthode.

import { ALGORITHMS } from '../../shared/content/index.js';
import { mountGlyph } from '../charts/glyphs.js';
import { esc, highlight, frTypo, reducedMotion } from '../util.js';
import { prose } from './article.js';

export function render(root, params) {
  root.innerHTML = `
  <header class="wrap page-head">
    <p class="eyebrow">Algorithmes · ${ALGORITHMS.length} méthodes</p>
    <h1 class="page-title">Les machines <em>derrière</em> les prix.</h1>
    <p class="page-intro">${frTypo('Simuler, échantillonner, inverser, optimiser, exécuter : douze algorithmes qui tournent chaque jour dans les salles de marché, avec leur histoire et une implémentation lisible en JavaScript.')}</p>
  </header>
  <div class="wrap">
    <ol class="algos">
      ${ALGORITHMS.map((a) => `<li class="algo" data-slug="${a.slug}" data-open="false">
        <button class="algo-row" type="button" aria-expanded="false" aria-controls="ad-${a.slug}">
          <span class="eyebrow">${a.year ?? '—'}</span>
          <span class="algo-name">${esc(a.name)}</span>
          <span class="algo-field label">${esc(a.field)}</span>
          <span class="algo-glyph" aria-hidden="true"><canvas data-glyph="${a.glyph}"></canvas></span>
          <span class="algo-toggle" aria-hidden="true"></span>
        </button>
        <div class="algo-detail" id="ad-${a.slug}" role="region" aria-label="${esc(a.name)}"><div>
          <div class="algo-body">
            <div>
              <p>${prose(a.summary)}</p>
              <p class="why">${prose(a.why)}</p>
              <p class="eyebrow">${esc(a.authors)}</p>
            </div>
            <div>
              <pre class="code" tabindex="0"><code>${highlight(a.code)}</code></pre>
              <div class="code-meta"><span class="eyebrow">Complexité : ${esc(a.complexity)}</span><button class="chip" type="button" data-copy="${a.slug}">Copier le code</button></div>
            </div>
          </div>
        </div></div>
      </li>`).join('')}
    </ol>
  </div>`;
  document.title = 'Algorithmes · Martingale';

  const cleanups = [...root.querySelectorAll('canvas[data-glyph]')].map((c) => mountGlyph(c, c.dataset.glyph));
  const toggle = (li, open = li.dataset.open !== 'true') => {
    li.dataset.open = String(open);
    li.querySelector('.algo-row').setAttribute('aria-expanded', String(open));
  };
  root.addEventListener('click', async (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      const a = ALGORITHMS.find((x) => x.slug === copy.dataset.copy);
      try { await navigator.clipboard.writeText(a.code); copy.textContent = 'Copié'; }
      catch { copy.textContent = 'Copie impossible'; }
      setTimeout(() => { copy.textContent = 'Copier le code'; }, 1600);
      return;
    }
    const row = e.target.closest('.algo-row');
    if (row) toggle(row.closest('.algo'));
  });
  const focus = (slug) => {
    const li = slug && root.querySelector(`.algo[data-slug="${CSS.escape(slug)}"]`);
    if (!li) return;
    toggle(li, true);
    setTimeout(() => li.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' }), 60);
  };
  focus(params.slug);
  return { update: (p) => focus(p.slug), destroy: () => cleanups.forEach((f) => f()) };
}
