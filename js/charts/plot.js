// Martingale — moteur de graphiques sur Canvas 2D.
// Panneaux empilés partageant l’axe des x, couches typées, réticule et infobulle,
// animation de tracé, rendu net sur écrans haute densité, couleurs issues du thème.

import { theme, withAlpha, fmt, tween, reducedMotion, esc } from '../util.js';

export function niceTicks(min, max, count = 5) {
  const span = max - min;
  if (!(span > 0) || !Number.isFinite(span)) return [min];
  const raw = span / count, mag = 10 ** Math.floor(Math.log10(raw)), n = raw / mag;
  const step = (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
  const out = [];
  for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toPrecision(12));
  return out;
}

const autoFmt = (ticks) => {
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1;
  const d = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step)));
  return (v) => fmt(v, d);
};

const colorOf = (t, c = 'accent') => ({ accent: t.accent, ochre: t.ochre, teal: t.teal, ink: t.ink, ink2: t.ink2, ink3: t.ink3, pos: t.pos, neg: t.neg, rule: t.ruleStrong, paper: t.paper3 }[c] ?? c);

function extent(layers, axis) {
  let lo = Infinity, hi = -Infinity;
  const push = (v) => { if (Number.isFinite(v)) { if (v < lo) lo = v; if (v > hi) hi = v; } };
  for (const L of layers) {
    if (L.skipExtent) continue;
    if (axis === 'x') {
      if (L.xs) for (const v of L.xs) push(v);
      if (L.series) for (const s of L.series) for (const v of s.xs) push(v);
      if (L.bins) for (const b of L.bins) { push(b.x0); push(b.x1); }
      if (L.type === 'vline') push(L.x);
    } else {
      if (L.ys) for (const v of L.ys) push(v);
      if (L.lo) for (const v of L.lo) push(v);
      if (L.hi) for (const v of L.hi) push(v);
      if (L.series) for (const s of L.series) for (const v of s.ys) push(v);
      if (L.bins) { push(0); for (const b of L.bins) push(b.y); }
      if (L.type === 'hline') push(L.y);
      if (L.type === 'area') push(L.y0 ?? 0);
    }
  }
  return [lo, hi];
}

function nearestIndex(xs, x) {
  let lo = 0, hi = xs.length - 1;
  if (xs[0] > xs[hi]) { let best = 0; for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[best] - x)) best = i; return best; }
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] < x) lo = m; else hi = m; }
  return Math.abs(xs[lo] - x) <= Math.abs(xs[hi] - x) ? lo : hi;
}

export class Plot {
  constructor(host, { height = 340, ariaLabel = 'Graphique' } = {}) {
    this.host = host;
    this.height = height;
    this.progress = 1;
    this.spec = null;
    this.hover = null;
    host.style.position = 'relative';
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', ariaLabel);
    this.canvas.style.height = `${height}px`;
    this.tip = document.createElement('div');
    this.tip.className = 'tooltip';
    this.legendEl = document.createElement('div');
    this.legendEl.className = 'chart-legend';
    host.append(this.canvas, this.tip, this.legendEl);
    this.ro = new ResizeObserver(() => this.draw());
    this.ro.observe(host);
    this.onTheme = () => { this.renderLegend(); this.draw(); };
    document.addEventListener('themechange', this.onTheme);
    this.canvas.addEventListener('pointermove', (e) => this.pointer(e));
    this.canvas.addEventListener('pointerleave', () => { this.hover = null; this.tip.classList.remove('on'); this.draw(); });
  }

  destroy() { this.ro.disconnect(); document.removeEventListener('themechange', this.onTheme); }

  set(spec, { animate = false } = {}) {
    this.spec = spec;
    this.renderLegend();
    if (spec.ariaLabel) this.canvas.setAttribute('aria-label', spec.ariaLabel);
    if (animate && !reducedMotion()) {
      this.progress = 0;
      tween(1200, (p) => { this.progress = p; this.draw(); });
    } else { this.progress = 1; this.draw(); }
  }

