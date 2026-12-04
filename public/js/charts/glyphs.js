// Martingale — glyphes animés des algorithmes : douze petites images génératives, une par méthode.
// Chaque glyphe est un dessin Canvas déterministe ; l’animation se joue une fois à l’apparition.

import { theme, withAlpha, tween, onVisible, easeOutCubic } from '../util.js';
import { mulberry32, rng } from '../../shared/quant.js';

function sobol2(n) {
  // Deux premières dimensions de Sobol (directions de Joe-Kuo), version gray-code.
  const V1 = Array.from({ length: 32 }, (_, i) => 2 ** (31 - i));
  const m = [1, 3, 5, 15, 17, 51, 85, 255, 257, 771, 1285, 3855, 4369, 13107, 21845, 65535];
  const V2 = Array.from({ length: 32 }, (_, i) => (i < m.length ? m[i] : 1) * 2 ** (31 - i));
  // Récurrence pour le polynôme x + 1 : v_i = v_{i-1} ^ (v_{i-1} >> 1)
  V2[0] = 2 ** 31; for (let i = 1; i < 32; i++) V2[i] = (V2[i - 1] ^ (V2[i - 1] >>> 1)) >>> 0;
  const out = []; let x = 0, y = 0;
  for (let i = 0; i < n; i++) {
    out.push([x / 2 ** 32, y / 2 ** 32]);
    let c = 0, k = i; while (k & 1) { k >>= 1; c++; }
    x = (x ^ V1[c]) >>> 0; y = (y ^ V2[c]) >>> 0;
  }
  return out;
}

