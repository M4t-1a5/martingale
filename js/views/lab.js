// Martingale — montage d’un laboratoire interactif (curseurs, graphique, lectures).

import { LABS } from '../labs/index.js';
import { Plot } from '../charts/plot.js';
import { esc, onVisible } from '../util.js';

export function labMarkup(id, caption) {
  const lab = LABS[id];
  if (!lab) return '';
  const controls = lab.controls.map((c) => {
    if (c.options) {
      return `<div class="field"><div class="field-head"><span id="lab-${id}-${c.id}">${esc(c.label)}</span></div>
        <div class="seg" role="group" aria-labelledby="lab-${id}-${c.id}" data-id="${c.id}">${c.options.map(([label, v], k) => `<button type="button" data-k="${k}" aria-pressed="${v === c.value}">${esc(label)}</button>`).join('')}</div></div>`;
    }
    return `<label class="field"><span class="field-head"><span>${esc(c.label)}</span><output data-for="${c.id}"></output></span>
      <input type="range" data-id="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>`;
  }).join('');
  return `<figure class="lab" data-lab="${id}">
    <div class="lab-head"><span class="label live">Laboratoire · calcul en direct</span><span class="eyebrow">Données simulées</span></div>
    <div class="lab-grid">
      <div class="lab-controls">${controls}<div class="readouts" aria-live="polite"></div></div>
      <div class="lab-chart"></div>
    </div>
    ${caption ? `<figcaption class="lab-caption">${caption}</figcaption>` : ''}
  </figure>`;
}

/** Branche un laboratoire déjà inséré dans le DOM. Renvoie une fonction de nettoyage. */
export function mountLab(figure) {
  const id = figure.dataset.lab, lab = LABS[id];
  if (!lab) return () => {};
  const params = Object.fromEntries(lab.controls.map((c) => [c.id, c.value]));
  const plot = new Plot(figure.querySelector('.lab-chart'), { height: lab.height ?? 360, ariaLabel: `Laboratoire : ${id}` });
  const readouts = figure.querySelector('.readouts');
  let raf = 0, shown = false;

  const paintInputs = () => {
    for (const input of figure.querySelectorAll('input[type="range"]')) {
      const c = lab.controls.find((x) => x.id === input.dataset.id);
      const f = ((input.value - c.min) / (c.max - c.min)) * 100;
      input.style.setProperty('--fill', `${f}%`);
      const out = figure.querySelector(`output[data-for="${c.id}"]`);
      const txt = c.format ? c.format(+input.value) : input.value;
      out.textContent = txt;
      input.setAttribute('aria-valuetext', txt);
    }
  };
  const run = (animate = false) => {
    let res;
    try { res = lab.render({ ...params }); } catch (err) { console.error(err); return; }
    plot.set(res.spec, { animate });
    readouts.innerHTML = res.readouts.map(([label, value, strong]) => `<div class="readout"><b class="${strong ? 'accent' : ''}">${esc(value)}</b><span>${esc(label)}</span></div>`).join('');
  };
  figure.addEventListener('input', (e) => {
    const id = e.target.dataset?.id;
    if (!id) return;
    params[id] = +e.target.value;
    paintInputs();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => run(false));
  });
  figure.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button');
    if (!b) return;
    const seg = b.parentElement, c = lab.controls.find((x) => x.id === seg.dataset.id);
    params[c.id] = c.options[+b.dataset.k][1];
    for (const x of seg.children) x.setAttribute('aria-pressed', String(x === b));
    run(false);
  });
  paintInputs();
  const stop = onVisible(figure, () => { if (!shown) { shown = true; run(true); } }, { threshold: 0.2 });
  return () => { stop(); plot.destroy(); cancelAnimationFrame(raf); };
}