  renderLegend() {
    if (!this.spec) return;
    const t = theme();
    const items = this.spec.panes.flatMap((p) => p.layers).filter((L) => L.label && L.legend !== false && ['line', 'area', 'lines', 'points', 'bars', 'band'].includes(L.type));
    this.legendEl.innerHTML = items.length >= 2 || this.spec.forceLegend
      ? items.map((L) => `<span><i class="${L.dash ? 'dash' : ''}" style="background:${colorOf(t, L.color)};color:${colorOf(t, L.color)}"></i>${esc(L.label)}</span>`).join('')
      : '';
    this.legendEl.hidden = !this.legendEl.innerHTML;
  }

  layout(ctx, W, H) {
    const spec = this.spec, t = theme();
    ctx.font = `400 11px ${t.mono}`;
    const panes = spec.panes.map((p) => {
      const [xl, xh] = extent(p.layers, 'x');
      const [yl, yh] = extent(p.layers, 'y');
      const xmin = p.x?.min ?? xl, xmax = p.x?.max ?? xh;
      let ymin = p.y?.min ?? yl, ymax = p.y?.max ?? yh;
      if (p.y?.min === undefined || p.y?.max === undefined) {
        const pad = (ymax - ymin || Math.abs(ymax) || 1) * 0.08;
        if (p.y?.min === undefined) ymin -= pad;
        if (p.y?.max === undefined) ymax += pad;
      }
      const yt = p.y?.ticks ?? niceTicks(ymin, ymax, p.y?.count ?? 4);
      const xt = p.x?.ticks ?? niceTicks(xmin, xmax, p.x?.count ?? 6);
      const yf = p.y?.format ?? autoFmt(yt), xf = p.x?.format ?? autoFmt(xt);
      return { ...p, xmin, xmax, ymin, ymax, yt, xt, yf, xf };
    });
    const padL = Math.max(36, ...panes.map((p) => Math.max(...p.yt.map((v) => ctx.measureText(p.yf(v)).width)) + 14));
    const padR = 14, padT = 22, gap = 34, padB = 26;
    const total = panes.reduce((s, p) => s + (p.weight ?? 1), 0);
    const avail = H - padT - padB - gap * (panes.length - 1);
    let y = padT;
    for (const p of panes) {
      const h = avail * (p.weight ?? 1) / total;
      p.rect = { x0: padL, x1: W - padR, y0: y, y1: y + h };
      const { x0, x1, y0, y1 } = p.rect;
      p.sx = (v) => x0 + ((v - p.xmin) / (p.xmax - p.xmin || 1)) * (x1 - x0);
      p.sy = (v) => y1 - ((v - p.ymin) / (p.ymax - p.ymin || 1)) * (y1 - y0);
      p.ix = (px) => p.xmin + ((px - x0) / (x1 - x0)) * (p.xmax - p.xmin);
      y += h + gap;
    }
    return panes;
  }

