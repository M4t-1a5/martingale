// Martingale — moteur 3D filaire maison (Canvas 2D, sans WebGL ni bibliothèque).
// Projection perspective, rotation à la souris, brouillard de profondeur,
// tracés groupés par teinte pour rester à 60 images par seconde.

import { theme, withAlpha, reducedMotion, onVisible, easeOutExpo } from '../util.js';
import { styleSurface, nelsonSiegel, normPdf } from '../../shared/quant.js';

const lerp = (a, b, t) => a + (b - a) * t;

/** Surfaces de couverture, une par famille de modèles. z est normalisé dans [0, 1]. */
export const COVERS = {
  volatilite: {
    caption: 'Nappe de volatilité implicite, stylisée', labels: ['Strike', 'Maturité', 'Vol.'],
    uTicks: [[0, '70 %'], [0.5, '100 %'], [1, '130 %']], vTicks: [[0, '1 m'], [0.5, '1 an'], [1, '2 ans']],
    z: (u, v, ph) => (styleSurface(Math.log(lerp(0.7, 1.3, u)), lerp(0.05, 2, v), ph) - 0.08) / 0.42,
    readout: (u, v, ph) => `K ${Math.round(lerp(70, 130, u))} % · T ${lerp(0.05, 2, v).toFixed(2).replace('.', ',')} an · σ ${(styleSurface(Math.log(lerp(0.7, 1.3, u)), lerp(0.05, 2, v), ph) * 100).toFixed(1).replace('.', ',')} %`,
  },
  taux: {
    caption: 'Courbes des taux successives, modèle de Nelson-Siegel', labels: ['Maturité', 'Date', 'Taux'],
    uTicks: [[0, '0'], [0.5, '15 ans'], [1, '30 ans']], vTicks: [[0, 'passé'], [1, 'présent']],
    _y: (u, v, ph) => nelsonSiegel(lerp(0.1, 30, u), { b0: 0.035 + 0.008 * Math.sin(v * 4 + ph * 0.5), b1: -0.02 * Math.cos(v * 3 + ph * 0.3), b2: 0.02 * Math.sin(v * 5 - ph * 0.4), lambda: 2.2 }),
    z(u, v, ph) { return (this._y(u, v, ph) - 0.0) / 0.07; },
    readout(u, v, ph) { return `τ ${lerp(0.1, 30, u).toFixed(1).replace('.', ',')} ans · y ${(this._y(u, v, ph) * 100).toFixed(2).replace('.', ',')} %`; },
  },
  risque: {
    caption: 'Densité des rendements sous volatilité changeante', labels: ['Rendement', 'Temps', 'Densité'],
    uTicks: [[0, '−6 %'], [0.5, '0'], [1, '+6 %']], vTicks: [[0, 't₀'], [1, 't₁']],
    _s: (v, ph) => 0.011 + 0.009 * (0.5 + 0.5 * Math.sin(v * 7 + ph * 0.6)) ** 2,
    z(u, v, ph) { const s = this._s(v, ph), x = lerp(-0.06, 0.06, u); return normPdf(x / s) / s / 40; },
    readout(u, v, ph) { return `r ${(lerp(-6, 6, u)).toFixed(1).replace('.', ',')} % · σ jour ${(this._s(v, ph) * 100).toFixed(2).replace('.', ',')} %`; },
  },
  portefeuille: {
    caption: 'Densité jointe de deux actifs corrélés', labels: ['Actif A', 'Actif B', 'Densité'],
    uTicks: [[0, '−3σ'], [0.5, '0'], [1, '+3σ']], vTicks: [[0, '−3σ'], [0.5, '0'], [1, '+3σ']],
    _r: (ph) => 0.75 * Math.sin(ph * 0.35),
    z(u, v, ph) { const r = this._r(ph), x = lerp(-3, 3, u), y = lerp(-3, 3, v); return Math.exp(-(x * x - 2 * r * x * y + y * y) / (2 * (1 - r * r))) * 0.98; },
    readout(u, v, ph) { return `ρ ${this._r(ph).toFixed(2).replace('.', ',')} · (${lerp(-3, 3, u).toFixed(1).replace('.', ',')} ; ${lerp(-3, 3, v).toFixed(1).replace('.', ',')})`; },
  },
  microstructure: {
    caption: 'Profondeur cumulée du carnet d’ordres', labels: ['Prix', 'Temps', 'Profondeur'],
    uTicks: [[0, 'bid'], [0.5, 'mid'], [1, 'ask']], vTicks: [[0, 'ouverture'], [1, 'clôture']],
    _mid: (v, ph) => 0.5 + 0.08 * Math.sin(v * 6 + ph * 0.5),
    z(u, v, ph) { const d = Math.abs(u - this._mid(v, ph)); return Math.min(1, (d * 2.4) ** 1.4 * (0.75 + 0.25 * Math.sin(v * 9 + ph))); },
    readout(u, v, ph) { const d = u - this._mid(v, ph); return `${d < 0 ? 'bid' : 'ask'} · ${Math.abs(d * 100).toFixed(1).replace('.', ',')} ticks du mid`; },
  },
  strategie: {
    caption: 'Densité de transition d’Ornstein-Uhlenbeck', labels: ['Écart', 'Horizon', 'Densité'],
    uTicks: [[0, '−2'], [0.5, '0'], [1, '+2']], vTicks: [[0, '0'], [1, 'T']],
    _m: (v, ph) => { const t = lerp(0.02, 1.6, v); return { mu: 1.6 * Math.exp(-2.2 * t) * Math.cos(ph * 0.3), s: Math.sqrt(0.36 * (1 - Math.exp(-4.4 * t)) / 4.4) + 0.05 }; },
    z(u, v, ph) { const { mu, s } = this._m(v, ph), x = lerp(-2, 2, u); return Math.min(1, normPdf((x - mu) / s) / s / 2.6); },
    readout(u, v, ph) { const { mu } = this._m(v, ph); return `x ${lerp(-2, 2, u).toFixed(2).replace('.', ',')} · moyenne ${mu.toFixed(2).replace('.', ',')}`; },
  },
};
COVERS.pricing = COVERS.volatilite;

