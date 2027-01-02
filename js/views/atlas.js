// Martingale — l’atlas : huit fondamentaux manipulables, puis un tunnel 3D à travers quatre siècles de crises.

import { FUNDAMENTALS, CRISES, CRISIS_SOURCES } from '../../shared/content/index.js';
import { tex } from '../../shared/tex.js';
import * as Q from '../../shared/quant.js';
import { Plot, xsOf } from '../charts/plot.js';
import { esc, fmt, pct, frTypo, reducedMotion, onVisible } from '../util.js';
import { prose } from './article.js';

const F = (d) => (v) => fmt(v, d);
const P = (d) => (v) => pct(v, d);

// Une mini-visualisation par fondamental : un curseur, un graphique, une phrase calculée.
const MINI = {
  compound: {
    control: { label: 'Taux annuel', min: 0.01, max: 0.12, step: 0.005, value: 0.07, format: P(1) },
    render(r) {
      const xs = xsOf(41, 0, 40);
      return {
        spec: { panes: [{ x: { label: 'Années', format: F(0) }, y: { label: 'Capital (base 100)', format: F(0), min: 0 }, layers: [
          { type: 'line', xs, ys: Array.from(xs, (t) => 100 * (1 + r * t)), color: 'ink3', dash: true, width: 1.5, label: 'Intérêts simples', format: F(0) },
          { type: 'area', xs, ys: Array.from(xs, (t) => 100 * (1 + r) ** t), color: 'accent', label: 'Intérêts composés', fillAlpha: 0.12, format: F(0) },
        ] }] },
        note: `Doublement en ${fmt(Math.log(2) / Math.log(1 + r), 1)} ans (règle de 72 : ${fmt(72 / (r * 100), 1)}).`,
      };
    },
  },
  discount: {
    control: { label: 'Taux d’actualisation', min: 0, max: 0.15, step: 0.005, value: 0.05, format: P(1) },
    render(r) {
      const bins = Array.from({ length: 10 }, (_, k) => [
        { x0: k + 0.55, x1: k + 1, y: 100, color: 'ink3', alpha: 0.35 },
        { x0: k + 1, x1: k + 1.45, y: 100 / (1 + r) ** (k + 1), color: 'accent' },
      ]).flat();
      const pv = bins.filter((b) => b.color === 'accent').reduce((s, b) => s + b.y, 0);
      return {
        spec: { panes: [{ x: { label: 'Année du flux', min: 0.4, max: 10.6, ticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], format: F(0) }, y: { label: 'Valeur (€)', format: F(0) }, layers: [
          { type: 'bars', bins, color: 'accent', tooltip: (b) => `${b.color === 'accent' ? 'Valeur actuelle' : 'Flux nominal'} : ${fmt(b.y, 1)} €` },
        ] }] },
        note: `Dix flux de 100 € valent ${fmt(pv, 0)} € aujourd’hui.`,
      };
    },
  },
  bond: {
    control: { label: 'Taux de marché', min: 0.005, max: 0.1, step: 0.0025, value: 0.04, format: P(2) },
    render(y0) {
      const price = (y) => { let p = 0; for (let t = 1; t <= 10; t++) p += 4 / (1 + y) ** t; return p + 100 / (1 + y) ** 10; };
      const p0 = price(y0), h = 1e-4;
      const dmod = -(price(y0 + h) - price(y0 - h)) / (2 * h) / p0;
      const conv = (price(y0 + h) - 2 * p0 + price(y0 - h)) / (h * h) / p0;
      const xs = xsOf(80, 0, 0.12);
      return {
        spec: { panes: [{ x: { label: 'Taux', name: 'y', format: P(0) }, y: { label: 'Prix, obligation 10 ans coupon 4 %', format: F(0) }, layers: [
          { type: 'line', xs, ys: Array.from(xs, price), color: 'accent', label: 'Prix', format: F(1) },
          { type: 'line', xs, ys: Array.from(xs, (y) => p0 * (1 - dmod * (y - y0))), color: 'ink3', dash: true, width: 1.4, label: 'Approximation par la duration', format: F(1) },
          { type: 'marker', x: y0, y: p0, color: 'accent', r: 4 },
        ] }] },
        note: `Prix ${fmt(p0, 2)} · duration modifiée ${fmt(dmod, 2)} · convexité ${fmt(conv, 0)}.`,
      };
    },
  },
  gordon: {
    control: { label: 'Croissance du dividende g', min: 0, max: 0.075, step: 0.0025, value: 0.03, format: P(2) },
    render(g) {
      const r = 0.08, xs = xsOf(80, 0, 0.075);
      return {
        spec: { panes: [{ x: { label: 'Croissance g (r = 8 %)', name: 'g', format: P(1) }, y: { label: 'Prix pour un dividende de 1 €', format: F(0), min: 0, max: 210 }, layers: [
          { type: 'area', xs, ys: Array.from(xs, (x) => 1 / (r - x)), color: 'accent', label: 'Prix', fillAlpha: 0.1, format: F(1) },
          { type: 'marker', x: g, y: 1 / (r - g), color: 'accent', r: 4 },
        ] }] },
        note: `Prix : ${fmt(1 / (r - g), 1)} €, soit ${fmt(1 / (r - g), 0)} fois le dividende.`,
      };
    },
  },
  parity: {
    control: { label: 'Volatilité', min: 0.05, max: 0.8, step: 0.01, value: 0.25, format: P(0) },
    render(sigma) {
      const K = 100, T = 1, r = 0.03, xs = xsOf(100, 50, 150);
      const c = Array.from(xs, (S) => Q.blackScholes({ S, K, T, r, sigma }).price);
      const p = Array.from(xs, (S) => Q.blackScholes({ S, K, T, r, sigma, type: 'put' }).price);
      return {
        spec: { panes: [{ x: { label: 'Prix de l’action', name: 'S', format: F(0) }, y: { label: 'Valeur', format: F(0) }, layers: [
          { type: 'line', xs, ys: c, color: 'accent', label: 'Call', format: F(2) },
          { type: 'line', xs, ys: p, color: 'ochre', label: 'Put', format: F(2) },
          { type: 'line', xs, ys: Array.from(xs, (S, i) => c[i] - p[i]), color: 'ink', width: 1.5, dash: true, label: 'Call − put', format: F(2) },
        ] }] },
        note: `À S = 100 : C − P = ${fmt(Q.blackScholes({ S: 100, K, T, r, sigma }).price - Q.blackScholes({ S: 100, K, T, r, sigma, type: 'put' }).price, 2)}, quelle que soit la volatilité.`,
      };
    },
  },
  diversification: {
    control: { label: 'Corrélation moyenne ρ', min: 0, max: 0.9, step: 0.05, value: 0.3, format: F(2) },
    render(rho) {
      const s = 0.3, ns = Array.from({ length: 50 }, (_, i) => i + 1);
      return {
        spec: { panes: [{ x: { label: 'Nombre de titres', name: 'n', format: F(0) }, y: { label: 'Volatilité du portefeuille', format: P(0), min: 0, max: 0.32 }, layers: [
          { type: 'line', xs: ns, ys: ns.map((n) => s * Math.sqrt(1 / n + (1 - 1 / n) * rho)), color: 'accent', label: 'Volatilité', format: P(1) },
          { type: 'hline', y: s * Math.sqrt(rho), color: 'ink2', label: 'Risque de marché, non diversifiable' },
        ] }] },
        note: `Plancher : ${pct(s * Math.sqrt(rho), 1)} ; à 30 titres : ${pct(s * Math.sqrt(1 / 30 + (29 / 30) * rho), 1)}.`,
      };
    },
  },
  'random-walk': {
    control: { label: 'Volatilité annuelle', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: P(0) },
    render(sigma) {
      const paths = Q.gbmPaths({ S0: 100, mu: 0, sigma, T: 1, steps: 120, n: 24, seed: 5 });
      const xs = xsOf(121, 0, 1);
      return {
        spec: { panes: [{ x: { label: 'Temps (années)', format: F(1) }, y: { label: 'Prix', format: F(0) }, layers: [
          { type: 'lines', series: paths.map((p) => ({ xs, ys: p })), color: 'ink2', width: 1, alpha: 0.3 },
          { type: 'line', xs, ys: Array.from(xs, (t) => 100 * Math.exp(1.96 * sigma * Math.sqrt(t))), color: 'accent', dash: true, width: 1.5, label: 'Enveloppe à 95 %', format: F(0) },
          { type: 'line', xs, ys: Array.from(xs, (t) => 100 * Math.exp(-1.96 * sigma * Math.sqrt(t))), color: 'accent', dash: true, width: 1.5, label: 'Enveloppe basse', legend: false, format: F(0) },
        ] }] },
        note: `L’incertitude croît comme √t : ±${pct(1.96 * sigma * Math.sqrt(0.25), 0)} à trois mois, ±${pct(1.96 * sigma, 0)} à un an.`,
      };
    },
  },
  prospect: {
    control: { label: 'Aversion aux pertes λ', min: 1, max: 3.5, step: 0.05, value: 2.25, format: F(2) },
    render(lambda) {
      const a = 0.88, xs = xsOf(161, -100, 100);
      const v = (x) => (x >= 0 ? x ** a : -lambda * (-x) ** a);
      return {
        spec: { panes: [{ x: { label: 'Gain ou perte (€)', name: 'x', format: F(0) }, y: { label: 'Valeur ressentie', format: F(0) }, layers: [
          { type: 'hline', y: 0, color: 'rule', dash: false }, { type: 'vline', x: 0, color: 'rule', dash: false },
          { type: 'line', xs, ys: Array.from(xs, (x) => x), color: 'ink3', dash: true, width: 1.4, label: 'Neutre au risque', format: F(1) },
          { type: 'line', xs, ys: Array.from(xs, v), color: 'accent', label: 'Kahneman-Tversky', format: F(1) },
        ] }] },
        note: `Une perte de 100 € pèse autant qu’un gain de ${fmt((lambda * 100 ** a) ** (1 / a), 0)} €.`,
      };
    },
  },
};