const GLYPHS = {
  euler(ctx, w, h, p, t) {
    const g = rng(4);
    const steps = 60, n = 7;
    for (let k = 0; k < n; k++) {
      let y = 0;
      ctx.strokeStyle = k === 3 ? t.accent : withAlpha(t.ink2, 0.35); ctx.lineWidth = k === 3 ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(6, h / 2);
      for (let i = 1; i <= steps * p; i++) {
        y += 0.02 * (0 - y) + 0.11 * g.normal();
        ctx.lineTo(6 + (w - 12) * (i / steps), h / 2 - y * h * 0.18);
      }
      ctx.stroke();
    }
  },
  'box-muller'(ctx, w, h, p, t) {
    const u = mulberry32(8);
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.42;
    const n = Math.floor(260 * p);
    for (let i = 0; i < n; i++) {
      const u1 = u(), u2 = u();
      const r = Math.sqrt(-2 * Math.log(u1 + 1e-9)), a = 2 * Math.PI * u2;
      ctx.fillStyle = withAlpha(i % 7 ? t.ink2 : t.accent, i % 7 ? 0.45 : 0.9);
      ctx.fillRect(cx + (r * Math.cos(a) * R) / 3 - 1, cy + (r * Math.sin(a) * R) / 3 - 1, 2, 2);
    }
    ctx.strokeStyle = withAlpha(t.ink3, 0.5); ctx.setLineDash([2, 3]);
    for (const k of [1, 2]) { ctx.beginPath(); ctx.arc(cx, cy, (k * R) / 3, 0, Math.PI * 2 * p); ctx.stroke(); }
    ctx.setLineDash([]);
  },
  bits(ctx, w, h, p, t) {
    const u = mulberry32(19937);
    const cols = 24, rows = 8, cw = (w - 12) / cols, ch = (h - 12) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = u() > 0.5;
      if ((r * cols + c) / (rows * cols) > p) continue;
      ctx.fillStyle = on ? (r === 3 ? t.accent : t.ink2) : withAlpha(t.ink3, 0.18);
      ctx.fillRect(6 + c * cw + 1, 6 + r * ch + 1, cw - 2, ch - 2);
    }
  },
  sobol(ctx, w, h, p, t) {
    const pts = sobol2(Math.floor(256 * p));
    const s = Math.min(w, h) - 16, ox = (w - s) / 2, oy = (h - s) / 2;
    ctx.strokeStyle = withAlpha(t.ink3, 0.4); ctx.strokeRect(ox + 0.5, oy + 0.5, s, s);
    for (const [i, [x, y]] of pts.entries()) {
      ctx.fillStyle = i < 16 ? t.accent : withAlpha(t.ink2, 0.6);
      ctx.beginPath(); ctx.arc(ox + x * s, oy + y * s, i < 16 ? 2.2 : 1.4, 0, Math.PI * 2); ctx.fill();
    }
  },
  cholesky(ctx, w, h, p, t) {
    const n = 7, s = Math.min(w, h) - 16, c = s / n, ox = (w - s) / 2, oy = (h - s) / 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const lower = j <= i;
      const k = (i * n + j) / (n * n);
      if (k > p * 1.05) continue;
      ctx.fillStyle = lower ? withAlpha(t.accent, 0.2 + 0.7 * (1 - Math.abs(i - j) / n)) : withAlpha(t.ink3, 0.12);
      ctx.fillRect(ox + j * c + 1.5, oy + i * c + 1.5, c - 3, c - 3);
    }
  },
  newton(ctx, w, h, p, t) {
    const f = (x) => 0.9 * Math.tanh(2.2 * (x - 0.42)) + 0.05;
    const fp = (x) => 0.9 * 2.2 * (1 - Math.tanh(2.2 * (x - 0.42)) ** 2);
    const X = (x) => 8 + x * (w - 16), Y = (y) => h / 2 - y * h * 0.4;
    ctx.strokeStyle = withAlpha(t.ink3, 0.6); ctx.beginPath(); ctx.moveTo(8, Y(0)); ctx.lineTo(w - 8, Y(0)); ctx.stroke();
    ctx.strokeStyle = t.ink2; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const x = i / 80; if (i) ctx.lineTo(X(x), Y(f(x))); else ctx.moveTo(X(x), Y(f(x))); }
    ctx.stroke();
    let x = 0.95; const steps = Math.ceil(4 * p);
    ctx.lineWidth = 1.2;
    for (let k = 0; k < steps; k++) {
      const nx = x - f(x) / fp(x);
      ctx.strokeStyle = t.accent; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(f(x))); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(X(x), Y(f(x))); ctx.lineTo(X(nx), Y(0)); ctx.stroke();
      ctx.fillStyle = t.accent; ctx.beginPath(); ctx.arc(X(nx), Y(0), 2.4, 0, Math.PI * 2); ctx.fill();
      x = nx;
    }
  },
  lsm(ctx, w, h, p, t) {
    const g = rng(12);
    const pts = Array.from({ length: 70 }, () => 0.15 + 0.7 * (0.5 + 0.25 * g.normal()));
    const X = (x) => 8 + x * (w - 16), Y = (y) => h - 8 - y * (h - 16);
    const n = Math.floor(pts.length * p);
    for (let i = 0; i < n; i++) {
      const s = Math.min(0.98, Math.max(0.02, pts[i]));
      const v = Math.max(0, 0.6 - s) * 1.4 + 0.12 * g.normal();
      ctx.fillStyle = withAlpha(t.ink2, 0.55); ctx.beginPath(); ctx.arc(X(s), Y(Math.max(0.02, Math.min(0.98, v + 0.1))), 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = t.accent; ctx.lineWidth = 1.8; ctx.beginPath();
    for (let i = 0; i <= 60 * p; i++) { const s = i / 60; const v = 0.1 + 0.95 * Math.max(0, 0.62 - s) ** 1.2 + 0.05 * s * s; if (i) ctx.lineTo(X(s), Y(v)); else ctx.moveTo(X(s), Y(v)); }
    ctx.stroke();
  },
  fft(ctx, w, h, p, t) {
    const n = 32, bw = (w - 16) / n;
    for (let k = 0; k < n; k++) {
      const amp = Math.exp(-((k - 6) ** 2) / 18) * 0.9 + Math.exp(-((k - 19) ** 2) / 6) * 0.45 + 0.04;
      const hh = amp * (h - 18) * easeOutCubic(Math.min(1, p * 1.4 - k / n * 0.4));
      ctx.fillStyle = k === 6 ? t.accent : withAlpha(t.ink2, 0.55);
      ctx.fillRect(8 + k * bw + 1, h - 8 - Math.max(0, hh), bw - 2, Math.max(0, hh));
    }
  },
  bootstrap(ctx, w, h, p, t) {
    const mats = [0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30];
    const y = (m) => 0.025 + 0.018 * (1 - Math.exp(-m / 4)) - 0.004 * Math.exp(-m / 1.2);
    const X = (m) => 10 + (m / 30) * (w - 20), Y = (v) => h - 10 - ((v - 0.018) / 0.03) * (h - 20);
    const k = Math.ceil(mats.length * p);
    ctx.strokeStyle = t.accent; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i = 0; i < k; i++) { if (i) ctx.lineTo(X(mats[i]), Y(y(mats[i]))); else ctx.moveTo(X(mats[i]), Y(y(mats[i]))); }
    ctx.stroke();
    for (let i = 0; i < k; i++) {
      ctx.fillStyle = t.paper3; ctx.beginPath(); ctx.arc(X(mats[i]), Y(y(mats[i])), 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = t.accent; ctx.lineWidth = 1.4; ctx.stroke();
    }
  },
  pca(ctx, w, h, p, t) {
    const X = (m) => 10 + m * (w - 20), Y = (v) => h / 2 - v * h * 0.36;
    const shapes = [[(m) => 0.55, t.accent], [(m) => 0.9 * (m - 0.5), t.ochre], [(m) => 1.6 * (m - 0.5) ** 2 - 0.2, t.teal]];
    shapes.forEach(([f, c], k) => {
      if (p < k / 3) return;
      const q = Math.min(1, (p - k / 3) * 3);
      ctx.strokeStyle = c; ctx.lineWidth = 1.7; ctx.beginPath();
      for (let i = 0; i <= 50 * q; i++) { const m = i / 50; if (i) ctx.lineTo(X(m), Y(f(m))); else ctx.moveTo(X(m), Y(f(m))); }
      ctx.stroke();
    });
  },
  vwap(ctx, w, h, p, t) {
    const n = 26, bw = (w - 16) / n;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const vol = 0.35 + 1.4 * (u - 0.5) ** 2 * 2 + 0.06 * Math.sin(i * 1.7);
      const hh = vol * (h - 20) * 0.55 * Math.min(1, Math.max(0, p * 1.3 - u * 0.3));
      ctx.fillStyle = withAlpha(t.accent, 0.75);
      ctx.fillRect(8 + i * bw + 1, h - 8 - hh, bw - 2, hh);
    }
    ctx.strokeStyle = withAlpha(t.ink3, 0.8); ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(8, h - 8 - 0.5 * (h - 20) * 0.55 * p); ctx.lineTo(w - 8, h - 8 - 0.5 * (h - 20) * 0.55 * p); ctx.stroke(); ctx.setLineDash([]);
  },
  donchian(ctx, w, h, p, t) {
    const g = rng(33), n = 90;
    const s = [0]; for (let i = 1; i < n; i++) s.push(s[i - 1] + 0.05 * g.normal() + (i > 45 ? 0.035 : -0.005));
    const lo = Math.min(...s), hi = Math.max(...s);
    const X = (i) => 8 + (i / (n - 1)) * (w - 16), Y = (v) => h - 8 - ((v - lo) / (hi - lo)) * (h - 16);
    const m = Math.floor(n * p), win = 20;
    const up = [], dn = [];
    for (let i = win; i < m; i++) { up.push([i, Math.max(...s.slice(i - win, i))]); dn.push([i, Math.min(...s.slice(i - win, i))]); }
    ctx.fillStyle = withAlpha(t.accent, 0.1); ctx.beginPath();
    up.forEach(([i, v], k) => (k ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
    for (let k = dn.length - 1; k >= 0; k--) ctx.lineTo(X(dn[k][0]), Y(dn[k][1]));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = t.ink2; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < m; i++) (i ? ctx.lineTo(X(i), Y(s[i])) : ctx.moveTo(X(i), Y(s[i])));
    ctx.stroke();
    const brk = up.find(([i, v]) => s[i] > v && i > 45);
    if (brk) { ctx.fillStyle = t.accent; ctx.beginPath(); ctx.arc(X(brk[0]), Y(s[brk[0]]), 3, 0, Math.PI * 2); ctx.fill(); }
  },
};

/** Monte un glyphe dans un canvas ; l’anime à la première apparition, le redessine au changement de thème. */
export function mountGlyph(canvas, name) {
  const draw = GLYPHS[name];
  if (!draw) return () => {};
  let progress = 0;
  const paint = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    draw(ctx, w, h, progress, theme());
  };
  const stop = onVisible(canvas, () => tween(1400, (q) => { progress = q; paint(); }));
  const onTheme = () => paint();
  document.addEventListener('themechange', onTheme);
  const ro = new ResizeObserver(paint); ro.observe(canvas);
  return () => { stop(); ro.disconnect(); document.removeEventListener('themechange', onTheme); };
}

export const GLYPH_NAMES = Object.keys(GLYPHS);