  draw() {
    if (!this.spec) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const W = this.canvas.clientWidth, H = this.height;
    if (!W) return;
    if (this.canvas.width !== Math.round(W * dpr) || this.canvas.height !== Math.round(H * dpr)) {
      this.canvas.width = Math.round(W * dpr); this.canvas.height = Math.round(H * dpr);
    }
    const ctx = this.canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const t = theme();
    const panes = this.layout(ctx, W, H);
    this.panes = panes;

    for (const [pi, p] of panes.entries()) {
      const { x0, x1, y0, y1 } = p.rect;
      // Grille et axes
      ctx.font = `400 11px ${t.mono}`;
      ctx.fillStyle = t.ink3; ctx.strokeStyle = withAlpha(t.ruleStrong, 0.55); ctx.lineWidth = 1;
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      for (const v of p.yt) {
        if (v < p.ymin - 1e-12 || v > p.ymax + 1e-12) continue;
        const yy = Math.round(p.sy(v)) + 0.5;
        ctx.globalAlpha = v === 0 && p.ymin < 0 ? 0.9 : 0.45;
        ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillText(p.yf(v), x0 - 8, yy);
      }
      const showX = p.x?.show ?? pi === panes.length - 1;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      if (showX) for (const v of p.xt) {
        if (v < p.xmin - 1e-12 || v > p.xmax + 1e-12) continue;
        const xx = p.sx(v);
        ctx.fillText(p.xf(v), Math.min(x1 - 12, Math.max(x0 + 12, xx)), y1 + 8);
      }
      ctx.strokeStyle = t.ruleStrong; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.moveTo(x0, Math.round(y1) + 0.5); ctx.lineTo(x1, Math.round(y1) + 0.5); ctx.stroke();
      ctx.globalAlpha = 1;
      // Titres d’axes
      ctx.font = `500 11px ${t.ui}`;
      ctx.fillStyle = t.ink3; ctx.textBaseline = 'bottom'; ctx.textAlign = 'left';
      if (p.y?.label) ctx.fillText(p.y.label, x0, y0 - 8);
      ctx.textAlign = 'right';
      if (p.x?.label && showX) ctx.fillText(`${p.x.label} →`, x1, y0 - 8);

      // Couches, découpées au rectangle du panneau et à la progression de l’animation
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0 - 6, y0 - 6, (x1 - x0 + 12) * this.progress, y1 - y0 + 12);
      ctx.clip();
      for (const L of p.layers) this.layer(ctx, L, p, t);
      ctx.restore();
      // Annotations hors découpe (étiquettes de lignes de référence)
      for (const L of p.layers) if ((L.type === 'hline' || L.type === 'vline') && L.label && this.progress > 0.9) this.refLabel(ctx, L, p, t);
    }
    if (this.hover) this.drawHover(ctx, t);
  }

  layer(ctx, L, p, t) {
    const c = colorOf(t, L.color);
    ctx.globalAlpha = L.alpha ?? 1;
    ctx.setLineDash(L.dash ? [5, 4] : []);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    switch (L.type) {
      case 'line': case 'area': {
        if (L.type === 'area') {
          const y0 = p.sy(L.y0 ?? Math.max(p.ymin, Math.min(0, p.ymax)));
          const g = ctx.createLinearGradient(0, p.rect.y0, 0, p.rect.y1);
          g.addColorStop(0, withAlpha(c, (L.fillAlpha ?? 0.22))); g.addColorStop(1, withAlpha(c, 0.01));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(p.sx(L.xs[0]), y0);
          for (let i = 0; i < L.xs.length; i++) ctx.lineTo(p.sx(L.xs[i]), p.sy(L.ys[i]));
          ctx.lineTo(p.sx(L.xs[L.xs.length - 1]), y0); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = c; ctx.lineWidth = L.width ?? 2;
        ctx.beginPath();
        let pen = false;
        for (let i = 0; i < L.xs.length; i++) {
          const y = L.ys[i];
          if (!Number.isFinite(y)) { pen = false; continue; }
          const X = p.sx(L.xs[i]), Y = p.sy(y);
          if (pen) ctx.lineTo(X, Y); else { ctx.moveTo(X, Y); pen = true; }
        }
        ctx.stroke();
        if (L.endLabel && this.progress > 0.95) {
          const i = L.xs.length - 1;
          ctx.setLineDash([]); ctx.fillStyle = t.ink2; ctx.globalAlpha = 1;
          ctx.font = `500 11px ${t.ui}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
          ctx.fillText(L.endLabel, p.sx(L.xs[i]) - 4, p.sy(L.ys[i]) - 6);
        }
        break;
      }
      case 'lines': {
        ctx.strokeStyle = c; ctx.lineWidth = L.width ?? 1;
        for (const s of L.series) {
          ctx.globalAlpha = s.alpha ?? L.alpha ?? 0.4;
          ctx.beginPath();
          for (let i = 0; i < s.xs.length; i++) { const X = p.sx(s.xs[i]), Y = p.sy(s.ys[i]); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
          ctx.stroke();
        }
        break;
      }
      case 'band': {
        ctx.fillStyle = withAlpha(c, L.fillAlpha ?? 0.14); ctx.globalAlpha = 1;
        ctx.beginPath();
        for (let i = 0; i < L.xs.length; i++) { const X = p.sx(L.xs[i]), Y = p.sy(L.hi[i]); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }
        for (let i = L.xs.length - 1; i >= 0; i--) ctx.lineTo(p.sx(L.xs[i]), p.sy(L.lo[i]));
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'bars': {
        const base = p.sy(Math.max(p.ymin, 0));
        for (const b of L.bins) {
          const xa = p.sx(b.x0) + 1, xb = p.sx(b.x1) - 1;
          const y = p.sy(b.y);
          ctx.fillStyle = colorOf(t, b.color ?? L.color);
          ctx.globalAlpha = b.alpha ?? L.alpha ?? 0.85;
          const w = Math.max(1, xb - xa), top = Math.min(y, base), h = Math.abs(base - y);
          const r = Math.min(3, w / 2, h);
          ctx.beginPath();
          if (y <= base) { ctx.moveTo(xa, base); ctx.lineTo(xa, top + r); ctx.quadraticCurveTo(xa, top, xa + r, top); ctx.lineTo(xa + w - r, top); ctx.quadraticCurveTo(xa + w, top, xa + w, top + r); ctx.lineTo(xa + w, base); }
          else { ctx.rect(xa, base, w, h); }
          ctx.closePath(); ctx.fill();
        }
        break;
      }
      case 'points': {
        ctx.fillStyle = c;
        const r = L.r ?? 2.5;
        for (let i = 0; i < L.xs.length; i++) {
          ctx.globalAlpha = L.alphas ? L.alphas[i] : (L.alpha ?? 0.6);
          if (L.colors) ctx.fillStyle = colorOf(t, L.colors[i]);
          ctx.beginPath(); ctx.arc(p.sx(L.xs[i]), p.sy(L.ys[i]), r, 0, Math.PI * 2); ctx.fill();
        }
        break;
      }
      case 'hline': case 'vline': {
        ctx.strokeStyle = c; ctx.lineWidth = L.width ?? 1;
        ctx.setLineDash(L.dash === false ? [] : [4, 4]);
        ctx.beginPath();
        if (L.type === 'hline') { const y = Math.round(p.sy(L.y)) + 0.5; ctx.moveTo(p.rect.x0, y); ctx.lineTo(p.rect.x1, y); }
        else { const x = Math.round(p.sx(L.x)) + 0.5; ctx.moveTo(x, p.rect.y0); ctx.lineTo(x, p.rect.y1); }
        ctx.stroke();
        break;
      }
      case 'marker': {
        const X = p.sx(L.x), Y = p.sy(L.y);
        ctx.globalAlpha = 1; ctx.setLineDash([]);
        ctx.fillStyle = t.paper3; ctx.beginPath(); ctx.arc(X, Y, (L.r ?? 5) + 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X, Y, L.r ?? 5, 0, Math.PI * 2); ctx.fill();
        if (L.text) {
          ctx.font = `500 11px ${t.ui}`; ctx.fillStyle = t.ink;
          ctx.textAlign = L.align ?? 'left'; ctx.textBaseline = 'middle';
          const dx = (L.align === 'right' ? -1 : 1) * 10;
          ctx.fillText(L.text, X + dx, Y + (L.dy ?? 0));
        }
        break;
      }
      case 'text': {
        ctx.globalAlpha = 1; ctx.font = `${L.weight ?? 400} ${L.size ?? 11}px ${L.font === 'mono' ? t.mono : t.ui}`;
        ctx.fillStyle = colorOf(t, L.color ?? 'ink2'); ctx.textAlign = L.align ?? 'left'; ctx.textBaseline = L.baseline ?? 'middle';
        ctx.fillText(L.text, p.sx(L.x) + (L.dx ?? 0), p.sy(L.y) + (L.dy ?? 0));
        break;
      }
      case 'custom': L.draw(ctx, { ...p, t, color: (n) => colorOf(t, n), progress: this.progress }); break;
      default: break;
    }
    ctx.globalAlpha = 1; ctx.setLineDash([]);
  }

  refLabel(ctx, L, p, t) {
    ctx.font = `500 10.5px ${t.ui}`; ctx.fillStyle = colorOf(t, L.labelColor ?? L.color ?? 'ink2');
    if (L.type === 'hline') { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(L.label, p.rect.x1 - 2, p.sy(L.y) - 4); }
    else {
      const x = p.sx(L.x);
      const right = x > (p.rect.x0 + p.rect.x1) / 2;
      ctx.textAlign = right ? 'right' : 'left'; ctx.textBaseline = 'top';
      ctx.fillText(L.label, x + (right ? -5 : 5), p.rect.y0 + (L.labelDy ?? 2));
    }
  }

  pointer(e) {
    if (!this.panes || this.spec.hover === false) return;
    const r = this.canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const pane = this.panes.find((p) => py >= p.rect.y0 - 10 && py <= p.rect.y1 + 10 && px >= p.rect.x0 && px <= p.rect.x1);
    if (!pane) { this.hover = null; this.tip.classList.remove('on'); this.draw(); return; }
    this.hover = { px, py, pane };
    this.draw();
  }

  drawHover(ctx, t) {
    const { px, py, pane } = this.hover;
    const rows = [];
    let xLabel = null;
    // Nuage de points : point le plus proche
    const pts = pane.layers.filter((L) => L.type === 'points' && L.hover !== false);
    if (pts.length) {
      let best = null;
      for (const L of pts) for (let i = 0; i < L.xs.length; i++) {
        const d = Math.hypot(pane.sx(L.xs[i]) - px, pane.sy(L.ys[i]) - py);
        if (d < 14 && (!best || d < best.d)) best = { d, L, i };
      }
      if (best) {
        const X = pane.sx(best.L.xs[best.i]), Y = pane.sy(best.L.ys[best.i]);
        ctx.strokeStyle = t.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(X, Y, (best.L.r ?? 2.5) + 3, 0, Math.PI * 2); ctx.stroke();
        const f = best.L.tooltip ?? ((i) => `${pane.x?.name ?? 'x'} ${pane.xf(best.L.xs[i])} · ${pane.y?.name ?? 'y'} ${pane.yf(best.L.ys[i])}`);
        return this.showTip(px, py, `<div>${f(best.i)}</div>`);
      }
    }
    // Histogramme : barre survolée
    const bars = pane.layers.find((L) => L.type === 'bars' && L.hover !== false);
    if (bars) {
      const xv = pane.ix(px);
      const b = bars.bins.find((bb) => xv >= bb.x0 && xv < bb.x1);
      if (b) {
        ctx.fillStyle = withAlpha(t.ink, 0.08);
        ctx.fillRect(pane.sx(b.x0), pane.rect.y0, pane.sx(b.x1) - pane.sx(b.x0), pane.rect.y1 - pane.rect.y0);
        const f = bars.tooltip ?? ((bb) => `${pane.xf(bb.x0)} à ${pane.xf(bb.x1)} · ${pane.yf(bb.y)}`);
        return this.showTip(px, py, `<div>${f(b)}</div>`);
      }
    }
    // Courbes : réticule vertical, valeurs de chaque série étiquetée
    const xv = pane.ix(px);
    const X = px;
    ctx.strokeStyle = withAlpha(t.ink, 0.35); ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
    for (const p of this.panes) { ctx.beginPath(); ctx.moveTo(Math.round(X) + 0.5, p.rect.y0); ctx.lineTo(Math.round(X) + 0.5, p.rect.y1); ctx.stroke(); }
    ctx.setLineDash([]);
    for (const p of this.panes) {
      for (const L of p.layers) {
        if (!(L.type === 'line' || L.type === 'area') || L.hover === false || !L.label) continue;
        const i = nearestIndex(L.xs, xv);
        const y = L.ys[i];
        if (!Number.isFinite(y)) continue;
        xLabel ??= `${p.x?.name ? `${p.x.name} ` : ''}${p.xf(L.xs[i])}`;
        const c = colorOf(t, L.color);
        ctx.fillStyle = t.paper3; ctx.beginPath(); ctx.arc(p.sx(L.xs[i]), p.sy(y), 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p.sx(L.xs[i]), p.sy(y), 3.5, 0, Math.PI * 2); ctx.fill();
        rows.push(`<div><i style="background:${c}"></i>${esc(L.label)} : ${(L.format ?? p.yf)(y)}</div>`);
      }
    }
    if (!rows.length) { this.tip.classList.remove('on'); return; }
    this.showTip(px, py, `${xLabel ? `<div style="opacity:.7">${esc(xLabel)}</div>` : ''}${rows.join('')}`);
  }

  showTip(px, py, html) {
    this.tip.innerHTML = html;
    this.tip.classList.add('on');
    const w = this.tip.offsetWidth, h = this.tip.offsetHeight, W = this.canvas.clientWidth;
    let x = px + 14, y = py - h - 10;
    if (x + w > W - 4) x = px - w - 14;
    if (y < 0) y = py + 16;
    this.tip.style.left = `${Math.max(0, x)}px`;
    this.tip.style.top = `${y}px`;
  }
}

/** Raccourci : séries temporelles régulières. */
export const xsOf = (n, a = 0, b = 1) => Float64Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
