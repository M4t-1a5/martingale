// Martingale — dessin des figures chartistes.
// Points clés → interpolation cubique monotone (les extrêmes tombent exactement sur les clés)
// → bruit autocorrélé déterministe, atténué près des clés → tracé animé, puis repères.

import { theme, withAlpha, tween, onVisible, hashString, fmt } from '../util.js';
import { mulberry32 } from '../../shared/quant.js';

/** Interpolation cubique monotone de Fritsch-Carlson. */
function pchip(keys) {
  const n = keys.length, xs = keys.map((k) => k[0]), ys = keys.map((k) => k[1]);
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return (x) => {
    let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

export function patternSeries(pattern, n = 180) {
  const f = pchip(pattern.keys);
  const u = mulberry32(hashString(pattern.slug));
  const kx = pattern.keys.map((k) => k[0]);
  let e = 0;
  return Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1);
    e = 0.55 * e + 0.45 * (u() * 2 - 1);
    const near = Math.min(...kx.map((k) => Math.abs(k - x)));
    const taper = Math.min(1, (near * n) / 5);
    return [x, f(x) + 0.03 * e * taper];
  });
}

function candleSeries() {
  const u = mulberry32(1700);
  const out = [];
  let c = 0.82;
  for (let i = 0; i < 26; i++) {
    let o, cl, hi, lo;
    if (i < 12) { o = c + 0.01 * (u() - 0.3); cl = o - 0.03 - 0.03 * u(); }
    else if (i === 12) { o = c - 0.005; cl = o + 0.012; lo = o - 0.12; hi = cl + 0.008; }
    else if (i === 13) { o = c + 0.004; cl = o - 0.022; }
    else if (i === 14) { o = c - 0.006; cl = o + 0.055; }
    else { o = c + 0.004 * (u() - 0.5); cl = o + 0.012 + 0.03 * u() * (u() > 0.25 ? 1 : -0.6); }
    hi ??= Math.max(o, cl) + 0.008 + 0.02 * u();
    lo ??= Math.min(o, cl) - 0.008 - 0.02 * u();
    out.push({ o, c: cl, h: hi, l: lo });
    c = cl;
  }
  return out;
}

const RSI_KEYS = [[0, 0.45], [0.15, 0.68], [0.28, 0.5], [0.45, 0.8], [0.58, 0.5], [0.75, 0.63], [0.88, 0.42], [1, 0.32]];

/**
 * Dessine une figure dans un canvas. options.detail = true pour la fiche agrandie (étiquettes plus riches).
 * Renvoie une fonction de nettoyage.
 */