export class Surface3D {
  constructor(canvas, { surface, nu = 44, nv = 30, onReadout = () => {}, interactive = true, intro = true } = {}) {
    this.canvas = canvas; this.s = surface; this.nu = nu; this.nv = nv; this.onReadout = onReadout;
    this.yaw = -0.72; this.pitch = 0.58; this.phase = 0; this.introT = intro && !reducedMotion() ? 0 : 1;
    this.running = false; this.visible = true; this.hover = null; this.drag = null;
    this.ro = new ResizeObserver(() => this.frame()); this.ro.observe(canvas);
    this.onTheme = () => this.frame();
    document.addEventListener('themechange', this.onTheme);
    if (interactive) this.bind();
    this.stopVis = onVisible(canvas, (v) => { this.visible = v; if (v) this.start(); }, { once: false, threshold: 0 });
    this.frame();
  }

  destroy() { this.running = false; this.ro.disconnect(); this.stopVis(); document.removeEventListener('themechange', this.onTheme); }

  bind() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => { this.drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointerup', () => { this.drag = null; });
    c.addEventListener('pointercancel', () => { this.drag = null; });
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      if (this.drag) {
        this.yaw = this.drag.yaw + (e.clientX - this.drag.x) * 0.008;
        this.pitch = Math.max(0.12, Math.min(1.25, this.drag.pitch + (e.clientY - this.drag.y) * 0.006));
      }
      this.hover = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (!this.running) this.frame();
    });
    c.addEventListener('pointerleave', () => { this.hover = null; this.onReadout(''); if (!this.running) this.frame(); });
  }

  start() {
    if (this.running) return;
    if (reducedMotion()) { this.introT = 1; this.frame(); return; }
    this.running = true;
    let last = performance.now();
    const loop = (now) => {
      if (!this.running || !this.visible || document.hidden) { this.running = false; return; }
      const dt = Math.min(64, now - last); last = now;
      if (this.introT < 1) this.introT = Math.min(1, this.introT + dt / 1900);
      this.phase += dt * 0.00045;
      if (!this.drag) this.yaw += dt * 0.000055;
      this.frame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  project(u, v, z, W, H) {
    const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const X = (u - 0.5) * 2, Y = (v - 0.5) * 2 * 0.82, Z = (z - 0.35) * 1.05;
    const x1 = X * cy - Y * sy, y1 = X * sy + Y * cy;
    const depth = y1 * cp - Z * sp;           // vers l’arrière
    const up = y1 * sp + Z * cp;
    const D = 3.6, f = Math.min(W, H * 1.4) * 1.05;
    const k = f / (D + depth);
    return { x: W * 0.5 + x1 * k, y: H * 0.54 - up * k, depth };
  }

  frame() {
    const c = this.canvas, dpr = Math.min(devicePixelRatio || 1, 2);
    const W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const t = theme();
    const { nu, nv, s } = this;
    const amp = easeOutExpo(this.introT);
    const P = new Array((nu + 1) * (nv + 1));
    const Z = new Float32Array(P.length);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      const z = Math.max(0, Math.min(1.15, s.z(u, v, this.phase))) * amp;
      Z[j * (nu + 1) + i] = z;
      P[j * (nu + 1) + i] = this.project(u, v, z, W, H);
    }

    // Plancher et cadre
    const corner = (u, v, z = 0) => this.project(u, v, z, W, H);
    const base = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
    ctx.strokeStyle = withAlpha(t.ruleStrong, 0.9); ctx.lineWidth = 1;
    ctx.beginPath(); base.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = withAlpha(t.ruleStrong, 0.35);
    ctx.beginPath();
    for (let k = 1; k < 6; k++) {
      const a = corner(k / 6, 0), b = corner(k / 6, 1); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      const c2 = corner(0, k / 6), d = corner(1, k / 6); ctx.moveTo(c2.x, c2.y); ctx.lineTo(d.x, d.y);
    }
    ctx.stroke();

    // Filaire, groupé par seaux (profondeur × hauteur) pour limiter les changements d’état
    const BUCKETS = 7, buckets = Array.from({ length: BUCKETS * 2 }, () => []);
    let dmin = Infinity, dmax = -Infinity;
    for (const p of P) { if (p.depth < dmin) dmin = p.depth; if (p.depth > dmax) dmax = p.depth; }
    const seg = (a, b, za, zb) => {
      const pa = P[a], pb = P[b];
      const near = 1 - ((pa.depth + pb.depth) / 2 - dmin) / (dmax - dmin || 1);
      const hot = (za + zb) / 2 > 0.62 ? 1 : 0;
      const k = Math.min(BUCKETS - 1, Math.floor(near * BUCKETS));
      buckets[hot * BUCKETS + k].push(pa.x, pa.y, pb.x, pb.y);
    };
    for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; seg(a, a + 1, Z[a], Z[a + 1]); }
    for (let i = 0; i <= nu; i += 2) for (let j = 0; j < nv; j++) { const a = j * (nu + 1) + i; seg(a, a + nu + 1, Z[a], Z[a + nu + 1]); }
    buckets.forEach((arr, idx) => {
      if (!arr.length) return;
      const hot = idx >= BUCKETS, k = idx % BUCKETS;
      ctx.strokeStyle = hot ? t.accent : t.ink;
      ctx.globalAlpha = (hot ? 0.28 : 0.1) + (k / (BUCKETS - 1)) * (hot ? 0.62 : 0.42);
      ctx.lineWidth = hot ? 1.1 : 0.8;
      ctx.beginPath();
      for (let q = 0; q < arr.length; q += 4) { ctx.moveTo(arr[q], arr[q + 1]); ctx.lineTo(arr[q + 2], arr[q + 3]); }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;

    // Graduations
    ctx.font = `400 10.5px ${t.mono}`; ctx.fillStyle = t.ink3; ctx.textBaseline = 'middle';
    for (const [u, lab] of s.uTicks) { const p = corner(u, 0); ctx.textAlign = 'center'; ctx.fillText(lab, p.x, p.y + 14); }
    for (const [v, lab] of s.vTicks) { const p = corner(1, v); ctx.textAlign = 'left'; ctx.fillText(lab, p.x + 10, p.y + 4); }
    ctx.font = `500 9.5px ${t.ui}`; ctx.fillStyle = t.ink3;
    const lu = corner(0.5, -0.12), lv = corner(1.16, 0.5);
    ctx.textAlign = 'center'; ctx.fillText(s.labels[0].toUpperCase(), lu.x, lu.y + 10);
    ctx.textAlign = 'left'; ctx.fillText(s.labels[1].toUpperCase(), lv.x, lv.y);

    // Survol : sommet le plus proche, lignes iso surlignées, lecture des valeurs
    if (this.hover) {
      let best = -1, bd = 26 * 26;
      for (let q = 0; q < P.length; q++) { const dx = P[q].x - this.hover.x, dy = P[q].y - this.hover.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = q; } }
      if (best >= 0) {
        const i = best % (nu + 1), j = Math.floor(best / (nu + 1));
        ctx.strokeStyle = t.accent; ctx.lineWidth = 2; ctx.globalAlpha = 0.95;
        ctx.beginPath(); for (let ii = 0; ii <= nu; ii++) { const p = P[j * (nu + 1) + ii]; ii ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke();
        ctx.beginPath(); for (let jj = 0; jj <= nv; jj++) { const p = P[jj * (nu + 1) + i]; jj ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); } ctx.stroke();
        const p = P[best], f = corner(i / nu, j / nv, 0);
        ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.strokeStyle = t.ink2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(f.x, f.y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = t.paper3; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = t.accent; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
        this.onReadout(s.readout(i / nu, j / nv, this.phase));
      }
    }
    ctx.globalAlpha = 1;
  }
}