export function render(root, params) {
  const year = params.year ? +params.year : null;
  root.innerHTML = `
  <header class="wrap page-head">
    <p class="eyebrow">Atlas · fondamentaux et crises</p>
    <h1 class="page-title">La finance, <em>de la tulipe</em> à l’algorithme.</h1>
    <p class="page-intro">${frTypo('Huit idées qui fondent toute la finance, à manipuler du bout des doigts. Puis seize crises, de 1637 à 2023, à traverser en profondeur : faites défiler la page.')}</p>
  </header>
  <section class="wrap" aria-labelledby="fund-title">
    <h2 class="section-label label" id="fund-title">Les fondamentaux</h2>
    <div class="fundamentals">
      ${FUNDAMENTALS.map((f) => {
        const c = MINI[f.viz].control;
        return `<article class="fund" data-slug="${f.slug}" data-viz="${f.viz}">
          <h3>${esc(f.title)}</h3>
          <div class="formula">${tex(f.formula, { display: true })}</div>
          <div class="mini"></div>
          <label class="field"><span class="field-head"><span>${esc(c.label)}</span><output></output></span>
            <input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>
          <p class="mono" style="font-size:.8125rem;color:var(--ink)" data-note></p>
          <p>${prose(f.text)}</p>
        </article>`;
      }).join('')}
    </div>
  </section>
  <section aria-labelledby="crisis-title">
    <div class="wrap"><h2 class="section-label label" id="crisis-title" style="margin-top:72px">Quatre siècles de crises</h2></div>
    <div class="tunnel" style="height:${CRISES.length * 62 + 40}vh">
      <div class="tunnel-stage">
        <div class="tunnel-year" aria-hidden="true"></div>
        <div class="tunnel-world">
          ${CRISES.map((c, i) => `<article class="crisis" data-i="${i}" data-year="${c.year}">
            <span class="eyebrow">${esc(c.date)} · ${esc(c.place)}</span>
            <h3>${esc(c.title)}</h3>
            <div class="crisis-figure"><b>${esc(c.figure)}</b><span>${esc(c.figureLabel)}</span></div>
            <p>${prose(c.text)}</p>
          </article>`).join('')}
        </div>
        <nav class="tunnel-rail" aria-label="Aller à une crise">${CRISES.map((c, i) => `<button type="button" data-i="${i}">${c.year}</button>`).join('')}</nav>
        <p class="tunnel-hint eyebrow">Faites défiler · ${CRISES.length} crises</p>
      </div>
    </div>
    <ol class="wrap crisis-list" hidden>
      ${CRISES.map((c) => `<li data-year="${c.year}"><span class="eyebrow">${c.year}</span><div><h3>${esc(c.title)}</h3>
        <div class="crisis-figure"><b>${esc(c.figure)}</b><span>${esc(c.figureLabel)}</span></div><p>${prose(c.text)}</p></div></li>`).join('')}
    </ol>
    <ul class="wrap sources" aria-label="Sources">
      <li class="label">Sources</li>
      ${CRISIS_SOURCES.map((s) => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.text)}</a>` : esc(s.text)}</li>`).join('')}
    </ul>
  </section>`;
  document.title = 'Atlas · Martingale';

  const cleanups = [];
  // Fondamentaux
  for (const card of root.querySelectorAll('.fund')) {
    const mini = MINI[card.dataset.viz];
    const plot = new Plot(card.querySelector('.mini'), { height: 200, ariaLabel: card.querySelector('h3').textContent });
    const input = card.querySelector('input'), out = card.querySelector('output'), note = card.querySelector('[data-note]');
    let first = true;
    const run = () => {
      const v = +input.value, c = mini.control;
      input.style.setProperty('--fill', `${((v - c.min) / (c.max - c.min)) * 100}%`);
      out.textContent = c.format(v); input.setAttribute('aria-valuetext', c.format(v));
      const res = mini.render(v);
      for (const p of res.spec.panes) p.x = { count: 4, ...p.x };
      plot.set(res.spec, { animate: first }); first = false;
      note.textContent = frTypo(res.note);
    };
    input.addEventListener('input', run);
    cleanups.push(onVisible(card, run, { threshold: 0.25 }), () => plot.destroy());
  }

  // Tunnel des crises
  const tunnel = root.querySelector('.tunnel'), list = root.querySelector('.crisis-list');
  const flat = reducedMotion() || matchMedia('(max-width: 720px)').matches;
  const cards = [...root.querySelectorAll('.crisis')], rail = [...root.querySelectorAll('.tunnel-rail button')];
  const yearEl = root.querySelector('.tunnel-year');
  const n = CRISES.length, DEPTH = 1100;
  const scrollToIndex = (i, smooth = true) => {
    if (flat) { list.querySelector(`[data-year="${CRISES[i].year}"]`)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' }); return; }
    const top = tunnel.getBoundingClientRect().top + scrollY;
    const span = tunnel.offsetHeight - innerHeight;
    scrollTo({ top: top + (i / (n - 1)) * span + 2, behavior: smooth ? 'smooth' : 'auto' });
  };
  if (flat) {
    tunnel.hidden = true; list.hidden = false;
  } else {
    let raf = 0, last = -1;
    const frame = () => {
      raf = 0;
      const r = tunnel.getBoundingClientRect();
      const span = tunnel.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / span));
      const k = p * (n - 1);
      for (const [i, el] of cards.entries()) {
        const d = i - k;
        const side = i % 2 ? 1 : -1;
        const x = side * Math.min(1, Math.abs(d)) * 18;
        const op = d < -0.55 ? 0 : Math.max(0, 1 - Math.abs(d) * 0.42);
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate(-50%, -50%) translate3d(${x}vw, ${d * -2}vh, ${-d * DEPTH}px) rotateY(${side * d * -6}deg)`;
        el.style.pointerEvents = Math.abs(d) < 0.5 ? 'auto' : 'none';
        el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      }
      const cur = Math.round(k);
      if (cur !== last) {
        last = cur;
        yearEl.textContent = CRISES[cur].year;
        rail.forEach((b, i) => b.classList.toggle('on', i === cur));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    frame();
    cleanups.push(() => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); });
    root.querySelector('.tunnel-rail').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) scrollToIndex(+b.dataset.i);
    });
  }

  const focus = (p) => {
    if (p.year) {
      const i = CRISES.findIndex((c) => c.year === +p.year);
      if (i >= 0) setTimeout(() => scrollToIndex(i, false), 80);
    } else if (p.slug) {
      const el = root.querySelector(`.fund[data-slug="${CSS.escape(p.slug)}"]`);
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
    }
  };
  focus({ ...params, year });
  return { update: focus, destroy: () => cleanups.forEach((f) => f()) };
}