export function mountPattern(canvas, pattern, { detail = false, animate = true } = {}) {
  const series = pattern.keys === 'candles' ? null : patternSeries(pattern, detail ? 240 : 150);
  const candles = pattern.keys === 'candles' ? candleSeries() : null;
  const hasRsi = pattern.slug === 'divergence-rsi';
  let progress = animate ? 0 : 1;

  const paint = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const t = theme();
    const pad = detail ? 28 : 14, top = detail ? 30 : 18;
    const priceBottom = hasRsi ? H * 0.68 : H - pad;
    const X = (x) => pad + x * (W - 2 * pad);
    const Y = (y) => priceBottom - y * (priceBottom - top);
    const small = detail ? 11 : 9.5;
    const guideAlpha = Math.max(0, Math.min(1, (progress - 0.55) / 0.35));

    // Grille discrète
    ctx.strokeStyle = withAlpha(t.ruleStrong, 0.35); ctx.lineWidth = 1;
    for (let k = 0; k <= 4; k++) { const y = Math.round(Y(k / 4)) + 0.5; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke(); }

    // Zones et indicateurs sous la courbe
    ctx.globalAlpha = guideAlpha;
    for (const g of pattern.guides) {
      if (g.kind === 'zone') {
        ctx.fillStyle = withAlpha(t.accent, 0.1);
        ctx.fillRect(X(g.x0), Y(g.to), X(g.x1) - X(g.x0), Y(g.from) - Y(g.to));
        ctx.fillStyle = t.accent; ctx.font = `500 ${small}px ${t.ui}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText(g.label, X(g.x0) + 8, (Y(g.from) + Y(g.to)) / 2);
      }
      if (g.kind === 'bollinger' && series) {
        const win = Math.max(3, Math.round(g.window * series.length));
        const up = [], dn = [];
        for (let i = win; i < series.length; i++) {
          const sl = series.slice(i - win, i).map((p) => p[1]);
          const m = sl.reduce((a, b) => a + b, 0) / win;
          const sd = Math.sqrt(sl.reduce((a, b) => a + (b - m) ** 2, 0) / win);
          up.push([series[i][0], m + 2 * sd]); dn.push([series[i][0], m - 2 * sd]);
        }
        ctx.fillStyle = withAlpha(t.accent, 0.1); ctx.beginPath();
        up.forEach(([x, y], k) => (k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
        for (let k = dn.length - 1; k >= 0; k--) ctx.lineTo(X(dn[k][0]), Y(dn[k][1]));
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = withAlpha(t.accent, 0.7); ctx.lineWidth = 1;
        for (const band of [up, dn]) { ctx.beginPath(); band.forEach(([x, y], k) => (k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke(); }
        if (detail) { ctx.fillStyle = t.accent; ctx.font = `500 ${small}px ${t.ui}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(g.label, X(up[up.length - 1][0]), Y(up[up.length - 1][1]) - 4); }
      }
    }
    ctx.globalAlpha = 1;

    // Courbe des prix (ou chandeliers), révélée de gauche à droite
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, pad + progress * (W - 2 * pad) + 2, H); ctx.clip();
    if (series) {
      ctx.strokeStyle = t.ink; ctx.lineWidth = detail ? 1.8 : 1.5;
      ctx.beginPath();
      series.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.stroke();
    } else {
      const n = candles.length, bw = ((W - 2 * pad) / n) * 0.56;
      const lo = Math.min(...candles.map((c) => c.l)), hi = Math.max(...candles.map((c) => c.h));
      const cy = (v) => Y((v - lo) / (hi - lo));
      candles.forEach((c, i) => {
        const x = X((i + 0.5) / n), up = c.c >= c.o, key = i === 12 || i === 14;
        const col = key ? t.accent : t.ink;
        ctx.strokeStyle = col; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, cy(c.h)); ctx.lineTo(Math.round(x) + 0.5, cy(c.l)); ctx.stroke();
        const y0 = cy(Math.max(c.o, c.c)), y1 = cy(Math.min(c.o, c.c));
        if (up) { ctx.fillStyle = t.paper3; ctx.fillRect(x - bw / 2, y0, bw, Math.max(1.5, y1 - y0)); ctx.strokeRect(x - bw / 2 + 0.5, y0 + 0.5, bw - 1, Math.max(1, y1 - y0 - 1)); }
        else { ctx.fillStyle = col; ctx.fillRect(x - bw / 2, y0, bw, Math.max(1.5, y1 - y0)); }
        if (key && guideAlpha > 0) {
          ctx.globalAlpha = guideAlpha; ctx.fillStyle = t.accent; ctx.font = `500 ${small}px ${t.ui}`; ctx.textAlign = 'center';
          ctx.textBaseline = i === 12 ? 'top' : 'bottom';
          ctx.fillText(i === 12 ? 'marteau' : 'avalement', x, i === 12 ? cy(c.l) + 6 : cy(c.h) - 6);
          ctx.globalAlpha = 1;
        }
      });
    }
    ctx.restore();

    // Repères au-dessus de la courbe
    ctx.globalAlpha = guideAlpha;
    ctx.font = `500 ${small}px ${t.ui}`;
    const maOf = new Map();
    for (const g of pattern.guides) {
      if (g.kind === 'line') {
        ctx.strokeStyle = t.accent; ctx.lineWidth = 1.3; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(X(g.from[0]), Y(g.from[1])); ctx.lineTo(X(g.to[0]), Y(g.to[1])); ctx.stroke(); ctx.setLineDash([]);
        if (g.label && detail) { ctx.fillStyle = t.accent; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(g.label, X(g.to[0]), Y(g.to[1]) + 5); }
      }
      if (g.kind === 'ma' && series) {
        const win = Math.max(2, Math.round(g.window * series.length));
        const ma = [];
        for (let i = win; i < series.length; i++) ma.push([series[i][0], series.slice(i - win, i).reduce((a, p) => a + p[1], 0) / win]);
        maOf.set(g, ma);
        ctx.strokeStyle = g.window < 0.15 ? t.ochre : t.teal; ctx.lineWidth = 1.5;
        ctx.beginPath(); ma.forEach(([x, y], k) => (k ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke();
        if (detail) { const [x, y] = ma[ma.length - 1]; ctx.fillStyle = t.ink2; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(g.label, X(x), Y(y) - (g.window < 0.15 ? 8 : -18)); }
      }
      if (g.kind === 'fib') {
        for (const lv of [0, 0.236, 0.382, 0.5, 0.618, 1]) {
          const y = g.top - (g.top - g.bottom) * lv;
          ctx.strokeStyle = lv === 0.618 ? t.accent : withAlpha(t.ink3, 0.9); ctx.lineWidth = 1; ctx.setLineDash(lv === 0 || lv === 1 ? [] : [3, 4]);
          ctx.beginPath(); ctx.moveTo(X(g.x0), Y(y)); ctx.lineTo(W - pad, Y(y)); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = lv === 0.618 ? t.accent : t.ink3; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
          ctx.fillText(`${fmt(lv * 100, lv === 0 || lv === 0.5 || lv === 1 ? 0 : 1)} %`, W - pad, Y(y) - 2);
        }
      }
    }
    // Croisement des moyennes mobiles
    const mas = pattern.guides.filter((g) => maOf.has(g));
    if (mas.length === 2) {
      const [a, b] = mas[0].window < mas[1].window ? [maOf.get(mas[0]), maOf.get(mas[1])] : [maOf.get(mas[1]), maOf.get(mas[0])];
      const off = a.length - b.length;
      for (let k = 1; k < b.length; k++) {
        if (a[k + off - 1][1] <= b[k - 1][1] && a[k + off][1] > b[k][1]) {
          const [x, y] = b[k];
          ctx.strokeStyle = t.accent; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(X(x), Y(y), detail ? 8 : 6, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = t.accent; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          if (detail) ctx.fillText('croisement doré', X(x) + 12, Y(y) + 8);
          break;
        }
      }
    }
    for (const m of pattern.marks) {
      const x = X(m.at[0]), y = Y(m.at[1]);
      ctx.fillStyle = t.paper3; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = t.accent; ctx.lineWidth = 1.5; ctx.stroke();
      if (detail) { ctx.fillStyle = t.ink2; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(m.label, x, y - 9); }
    }

    // Sous-panneau RSI
    if (hasRsi) {
      const r = pchip(RSI_KEYS);
      const rt = H * 0.76, rb = H - pad;
      const RY = (v) => rb - v * (rb - rt);
      ctx.strokeStyle = withAlpha(t.ink3, 0.8); ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      for (const lv of [0.3, 0.7]) { ctx.beginPath(); ctx.moveTo(pad, RY(lv)); ctx.lineTo(W - pad, RY(lv)); ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, pad + progress * (W - 2 * pad) + 2, H); ctx.clip();
      ctx.strokeStyle = t.ink2; ctx.lineWidth = 1.3; ctx.beginPath();
      for (let i = 0; i <= 150; i++) { const x = i / 150; if (i) ctx.lineTo(X(x), RY(r(x))); else ctx.moveTo(X(x), RY(r(x))); }
      ctx.stroke(); ctx.restore();
      ctx.globalAlpha = guideAlpha;
      ctx.strokeStyle = t.accent; ctx.lineWidth = 1.3; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(X(0.45), RY(0.8)); ctx.lineTo(X(0.75), RY(0.63)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = t.ink3; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.font = `500 ${small}px ${t.ui}`;
      ctx.fillText('RSI (14)', pad, rt - 4);
    }
    ctx.globalAlpha = 1;
  };

  let stop = () => {};
  if (animate) stop = onVisible(canvas, () => tween(detail ? 1600 : 1300, (q) => { progress = q; paint(); }));
  else paint();
  const onTheme = () => paint();
  document.addEventListener('themechange', onTheme);
  const ro = new ResizeObserver(paint); ro.observe(canvas);
  return () => { stop(); ro.disconnect(); document.removeEventListener('themechange', onTheme); };
}
