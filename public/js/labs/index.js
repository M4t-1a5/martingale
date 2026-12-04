// Martingale — les laboratoires : un par modèle, calculés en direct dans le navigateur.
// Chaque laboratoire déclare ses curseurs et une fonction render(params) → { spec, readouts }.

import * as Q from '../../shared/quant.js';
import { fmt, pct, bps } from '../util.js';
import { xsOf } from '../charts/plot.js';

const F = (d) => (v) => fmt(v, d);
const P = (d) => (v) => pct(v, d);
const range = (n) => Array.from({ length: n }, (_, i) => i);
const kurtosis = (xs) => { const m = Q.mean(xs); let s2 = 0, s4 = 0; for (const x of xs) { const d = x - m; s2 += d * d; s4 += d ** 4; } s2 /= xs.length; s4 /= xs.length; return s4 / (s2 * s2) - 3; };
const skewness = (xs) => { const m = Q.mean(xs); let s2 = 0, s3 = 0; for (const x of xs) { const d = x - m; s2 += d * d; s3 += d ** 3; } s2 /= xs.length; s3 /= xs.length; return s3 / s2 ** 1.5; };
function ols(X, y) {
  const k = X[0].length;
  const XtX = range(k).map((a) => range(k).map((b) => X.reduce((s, r) => s + r[a] * r[b], 0)));
  const Xty = range(k).map((a) => X.reduce((s, r, i) => s + r[a] * y[i], 0));
  const beta = Q.matVec(Q.matInv(XtX), Xty);
  const fitted = X.map((r) => Q.dot(r, beta));
  const my = Q.mean(y);
  const ssr = y.reduce((s, v, i) => s + (v - fitted[i]) ** 2, 0), sst = y.reduce((s, v) => s + (v - my) ** 2, 0);
  return { beta, fitted, r2: 1 - ssr / sst };
}
const pathSeries = (paths, T = 1) => paths.map((p) => ({ xs: xsOf(p.length, 0, T), ys: p }));
// Rendements de Student à volatilité 1 %/jour, mis en cache par degré de liberté (le curseur reste fluide).
const studentCache = new Map();
function studentReturns(df) {
  if (!studentCache.has(df)) {
    const g = Q.rng(77), n = 20000, scale = 0.01 * Math.sqrt((df - 2) / df);
    const rets = new Float64Array(n);
    for (let i = 0; i < n; i++) { let c = 0; for (let k = 0; k < df; k++) c += g.normal() ** 2; rets[i] = (scale * g.normal()) / Math.sqrt(c / df); }
    studentCache.set(df, rets);
  }
  return studentCache.get(df);
}

export const LABS = {
  'black-scholes': {
    controls: [
      { id: 'S', label: 'Prix de l’action S', min: 50, max: 150, step: 1, value: 100, format: F(0) },
      { id: 'K', label: 'Prix d’exercice K', min: 50, max: 150, step: 1, value: 100, format: F(0) },
      { id: 'sigma', label: 'Volatilité σ', min: 0.05, max: 0.8, step: 0.01, value: 0.2, format: P(0) },
      { id: 'T', label: 'Maturité T', min: 0.05, max: 3, step: 0.05, value: 1, format: (v) => `${fmt(v, 2)} an` },
      { id: 'r', label: 'Taux r', min: 0, max: 0.1, step: 0.0025, value: 0.03, format: P(2) },
    ],
    render({ S, K, sigma, T, r }) {
      const xs = xsOf(161, 40, 160);
      const val = Array.from(xs, (s) => Q.blackScholes({ S: s, K, T, r, sigma }).price);
      const pay = Array.from(xs, (s) => Math.max(s - K, 0));
      const del = Array.from(xs, (s) => Q.blackScholes({ S: s, K, T, r, sigma }).delta);
      const g = Q.blackScholes({ S, K, T, r, sigma });
      return {
        spec: { panes: [
          { weight: 2.2, x: { name: 'S', format: F(0) }, y: { label: 'Valeur du call', min: 0 }, layers: [
            { type: 'area', xs, ys: val, color: 'accent', label: 'Valeur aujourd’hui', fillAlpha: 0.12 },
            { type: 'line', xs, ys: pay, color: 'ink3', dash: true, width: 1.5, label: 'Payoff à l’échéance' },
            { type: 'vline', x: K, color: 'rule', label: 'K' },
            { type: 'marker', x: S, y: g.price, color: 'accent', text: `${fmt(g.price, 2)} €` },
          ] },
          { weight: 1, x: { label: 'Prix de l’action', format: F(0) }, y: { label: 'Delta', min: 0, max: 1, ticks: [0, 0.5, 1] }, layers: [
            { type: 'line', xs, ys: del, color: 'teal', label: 'Delta', legend: false },
            { type: 'marker', x: S, y: g.delta, color: 'teal', r: 4 },
          ] },
        ] },
        readouts: [['Prix', `${fmt(g.price, 2)} €`, true], ['Delta Δ', fmt(g.delta, 3)], ['Gamma Γ', fmt(g.gamma, 4)], ['Vega (1 pt)', fmt(g.vega / 100, 3)], ['Thêta / jour', fmt(g.theta / 365, 3)], ['Proba. ITM N(d₂)', pct(Q.normCdf(g.d2), 1)]],
      };
    },
  },

  binomial: {
    height: 420,
    controls: [
      { id: 'steps', label: 'Nombre de pas', min: 1, max: 7, step: 1, value: 4, format: F(0) },
      { id: 'sigma', label: 'Volatilité σ', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: P(0) },
      { id: 'K', label: 'Prix d’exercice K', min: 80, max: 120, step: 1, value: 100, format: F(0) },
    ],
    render({ steps, sigma, K }) {
      const S = 100, T = 1, r = 0.03;
      const res = Q.crr({ S, K, T, r, sigma, steps, keepTree: true });
      const bs = Q.blackScholes({ S, K, T, r, sigma }).price;
      const conv = range(120).map((n) => Q.crr({ S, K, T, r, sigma, steps: n + 1 }).price);
      const lo = Math.log(S) - (steps + 0.6) * Math.log(res.u), hi = Math.log(S) + (steps + 0.6) * Math.log(res.u);
      const tree = {
        type: 'custom',
        draw(ctx, p) {
          const node = (i, j) => [p.sx(i), p.sy(Math.log(S) + (2 * j - i) * Math.log(res.u))];
          ctx.strokeStyle = p.color('rule'); ctx.lineWidth = 1;
          for (let i = 0; i < steps; i++) for (let j = 0; j <= i; j++) {
            const [x, y] = node(i, j); const [xu, yu] = node(i + 1, j + 1); const [xd, yd] = node(i + 1, j);
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(xu, yu); ctx.moveTo(x, y); ctx.lineTo(xd, yd); ctx.stroke();
          }
          const vmax = Math.max(...res.tree.flat(), 1);
          const rad = Math.max(7, Math.min(14, Math.abs(p.sy(0) - p.sy(2 * Math.log(res.u))) / 2 - 1.5));
          for (let i = 0; i <= steps; i++) for (let j = 0; j <= i; j++) {
            const [x, y] = node(i, j); const v = res.tree[i][j];
            ctx.fillStyle = p.t.paper3; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = v > 0 ? p.color('accent') : p.color('rule'); ctx.globalAlpha = 0.3 + 0.7 * (v / vmax); ctx.lineWidth = 1.5;
            ctx.stroke(); ctx.globalAlpha = 1;
            ctx.fillStyle = p.t.ink; ctx.font = `500 ${rad >= 12 ? 9.5 : 8}px ${p.t.mono}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(fmt(v, v >= 10 ? 0 : 1), x, y);
          }
        },
      };
      return {
        spec: { hover: true, panes: [
          { weight: 2, x: { min: -0.3, max: steps + 0.3, ticks: range(steps + 1), format: (v) => `t${v}`, show: true }, y: { min: lo, max: hi, ticks: [], label: 'Arbre (valeur de l’option à chaque nœud)' }, layers: [tree] },
          { weight: 1, x: { label: 'Nombre de pas', min: 1, max: 120, format: F(0) }, y: { label: 'Prix CRR' }, layers: [
            { type: 'line', xs: range(120).map((n) => n + 1), ys: conv, color: 'accent', width: 1.5, label: 'Prix de l’arbre' },
            { type: 'hline', y: bs, color: 'ink2', label: 'Black-Scholes' },
          ] },
        ] },
        readouts: [['Prix de l’arbre', fmt(res.price, 3), true], ['Black-Scholes', fmt(bs, 3)], ['Écart', fmt(res.price - bs, 3, { sign: true })], ['Proba. p', fmt(res.p, 3)]],
      };
    },
  },

  'monte-carlo': {
    controls: [
      { id: 'logn', label: 'Nombre de simulations', min: 2, max: 5, step: 0.1, value: 4, format: (v) => fmt(Math.round(10 ** v), 0) },
      { id: 'anti', label: 'Variables antithétiques', options: [['oui', true], ['non', false]], value: true },
    ],
    render({ logn, anti }) {
      const S = 100, K = 105, T = 1, r = 0.03, sigma = 0.2;
      const n = Math.round(10 ** logn);
      const mc = Q.mcPrice({ S, K, T, r, sigma, n, antithetic: anti, checkpoints: 80 });
      const bs = Q.blackScholes({ S, K, T, r, sigma }).price;
      const xs = mc.running.map((p) => p.n);
      return {
        spec: { panes: [{ x: { label: 'Trajectoires simulées', name: 'n', format: F(0), min: 0, max: n }, y: { label: 'Estimation du prix', min: bs - 4, max: bs + 4 }, layers: [
          { type: 'band', xs, lo: mc.running.map((p) => p.lo), hi: mc.running.map((p) => p.hi), color: 'accent', fillAlpha: 0.12 },
          { type: 'line', xs, ys: mc.running.map((p) => p.price), color: 'accent', label: 'Estimation Monte Carlo' },
          { type: 'hline', y: bs, color: 'ink2', dash: false, label: `Prix exact ${fmt(bs, 3)}` },
        ] }] },
        readouts: [['Estimation', fmt(mc.price, 3), true], ['Exact (BS)', fmt(bs, 3)], ['Erreur type', fmt(mc.stderr, 4)], ['Écart', fmt(mc.price - bs, 3, { sign: true })]],
      };
    },
  },

  heston: {
    controls: [
      { id: 'rho', label: 'Corrélation ρ', min: -0.95, max: 0.5, step: 0.05, value: -0.7, format: F(2) },
      { id: 'xi', label: 'Vol. de la vol. ξ', min: 0.1, max: 1.2, step: 0.05, value: 0.6, format: F(2) },
      { id: 'kappa', label: 'Rappel κ', min: 0.3, max: 6, step: 0.1, value: 2, format: F(1) },
    ],
    render({ rho, xi, kappa }) {
      const theta = 0.04;
      const { S, V } = Q.hestonPaths({ rho, xi, kappa, theta, v0: 0.04, n: 7, seed: 3 });
      const vol = V.map((v) => Array.from(v, (x) => Math.sqrt(Math.max(x, 0))));
      const hi = 2;
      const ls = (arr) => arr.map((p, k) => ({ xs: xsOf(p.length, 0, 1), ys: p, alpha: k === hi ? 1 : 0.22 }));
      const dS = [], dv = [];
      for (let i = 1; i < S[hi].length; i++) { dS.push(Math.log(S[hi][i] / S[hi][i - 1])); dv.push(V[hi][i] - V[hi][i - 1]); }
      const feller = 2 * kappa * theta - xi * xi;
      return {
        spec: { panes: [
          { weight: 1.3, x: { show: false }, y: { label: 'Prix', format: F(0) }, layers: [{ type: 'lines', series: ls(S), color: 'ink2', width: 1.2 }, { type: 'line', xs: xsOf(S[hi].length, 0, 1), ys: S[hi], color: 'accent', width: 1.6, label: 'Trajectoire suivie', legend: false, format: F(1) }] },
          { weight: 1, x: { label: 'Temps (années)', format: F(1) }, y: { label: 'Volatilité instantanée', format: P(0), min: 0 }, layers: [{ type: 'lines', series: ls(vol), color: 'ink2', width: 1.2 }, { type: 'line', xs: xsOf(vol[hi].length, 0, 1), ys: vol[hi], color: 'ochre', width: 1.6, label: 'Volatilité suivie', legend: false, format: P(1) }, { type: 'hline', y: Math.sqrt(theta), color: 'ink3', label: '√θ = 20 %' }] },
        ] },
        readouts: [['Corr. réalisée', fmt(Q.correlation(dS, dv), 2), true], ['Condition de Feller', feller > 0 ? 'respectée' : 'violée'], ['2κθ', fmt(2 * kappa * theta, 3)], ['ξ²', fmt(xi * xi, 3)]],
      };
    },
  },

  'local-vol': {
    controls: [
      { id: 'skew', label: 'Pente du smile', min: -0.4, max: 0, step: 0.01, value: -0.18, format: F(2) },
      { id: 'curv', label: 'Courbure', min: 0, max: 1.2, step: 0.02, value: 0.4, format: F(2) },
      { id: 'atm', label: 'Volatilité à la monnaie', min: 0.08, max: 0.5, step: 0.01, value: 0.2, format: P(0) },
    ],
    render({ skew, curv, atm }) {
      const xs = xsOf(121, 0.7, 1.3);
      const k = Array.from(xs, (K) => Math.log(K));
      const imp = k.map((x) => Math.max(0.02, atm + skew * x + curv * x * x));
      const loc = k.map((x) => Math.max(0.02, atm + 2 * skew * x + 3 * curv * x * x));
      return {
        spec: { panes: [{ x: { label: 'Strike / forward', name: 'K/F', format: P(0) }, y: { label: 'Volatilité', format: P(0) }, layers: [
          { type: 'line', xs, ys: imp, color: 'accent', label: 'Volatilité implicite', format: P(1) },
          { type: 'line', xs, ys: loc, color: 'ochre', dash: true, label: 'Volatilité locale (règle des deux)', format: P(1) },
          { type: 'vline', x: 1, color: 'rule', label: 'À la monnaie' },
        ] }] },
        readouts: [['σ implicite ATM', pct(atm, 1), true], ['Pente implicite', fmt(skew, 2)], ['Pente locale', fmt(2 * skew, 2)], ['σ impl. à 80 %', pct(imp[20], 1)]],
      };
    },
  },

  sabr: {
    controls: [
      { id: 'atm', label: 'Niveau σ ATM', min: 0.1, max: 0.6, step: 0.01, value: 0.3, format: P(0) },
      { id: 'beta', label: 'Exposant β', min: 0, max: 1, step: 0.05, value: 0.5, format: F(2) },
      { id: 'rho', label: 'Corrélation ρ', min: -0.9, max: 0.9, step: 0.05, value: -0.3, format: F(2) },
      { id: 'nu', label: 'Vol. de la vol. ν', min: 0.05, max: 1.5, step: 0.05, value: 0.5, format: F(2) },
    ],
    render({ atm, beta, rho, nu }) {
      const Fw = 0.03, T = 1, alpha = atm * Fw ** (1 - beta);
      const xs = xsOf(111, 0.008, 0.07);
      const ys = Array.from(xs, (K) => Q.sabrVol({ F: Fw, K, T, alpha, beta, rho, nu }));
      return {
        spec: { panes: [{ x: { label: 'Strike (taux)', name: 'K', format: P(1) }, y: { label: 'Volatilité implicite (Black)', format: P(0) }, layers: [
          { type: 'area', xs, ys, color: 'accent', label: 'Smile SABR', fillAlpha: 0.1, format: P(1), y0: 0 },
          { type: 'vline', x: Fw, color: 'rule', label: 'Forward 3 %' },
        ] }] },
        readouts: [['α', fmt(alpha, 4), true], ['σ à 1,5 %', pct(Q.sabrVol({ F: Fw, K: 0.015, T, alpha, beta, rho, nu }), 1)], ['σ ATM', pct(Q.sabrVol({ F: Fw, K: Fw, T, alpha, beta, rho, nu }), 1)], ['σ à 6 %', pct(Q.sabrVol({ F: Fw, K: 0.06, T, alpha, beta, rho, nu }), 1)]],
      };
    },
  },

  jumps: {
    controls: [
      { id: 'lambda', label: 'Sauts par an λ', min: 0, max: 12, step: 0.5, value: 3, format: F(1) },
      { id: 'muJ', label: 'Saut moyen', min: -0.2, max: 0.05, step: 0.01, value: -0.06, format: P(0) },
      { id: 'sigJ', label: 'Dispersion des sauts', min: 0.01, max: 0.2, step: 0.01, value: 0.06, format: P(0) },
    ],
    render({ lambda, muJ, sigJ }) {
      const { paths, jumps } = Q.mertonJumpPaths({ lambda, muJ, sigJ, n: 6, sigma: 0.15 });
      const long = Q.mertonJumpPaths({ lambda, muJ, sigJ, n: 1, steps: 6000, T: 6000 / 252, sigma: 0.15, seed: 9 }).paths[0];
      const rets = []; for (let i = 1; i < long.length; i++) rets.push(Math.log(long[i] / long[i - 1]));
      const sd = Q.std(rets), m = Q.mean(rets);
      const bins = Q.histogram(rets, 60, m - 6 * sd, m + 6 * sd).map((b) => ({ ...b, y: b.density }));
      const nx = xsOf(120, m - 6 * sd, m + 6 * sd);
      return {
        spec: { panes: [
          { weight: 1.2, x: { label: 'Temps (années)', format: F(1), show: true }, y: { label: 'Prix', format: F(0) }, layers: [
            { type: 'lines', series: pathSeries(paths), color: 'ink2', width: 1.1, alpha: 0.55 },
            { type: 'points', xs: jumps.map((j) => j.i / 252), ys: jumps.map((j) => paths[j.path][j.i]), color: 'neg', r: 3, alpha: 0.9, hover: false },
          ] },
          { weight: 1, x: { label: 'Rendement quotidien', format: P(1) }, y: { label: 'Densité', ticks: [] }, layers: [
            { type: 'bars', bins, color: 'accent', alpha: 0.75, tooltip: (b) => `${pct(b.x0, 2)} à ${pct(b.x1, 2)}` },
            { type: 'line', xs: nx, ys: Array.from(nx, (x) => Q.normPdf((x - m) / sd) / sd), color: 'ink', width: 1.4, label: 'Loi normale de même variance', hover: false },
          ] },
        ] },
        readouts: [['Kurtosis excédentaire', fmt(kurtosis(rets), 2), true], ['Asymétrie', fmt(skewness(rets), 2)], ['Sauts (6 trajectoires)', fmt(jumps.length, 0)], ['Vol. annualisée', pct(sd * Math.sqrt(252), 1)]],
      };
    },
  },

  rough: {
    controls: [{ id: 'H', label: 'Exposant de Hurst H', min: 0.05, max: 0.5, step: 0.01, value: 0.1, format: F(2) }],
    render({ H }) {
      const n = 256;
      const rough = Q.fbmPath({ H, n, seed: 9 }), smooth = Q.fbmPath({ H: 0.5, n, seed: 9 });
      // Estimation de H par la pente du variogramme log-log
      const lags = [1, 2, 4, 8, 16], lx = [], ly = [];
      for (const d of lags) { let s = 0; for (let i = d; i <= n; i++) s += (rough[i] - rough[i - d]) ** 2; lx.push(Math.log(d)); ly.push(Math.log(s / (n - d + 1))); }
      const Hhat = Q.linreg(lx, ly).slope / 2;
      const xs = xsOf(n + 1, 0, 1);
      return {
        spec: { panes: [{ x: { label: 'Temps', format: F(1) }, y: { label: 'Log-volatilité (centrée)', format: F(1) }, layers: [
          { type: 'line', xs, ys: smooth, color: 'ink3', width: 1.3, label: 'Brownien, H = 0,5' },
          { type: 'line', xs, ys: rough, color: 'accent', width: 1.3, label: `Rugueux, H = ${fmt(H, 2)}` },
        ] }] },
        readouts: [['H choisi', fmt(H, 2), true], ['H estimé (variogramme)', fmt(Hhat, 2)], ['Marchés (GJR 2018)', '≈ 0,1'], ['Mouvement brownien', '0,5']],
      };
    },
  },

  vasicek: {
    controls: [
      { id: 'r0', label: 'Taux court initial r₀', min: -0.01, max: 0.08, step: 0.0025, value: 0.045, format: P(2) },
      { id: 'theta', label: 'Niveau de long terme θ', min: 0, max: 0.06, step: 0.0025, value: 0.03, format: P(2) },
      { id: 'kappa', label: 'Rappel κ', min: 0.05, max: 2, step: 0.05, value: 0.5, format: F(2) },
      { id: 'sigma', label: 'Volatilité σ', min: 0.001, max: 0.03, step: 0.001, value: 0.01, format: P(1) },
    ],
    render({ r0, theta, kappa, sigma }) {
      const paths = Q.vasicekPaths({ r0, kappa, theta, sigma, n: 14 });
      const taus = xsOf(60, 0.25, 30);
      const curve = Array.from(taus, (tau) => Q.vasicekYield({ r: r0, kappa, theta, sigma }, tau));
      const m10 = theta + (r0 - theta) * Math.exp(-kappa * 10), s10 = sigma * Math.sqrt((1 - Math.exp(-2 * kappa * 10)) / (2 * kappa));
      return {
        spec: { panes: [
          { weight: 1.2, x: { label: 'Années', format: F(0), show: true }, y: { label: 'Taux court simulé', format: P(1) }, layers: [
            { type: 'lines', series: pathSeries(paths, 10), color: 'ink2', width: 1, alpha: 0.35 },
            { type: 'hline', y: theta, color: 'accent', dash: false, label: 'θ' },
            { type: 'hline', y: 0, color: 'neg', label: '0 %' },
          ] },
          { weight: 1, x: { label: 'Maturité (années)', name: 'τ', format: F(0) }, y: { label: 'Courbe des taux zéro-coupon', format: P(2) }, layers: [
            { type: 'line', xs: taus, ys: curve, color: 'accent', label: 'Rendement', format: P(2) },
          ] },
        ] },
        readouts: [['Demi-vie', `${fmt(Math.log(2) / kappa, 1)} ans`, true], ['Taux 2 ans', pct(Q.vasicekYield({ r: r0, kappa, theta, sigma }, 2), 2)], ['Taux 10 ans', pct(Q.vasicekYield({ r: r0, kappa, theta, sigma }, 10), 2)], ['P(r < 0) à 10 ans', pct(Q.normCdf(-m10 / s10), 1)]],
      };
    },
  },

  'nelson-siegel': {
    controls: [
      { id: 'b0', label: 'Niveau β₀', min: 0, max: 0.08, step: 0.0025, value: 0.04, format: P(2) },
      { id: 'b1', label: 'Pente β₁', min: -0.05, max: 0.05, step: 0.0025, value: -0.02, format: P(2) },
      { id: 'b2', label: 'Courbure β₂', min: -0.05, max: 0.05, step: 0.0025, value: 0.015, format: P(2) },
      { id: 'lambda', label: 'Échelle λ', min: 0.3, max: 6, step: 0.1, value: 1.8, format: (v) => `${fmt(v, 1)} an` },
    ],
    render({ b0, b1, b2, lambda }) {
      const xs = xsOf(120, 0.1, 30);
      const f1 = (t) => { const x = t / lambda; return (1 - Math.exp(-x)) / x; };
      const f2 = (t) => f1(t) - Math.exp(-t / lambda);
      const y = Array.from(xs, (t) => Q.nelsonSiegel(t, { b0, b1, b2, lambda }));
      return {
        spec: { panes: [{ x: { label: 'Maturité (années)', name: 'τ', format: F(0) }, y: { label: 'Taux', format: P(1) }, layers: [
          { type: 'line', xs, ys: Array.from(xs, () => b0), color: 'ink3', dash: true, width: 1.4, label: 'Niveau', format: P(2) },
          { type: 'line', xs, ys: Array.from(xs, (t) => b1 * f1(t)), color: 'ochre', width: 1.4, label: 'Contribution pente', format: P(2) },
          { type: 'line', xs, ys: Array.from(xs, (t) => b2 * f2(t)), color: 'teal', width: 1.4, label: 'Contribution courbure', format: P(2) },
          { type: 'line', xs, ys: y, color: 'accent', width: 2.4, label: 'Courbe', format: P(2) },
        ] }] },
        readouts: [['Taux 2 ans', pct(Q.nelsonSiegel(2, { b0, b1, b2, lambda }), 2), true], ['Taux 10 ans', pct(Q.nelsonSiegel(10, { b0, b1, b2, lambda }), 2)], ['Pente 2-10 ans', bps(Q.nelsonSiegel(10, { b0, b1, b2, lambda }) - Q.nelsonSiegel(2, { b0, b1, b2, lambda }))], ['Taux très court', pct(b0 + b1, 2)]],
      };
    },
  },

  garch: {
    controls: [
      { id: 'alpha', label: 'Réaction α', min: 0.01, max: 0.3, step: 0.01, value: 0.09, format: F(2) },
      { id: 'beta', label: 'Persistance β', min: 0.5, max: 0.98, step: 0.01, value: 0.89, format: F(2) },
    ],
    render({ alpha, beta }) {
      if (alpha + beta > 0.995) beta = 0.995 - alpha;
      const lr = 0.01;
      const { returns, vol } = Q.garchSim({ omega: lr * lr * (1 - alpha - beta), alpha, beta, n: 750 });
      const xs = xsOf(750, 1, 750);
      const persist = alpha + beta;
      return {
        spec: { panes: [
          { weight: 1, x: { show: false }, y: { label: 'Rendement quotidien', format: P(0) }, layers: [{ type: 'line', xs, ys: returns, color: 'ink2', width: 0.9, label: 'Rendement', legend: false, format: P(2) }] },
          { weight: 1, x: { label: 'Jours', format: F(0) }, y: { label: 'Volatilité conditionnelle', format: P(1), min: 0 }, layers: [
            { type: 'area', xs, ys: vol, color: 'accent', label: 'σₜ', legend: false, format: P(2), fillAlpha: 0.18 },
            { type: 'hline', y: lr, color: 'ink2', label: 'Long terme 1 %' },
          ] },
        ] },
        readouts: [['Persistance α + β', fmt(persist, 3), true], ['Demi-vie d’un choc', `${fmt(Math.log(0.5) / Math.log(persist), 0)} jours`], ['Vol. annuelle long terme', pct(lr * Math.sqrt(252), 1)], ['Kurtosis excédentaire', fmt(kurtosis(returns), 2)]],
      };
    },
  },

  'var-es': {
    controls: [
      { id: 'conf', label: 'Niveau de confiance', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: P(1) },
      { id: 'df', label: 'Épaisseur des queues (ddl)', min: 3, max: 30, step: 1, value: 4, format: (v) => (v >= 30 ? '≈ normale' : `t de Student, ν = ${v}`) },
    ],
    render({ conf, df }) {
      const rets = studentReturns(df);
      const h = Q.varEs(rets, conf), nv = Q.normalVarEs({ sigma: Q.std(rets), alpha: conf });
      const bins = Q.histogram(rets, 90, -0.06, 0.06).map((b) => ({ ...b, y: b.density, color: b.x1 <= -h.var ? 'neg' : 'ink3', alpha: b.x1 <= -h.var ? 0.9 : 0.45 }));
      const nx = xsOf(160, -0.06, 0.06);
      return {
        spec: { panes: [{ x: { label: 'Rendement quotidien', format: P(0), min: -0.06, max: 0.06 }, y: { label: 'Densité', ticks: [] }, layers: [
          { type: 'bars', bins, color: 'ink3', tooltip: (b) => `${pct(b.x0, 2)} à ${pct(b.x1, 2)}` },
          { type: 'line', xs: nx, ys: Array.from(nx, (x) => Q.normPdf(x / Q.std(rets)) / Q.std(rets)), color: 'ink', width: 1.2, label: 'Hypothèse normale', hover: false },
          { type: 'vline', x: -h.var, color: 'accent', dash: false, width: 1.5, label: 'VaR', labelDy: 4 },
          { type: 'vline', x: -h.es, color: 'neg', dash: false, width: 1.5, label: 'ES', labelDy: 20 },
        ] }] },
        readouts: [['VaR historique', pct(h.var, 2), true], ['ES historique', pct(h.es, 2)], ['VaR normale', pct(nv.var, 2)], ['ES normale', pct(nv.es, 2)]],
      };
    },
  },

  'merton-credit': {
    controls: [
      { id: 'lev', label: 'Levier D / V', min: 0.2, max: 1.1, step: 0.01, value: 0.7, format: P(0) },
      { id: 'sigmaV', label: 'Volatilité des actifs σᵥ', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: P(0) },
      { id: 'T', label: 'Échéance de la dette', min: 1, max: 10, step: 0.5, value: 5, format: (v) => `${fmt(v, 1)} ans` },
    ],
    render({ lev, sigmaV, T }) {
      const V = 100, D = 100 * lev, r = 0.03;
      const m = Q.mertonCredit({ V, D, T, r, sigmaV });
      const paths = Q.gbmPaths({ S0: V, mu: r, sigma: sigmaV, T, steps: 120, n: 40, seed: 19 });
      const def = paths.filter((p) => p[p.length - 1] < D).length;
      return {
        spec: { panes: [{ x: { label: 'Années', format: F(0) }, y: { label: 'Valeur des actifs', format: F(0) }, layers: [
          { type: 'lines', series: pathSeries(paths.filter((p) => p[p.length - 1] >= D), T), color: 'ink2', width: 1, alpha: 0.3 },
          { type: 'lines', series: pathSeries(paths.filter((p) => p[p.length - 1] < D), T), color: 'neg', width: 1.2, alpha: 0.85 },
          { type: 'hline', y: D, color: 'ink', dash: false, width: 1.5, label: `Dette ${fmt(D, 0)}` },
        ] }] },
        readouts: [['Proba. de défaut', pct(m.pd, 1), true], ['Spread de crédit', bps(m.spread)], ['Valeur des actions', fmt(m.equity, 1)], ['Défauts simulés', `${def} / 40`]],
      };
    },
  },

  markowitz: {
    controls: [
      { id: 'corr', label: 'Corrélation moyenne', min: -0.2, max: 0.95, step: 0.05, value: 0.3, format: F(2) },
      { id: 'n', label: 'Portefeuilles aléatoires', min: 200, max: 3000, step: 100, value: 1500, format: F(0) },
    ],
    render({ corr, n }) {
      const mu = [0.05, 0.07, 0.09, 0.12], vols = [0.08, 0.13, 0.18, 0.26];
      const C = mu.map((_, i) => mu.map((__, j) => (i === j ? 1 : corr)));
      const cov = Q.covFrom(vols, C);
      const port = Q.randomPortfolios(mu, cov, n);
      const { frontier, minVar } = Q.markowitzFrontier(mu, cov, 80);
      const fr = frontier.filter((p) => p.vol <= 0.32);
      return {
        spec: { panes: [{ x: { label: 'Volatilité', name: 'σ', format: P(0), min: 0, max: 0.3 }, y: { label: 'Rendement espéré', name: 'μ', format: P(0), min: 0.02, max: 0.14 }, layers: [
          { type: 'points', xs: port.map((p) => p.vol), ys: port.map((p) => p.ret), color: 'ink3', r: 1.6, alpha: 0.35, tooltip: (i) => `σ ${pct(port[i].vol, 1)} · μ ${pct(port[i].ret, 1)}` },
          { type: 'line', xs: fr.map((p) => p.vol), ys: fr.map((p) => p.ret), color: 'accent', width: 2.2, label: 'Frontière efficiente', hover: false },
          { type: 'marker', x: minVar.vol, y: minVar.ret, color: 'accent', text: 'Variance minimale', align: 'right' },
          ...mu.map((m, i) => ({ type: 'marker', x: vols[i], y: m, color: 'ochre', r: 4, text: 'ABCD'[i] })),
        ] }] },
        readouts: [['σ minimale', pct(minVar.vol, 1), true], ['μ à σ minimale', pct(minVar.ret, 1)], ['σ moyenne des actifs', pct(Q.mean(vols), 1)], ['Gain de diversification', pct(1 - minVar.vol / vols[0], 0)]],
      };
    },
  },

  capm: {
    controls: [
      { id: 'beta', label: 'Bêta réel', min: 0, max: 2, step: 0.05, value: 1.3, format: F(2) },
      { id: 'idio', label: 'Risque spécifique (mensuel)', min: 0, max: 0.1, step: 0.005, value: 0.04, format: P(1) },
      { id: 'alpha', label: 'Alpha réel (mensuel)', min: -0.01, max: 0.01, step: 0.001, value: 0, format: P(1) },
    ],
    render({ beta, idio, alpha }) {
      const g = Q.rng(23), n = 120;
      const mk = [], st = [];
      for (let i = 0; i < n; i++) { const m = 0.006 + 0.045 * g.normal(); mk.push(m); st.push(alpha + beta * m + idio * g.normal()); }
      const { slope, intercept } = Q.linreg(mk, st);
      const rho = Q.correlation(mk, st);
      const lx = [-0.14, 0.14];
      return {
        spec: { panes: [{ x: { label: 'Excès de rendement du marché', name: 'marché', format: P(0), min: -0.15, max: 0.15 }, y: { label: 'Excès de rendement de l’action', name: 'action', format: P(0), min: -0.3, max: 0.3 }, layers: [
          { type: 'hline', y: 0, color: 'rule' }, { type: 'vline', x: 0, color: 'rule' },
          { type: 'points', xs: mk, ys: st, color: 'ink2', r: 3, alpha: 0.55 },
          { type: 'line', xs: lx, ys: lx.map((x) => intercept + slope * x), color: 'accent', width: 2, label: 'Droite de régression', hover: false, endLabel: `β = ${fmt(slope, 2)}` },
        ] }] },
        readouts: [['β estimé', fmt(slope, 2), true], ['α annualisé', pct(intercept * 12, 1, { sign: true })], ['R²', fmt(rho * rho, 2)], ['Risque diversifiable', pct(1 - rho * rho, 0)]],
      };
    },
  },

  'fama-french': {
    controls: [
      { id: 's', label: 'Exposition taille s', min: -0.5, max: 1.2, step: 0.05, value: 0.6, format: F(2) },
      { id: 'h', label: 'Exposition valeur h', min: -0.6, max: 1, step: 0.05, value: 0.4, format: F(2) },
      { id: 'noise', label: 'Bruit spécifique (mensuel)', min: 0.005, max: 0.05, step: 0.005, value: 0.015, format: P(1) },
    ],
    render({ s, h, noise }) {
      const g = Q.rng(29), n = 240, b = 1;
      const X = [], y = [];
      for (let i = 0; i < n; i++) {
        const mkt = 0.006 + 0.045 * g.normal(), smb = 0.002 + 0.03 * g.normal(), hml = 0.003 + 0.03 * g.normal();
        X.push([1, mkt, smb, hml]); y.push(b * mkt + s * smb + h * hml + noise * g.normal());
      }
      const fit = ols(X, y);
      const cum = (arr) => { let c = 1; return arr.map((r) => (c *= 1 + r)); };
      const xs = xsOf(n, 1, n);
      const names = ['Marché β', 'Taille s', 'Valeur h'];
      const truth = [b, s, h];
      const bins = names.flatMap((_, i) => [
        { x0: i * 3 + 0.2, x1: i * 3 + 1.2, y: truth[i], color: 'ink3' },
        { x0: i * 3 + 1.3, x1: i * 3 + 2.3, y: fit.beta[i + 1], color: 'accent' },
      ]);
      return {
        spec: { forceLegend: true, panes: [
          { weight: 1, x: { min: 0, max: 8.5, ticks: [1.25, 4.25, 7.25], format: (v) => names[Math.round((v - 1.25) / 3)] ?? '', show: true }, y: { label: 'Charges factorielles', format: F(1) }, layers: [
            { type: 'bars', bins, color: 'accent', tooltip: (bb) => `${bb.color === 'accent' ? 'Estimée' : 'Réelle'} : ${fmt(bb.y, 2)}` },
            { type: 'hline', y: 0, color: 'rule', dash: false },
            { type: 'line', xs: [], ys: [], color: 'ink3', label: 'Charge réelle', skipExtent: true },
            { type: 'line', xs: [], ys: [], color: 'accent', label: 'Charge estimée', skipExtent: true },
          ] },
          { weight: 1.1, x: { label: 'Mois', format: F(0) }, y: { label: 'Valeur cumulée', format: F(1) }, layers: [
            { type: 'line', xs, ys: cum(y), color: 'ink2', width: 1.4, label: 'Fonds', format: F(2) },
            { type: 'line', xs, ys: cum(fit.fitted), color: 'accent', width: 1.4, dash: true, label: 'Réplique factorielle', format: F(2) },
          ] },
        ] },
        readouts: [['R²', fmt(fit.r2, 2), true], ['α annualisé', pct(fit.beta[0] * 12, 2, { sign: true })], ['s estimé', fmt(fit.beta[2], 2)], ['h estimé', fmt(fit.beta[3], 2)]],
      };
    },
  },

  'black-litterman': {
    controls: [
      { id: 'q', label: 'Vue : B bat D de', min: 0, max: 0.1, step: 0.005, value: 0.06, format: P(1) },
      { id: 'conf', label: 'Confiance dans la vue', min: 0, max: 1, step: 0.05, value: 0.5, format: P(0) },
    ],
    render({ q, conf }) {
      const vols = [0.15, 0.18, 0.2, 0.12];
      const corr = [[1, 0.6, 0.5, 0.3], [0.6, 1, 0.55, 0.35], [0.5, 0.55, 1, 0.3], [0.3, 0.35, 0.3, 1]];
      const cov = Q.covFrom(vols, corr), wMkt = [0.4, 0.3, 0.2, 0.1], tau = 0.05;
      const Pm = [[0, 1, 0, -1]];
      const pSp = Q.dot(Pm[0], Q.matVec(cov, Pm[0])) * tau;
      const omega = [[pSp * (conf > 0.999 ? 0.001 : (1 - conf) / Math.max(conf, 0.001))]];
      const bl = Q.blackLitterman({ cov, wMkt, tau, P: Pm, Q: [q], omega });
      const bins = wMkt.flatMap((w, i) => [
        { x0: i * 3 + 0.2, x1: i * 3 + 1.2, y: w, color: 'ink3' },
        { x0: i * 3 + 1.3, x1: i * 3 + 2.3, y: bl.weights[i], color: 'accent' },
      ]);
      return {
        spec: { forceLegend: true, panes: [{ x: { min: 0, max: 11.5, ticks: [1.25, 4.25, 7.25, 10.25], format: (v) => `Actif ${'ABCD'[Math.round((v - 1.25) / 3)] ?? ''}` }, y: { label: 'Poids du portefeuille', format: P(0) }, layers: [
          { type: 'bars', bins, color: 'accent', tooltip: (bb) => `${bb.color === 'accent' ? 'Black-Litterman' : 'Marché'} : ${pct(bb.y, 1)}` },
          { type: 'hline', y: 0, color: 'rule', dash: false },
          { type: 'line', xs: [], ys: [], color: 'ink3', label: 'Poids de marché', skipExtent: true },
          { type: 'line', xs: [], ys: [], color: 'accent', label: 'Poids Black-Litterman', skipExtent: true },
        ] }] },
        readouts: [['Écart implicite B − D', pct(bl.prior[1] - bl.prior[3], 2), true], ['Écart a posteriori', pct(bl.posterior[1] - bl.posterior[3], 2)], ['Poids B', pct(bl.weights[1], 1)], ['Poids D', pct(bl.weights[3], 1)]],
      };
    },
  },

  kelly: {
    controls: [
      { id: 'p', label: 'Probabilité de gain p', min: 0.5, max: 0.7, step: 0.01, value: 0.55, format: P(0) },
      { id: 'b', label: 'Gain net par euro b', min: 0.5, max: 3, step: 0.1, value: 1, format: F(1) },
      { id: 'f', label: 'Fraction misée f', min: 0, max: 0.6, step: 0.01, value: 0.2, format: P(0) },
    ],
    render({ p, b, f }) {
      const fs = xsOf(121, 0, 0.6);
      const gs = Array.from(fs, (x) => Q.kellyGrowth({ p, b }, x));
      const fstar = Math.max(0, Q.kellyFraction({ p, b }));
      const paths = Q.kellyWealth({ p, b, f, n: 300, paths: 6 }).map((w) => Array.from(w, (x) => Math.log10(Math.max(x, 1e-6))));
      const star = Q.kellyWealth({ p, b, f: fstar, n: 300, paths: 1, seed: 17 })[0];
      return {
        spec: { panes: [
          { weight: 1, x: { label: 'Fraction misée', name: 'f', format: P(0), show: true }, y: { label: 'Croissance par pari', format: P(1) }, layers: [
            { type: 'hline', y: 0, color: 'rule', dash: false },
            { type: 'line', xs: fs, ys: gs, color: 'accent', label: 'g(f)', legend: false, format: P(2) },
            { type: 'vline', x: f, color: 'ink2', label: 'f choisi' },
            { type: 'marker', x: fstar, y: Q.kellyGrowth({ p, b }, fstar), color: 'accent', text: 'f*' },
          ] },
          { weight: 1.2, x: { label: 'Paris', format: F(0) }, y: { label: 'Richesse, échelle log (f choisi)', count: 4, format: (v) => `×${fmt(10 ** v, v < 0 ? Math.min(3, Math.ceil(-v)) : 0)}` }, layers: [
            { type: 'lines', series: paths.map((ys) => ({ xs: xsOf(ys.length, 0, 300), ys })), color: 'ink2', width: 1, alpha: 0.45 },
            { type: 'line', xs: xsOf(star.length, 0, 300), ys: Array.from(star, (x) => Math.log10(Math.max(x, 1e-6))), color: 'accent', width: 1.4, label: 'Trajectoire à f*', format: (v) => `×${fmt(10 ** v, 2)}` },
          ] },
        ] },
        readouts: [['Fraction de Kelly f*', pct(fstar, 1), true], ['Croissance à f*', pct(Q.kellyGrowth({ p, b }, fstar), 2)], ['Croissance à f', pct(Q.kellyGrowth({ p, b }, f), 2)], ['Croissance à 2f*', pct(Q.kellyGrowth({ p, b }, Math.min(0.99, 2 * fstar)), 2)]],
      };
    },
  },

  hrp: {
    controls: [{ id: 'block', label: 'Corrélation intra-groupe', min: 0.1, max: 0.95, step: 0.05, value: 0.7, format: F(2) }],
    render({ block }) {
      const groups = [0, 1, 2, 0, 2, 1, 0, 2];
      const vols = [0.12, 0.2, 0.15, 0.14, 0.3, 0.22, 0.1, 0.25];
      const corr = groups.map((gi, i) => groups.map((gj, j) => (i === j ? 1 : gi === gj ? block : 0.15)));
      const cov = Q.covFrom(vols, corr);
      const { order, weights } = Q.hrp(cov);
      const ivp = vols.map((v) => 1 / (v * v)); const sIv = Q.sum(ivp);
      const heat = {
        type: 'custom',
        draw(ctx, p) {
          const n = 8, size = Math.min((p.rect.x1 - p.rect.x0) / 2 - 24, p.rect.y1 - p.rect.y0 - 24), cell = size / n;
          const draw = (ord, ox, title) => {
            ctx.font = `500 10px ${p.t.ui}`; ctx.fillStyle = p.t.ink3; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
            ctx.fillText(title, ox, p.rect.y0 + 10);
            for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
              const c = corr[ord[a]][ord[b]];
              ctx.fillStyle = p.color('accent'); ctx.globalAlpha = 0.06 + 0.9 * Math.max(0, c) ** 1.4;
              ctx.fillRect(ox + b * cell + 1, p.rect.y0 + 16 + a * cell + 1, cell - 2, cell - 2);
            }
            ctx.globalAlpha = 1;
          };
          const orig = range(8);
          draw(orig, p.rect.x0, 'ORDRE D’ORIGINE');
          draw(order, p.rect.x0 + size + 40, 'APRÈS CLASSIFICATION');
        },
      };
      const bins = order.flatMap((i, k) => [
        { x0: k * 3 + 0.2, x1: k * 3 + 1.2, y: ivp[i] / sIv, color: 'ink3' },
        { x0: k * 3 + 1.3, x1: k * 3 + 2.3, y: weights[i], color: 'accent' },
      ]);
      return {
        spec: { forceLegend: true, panes: [
          { weight: 1.5, x: { min: 0, max: 1, ticks: [], show: false }, y: { min: 0, max: 1, ticks: [] }, layers: [heat] },
          { weight: 1, x: { min: 0, max: 23.5, ticks: order.map((_, k) => k * 3 + 1.25), format: (v) => `#${order[Math.round((v - 1.25) / 3)] + 1}` }, y: { label: 'Poids', format: P(0) }, layers: [
            { type: 'bars', bins, color: 'accent', tooltip: (bb) => `${bb.color === 'accent' ? 'HRP' : 'Variance inverse'} : ${pct(bb.y, 1)}` },
            { type: 'line', xs: [], ys: [], color: 'ink3', label: 'Variance inverse', skipExtent: true },
            { type: 'line', xs: [], ys: [], color: 'accent', label: 'HRP', skipExtent: true },
          ] },
        ] },
        readouts: [['Poids max.', pct(Math.max(...weights), 1), true], ['Poids min.', pct(Math.min(...weights), 1)], ['Somme', pct(Q.sum(weights), 0)], ['Actifs', '8 en 3 groupes']],
      };
    },
  },

  kyle: {
    controls: [
      { id: 'sv', label: 'Incertitude sur la valeur σᵥ', min: 1, max: 10, step: 0.5, value: 4, format: F(1) },
      { id: 'su', label: 'Volume non informé σᵤ', min: 1, max: 10, step: 0.5, value: 4, format: F(1) },
    ],
    render({ sv, su }) {
      const { lambda, beta } = Q.kyle({ sigmaV: sv, sigmaU: su });
      const g = Q.rng(37);
      const flow = [], val = [];
      for (let i = 0; i < 260; i++) { const v = sv * g.normal(), u = su * g.normal(); flow.push(beta * v + u); val.push(v); }
      const X = 3.2 * Math.SQRT2 * su, Y = 3.2 * sv;
      const lx = [-X, X];
      return {
        spec: { panes: [{ x: { label: 'Flux d’ordres net reçu (x + u)', name: 'flux', format: F(0), min: -X, max: X }, y: { label: 'Valeur fondamentale − prix initial', name: 'v − p₀', format: F(0), min: -Y, max: Y }, layers: [
          { type: 'hline', y: 0, color: 'rule' }, { type: 'vline', x: 0, color: 'rule' },
          { type: 'points', xs: flow, ys: val, color: 'ink2', r: 2.6, alpha: 0.5 },
          { type: 'line', xs: lx, ys: lx.map((x) => lambda * x), color: 'accent', width: 2, label: 'Prix fixé : p − p₀ = λ·flux', hover: false, endLabel: `λ = ${fmt(lambda, 2)}` },
        ] }] },
        readouts: [['λ de Kyle', fmt(lambda, 3), true], ['Intensité β', fmt(beta, 2)], ['Info. révélée', '50 %'], ['Gain espéré initié', fmt((sv * su) / 2, 1)]],
      };
    },
  },

  'almgren-chriss': {
    controls: [
      { id: 'loglam', label: 'Aversion au risque (log₁₀ λ)', min: -6, max: -2, step: 0.1, value: -3.3, format: F(1) },
      { id: 'sigma', label: 'Volatilité (quotidienne)', min: 0.005, max: 0.05, step: 0.001, value: 0.02, format: P(1) },
    ],
    render({ loglam, sigma }) {
      const X = 1e6, N = 78;
      const price = 50, sig = sigma * price, eta = 2.5e-6 * 50;
      const tr = Q.almgrenChriss({ X, T: 1, N, sigma: sig, eta, lambda: 10 ** loglam });
      const twap = Q.almgrenChriss({ X, T: 1, N, sigma: sig, eta, lambda: 1e-14 });
      const kappa = Math.sqrt((10 ** loglam) * sig * sig / eta);
      const half = tr.find((p) => p.x <= X / 2)?.t ?? 1;
      const xs = tr.map((p) => p.t * 6.5);
      return {
        spec: { panes: [{ x: { label: 'Heures depuis l’ouverture', name: 'h', format: F(1) }, y: { label: 'Actions restant à vendre', format: (v) => `${fmt(v / 1e3, 0)} k`, min: 0 }, layers: [
          { type: 'line', xs, ys: twap.map((p) => p.x), color: 'ink3', dash: true, width: 1.5, label: 'TWAP (λ = 0)', format: (v) => fmt(v, 0) },
          { type: 'area', xs, ys: tr.map((p) => p.x), color: 'accent', label: 'Trajectoire optimale', fillAlpha: 0.12, format: (v) => fmt(v, 0) },
        ] }] },
        readouts: [['κ (par séance)', fmt(kappa, 2), true], ['Moitié vendue après', `${fmt(half * 6.5, 1)} h`], ['Vendu la 1re heure', pct(1 - (tr[Math.round(N / 6.5)]?.x ?? 0) / X, 0)], ['TWAP 1re heure', pct(1 / 6.5, 0)]],
      };
    },
  },

  'avellaneda-stoikov': {
    controls: [
      { id: 'gamma', label: 'Aversion au risque γ', min: 0.01, max: 1, step: 0.01, value: 0.1, format: F(2) },
      { id: 'k', label: 'Sensibilité du flux k', min: 0.5, max: 5, step: 0.1, value: 1.5, format: F(1) },
    ],
    render({ gamma, k }) {
      const sim = Q.avellanedaSim({ gamma, k });
      const xs = sim.map((s) => s.t);
      const qs = sim.map((s) => s.q);
      return {
        spec: { panes: [
          { weight: 1.6, x: { show: false }, y: { label: 'Prix', format: F(1) }, layers: [
            { type: 'line', xs, ys: sim.map((s) => s.ask), color: 'ochre', width: 1.2, label: 'Ask', format: F(2) },
            { type: 'line', xs, ys: sim.map((s) => s.bid), color: 'teal', width: 1.2, label: 'Bid', format: F(2) },
            { type: 'line', xs, ys: sim.map((s) => s.s), color: 'ink', width: 1.6, label: 'Mid', format: F(2) },
            { type: 'line', xs, ys: sim.map((s) => s.reservation), color: 'accent', width: 1.2, dash: true, label: 'Prix de réservation', format: F(2) },
          ] },
          { weight: 1, x: { label: 'Temps (séance)', format: F(1) }, y: { label: 'Stock', format: F(0) }, layers: [
            { type: 'hline', y: 0, color: 'rule', dash: false },
            { type: 'line', xs, ys: qs, color: 'accent', width: 1.4, label: 'Stock q', legend: false, format: F(0) },
          ] },
        ] },
        readouts: [['P&L final', fmt(sim[sim.length - 1].pnl, 1), true], ['Stock max. |q|', fmt(Math.max(...qs.map(Math.abs)), 0)], ['Écart moyen', fmt(Q.mean(sim.map((s) => s.ask - s.bid)), 2)], ['Stock final', fmt(qs[qs.length - 1], 0)]],
      };
    },
  },

  momentum: {
    controls: [
      { id: 'lookback', label: 'Fenêtre de classement (mois)', min: 3, max: 12, step: 1, value: 12, format: F(0) },
      { id: 'persistence', label: 'Persistance des tendances', min: 0, max: 0.95, step: 0.05, value: 0.7, format: F(2) },
    ],
    render({ lookback, persistence }) {
      const curve = Q.momentumBacktest({ lookback, persistence });
      const rets = []; for (let i = 1; i < curve.length; i++) rets.push(curve[i].wml / curve[i - 1].wml - 1);
      let peak = 1, mdd = 0; for (const c of curve) { peak = Math.max(peak, c.wml); mdd = Math.min(mdd, c.wml / peak - 1); }
      const ann = Q.mean(rets) * 12, vol = Q.std(rets) * Math.sqrt(12);
      return {
        spec: { panes: [{ x: { label: 'Mois (données simulées)', format: F(0) }, y: { label: 'Valeur cumulée', format: F(1) }, layers: [
          { type: 'line', xs: curve.map((c) => c.t), ys: curve.map((c) => c.mkt), color: 'ink3', width: 1.4, label: 'Marché', format: F(2) },
          { type: 'line', xs: curve.map((c) => c.t), ys: curve.map((c) => c.wml), color: 'accent', width: 1.8, label: 'Gagnants − perdants', format: F(2) },
        ] }] },
        readouts: [['Rendement annuel', pct(ann, 1, { sign: true }), true], ['Volatilité', pct(vol, 1)], ['Ratio de Sharpe', fmt(ann / vol, 2)], ['Pire baisse', pct(mdd, 0)]],
      };
    },
  },

  pairs: {
    controls: [
      { id: 'kappa', label: 'Force de rappel κ (par an)', min: 2, max: 60, step: 1, value: 20, format: F(0) },
      { id: 'z', label: 'Seuil d’entrée (z)', min: 1, max: 3, step: 0.1, value: 2, format: F(1) },
    ],
    render({ kappa, z }) {
      const sigma = Math.sqrt(2 * kappa);
      const s = Q.ouPath({ kappa, sigma, T: 2, steps: 504, seed: 41 });
      const sd = sigma / Math.sqrt(2 * kappa);
      const zs = Array.from(s, (x) => x / sd);
      const xs = xsOf(zs.length, 0, 504);
      const ex = [], ey = [], ec = [];
      let pos = 0, entry = 0, trades = 0, pnl = 0;
      for (let i = 0; i < zs.length; i++) {
        if (!pos && zs[i] > z) { pos = -1; entry = zs[i]; ex.push(xs[i]); ey.push(zs[i]); ec.push('ochre'); trades++; }
        else if (!pos && zs[i] < -z) { pos = 1; entry = zs[i]; ex.push(xs[i]); ey.push(zs[i]); ec.push('teal'); trades++; }
        else if (pos && ((pos === -1 && zs[i] <= 0) || (pos === 1 && zs[i] >= 0))) { pnl += pos * (zs[i] - entry); pos = 0; ex.push(xs[i]); ey.push(zs[i]); ec.push('ink'); }
      }
      return {
        spec: { panes: [{ x: { label: 'Jours de bourse', format: F(0) }, y: { label: 'Écart standardisé (z-score)', format: F(1), min: -4, max: 4 }, layers: [
          { type: 'hline', y: z, color: 'ochre', label: `Vendre l’écart (+${fmt(z, 1)})` },
          { type: 'hline', y: -z, color: 'teal', label: `Acheter l’écart (−${fmt(z, 1)})` },
          { type: 'hline', y: 0, color: 'rule', dash: false },
          { type: 'line', xs, ys: zs, color: 'ink2', width: 1.1, label: 'z-score', legend: false, format: F(2) },
          { type: 'points', xs: ex, ys: ey, colors: ec, r: 4, alpha: 1, hover: false },
        ] }] },
        readouts: [['Demi-vie', `${fmt(Math.log(2) / kappa * 252, 0)} jours`, true], ['Allers-retours', fmt(trades, 0)], ['Gain moyen', `${fmt(trades ? pnl / trades : 0, 2)} σ`], ['Gain total', `${fmt(pnl, 1)} σ`]],
      };
    },
  },

  kalman: {
    controls: [{ id: 'ratio', label: 'Confiance au modèle (log₁₀ Q/R)', min: -3, max: 1, step: 0.1, value: -1.3, format: F(1) }],
    render({ ratio }) {
      const truthQ = 0.05;
      const { truth, obs, est, band } = Q.kalmanDemo({ q: truthQ, rNoise: 1, n: 200, qFilter: 10 ** ratio });
      const xs = xsOf(200, 1, 200);
      let e1 = 0, e2 = 0; for (let i = 0; i < 200; i++) { e1 += (est[i] - truth[i]) ** 2; e2 += (obs[i] - truth[i]) ** 2; }
      const Qf = 10 ** ratio;
      const Pss = (Qf + Math.sqrt(Qf * Qf + 4 * Qf)) / 2;
      return {
        spec: { panes: [{ x: { label: 'Observations', format: F(0) }, y: { label: 'Niveau', format: F(0) }, layers: [
          { type: 'band', xs, lo: Array.from(est, (e, i) => e - band[i]), hi: Array.from(est, (e, i) => e + band[i]), color: 'accent', fillAlpha: 0.12 },
          { type: 'points', xs, ys: obs, color: 'ink3', r: 1.8, alpha: 0.55, hover: false },
          { type: 'line', xs, ys: truth, color: 'ink', width: 1, label: 'Valeur cachée', format: F(2) },
          { type: 'line', xs, ys: est, color: 'accent', width: 2, label: 'Estimation de Kalman', format: F(2) },
        ] }] },
        readouts: [['Gain stationnaire K', fmt(Pss / (Pss + 1), 2), true], ['Erreur du filtre', fmt(Math.sqrt(e1 / 200), 2)], ['Erreur des mesures', fmt(Math.sqrt(e2 / 200), 2)], ['Q/R du vrai processus', fmt(truthQ, 2)]],
      };
    },
  },

  hedging: {
    controls: [
      { id: 'rebal', label: 'Rebalancements', min: 2, max: 200, step: 1, value: 20, format: F(0) },
      { id: 'sigma', label: 'Volatilité σ', min: 0.1, max: 0.5, step: 0.01, value: 0.2, format: P(0) },
    ],
    render({ rebal, sigma }) {
      const T = 0.25;
      const { pnl, premium } = Q.hedgePnL({ rebal, sigma, T, n: 1500 });
      const vega = Q.blackScholes({ S: 100, K: 100, T, sigma }).vega;
      const theory = Math.sqrt(Math.PI / 4) * vega * sigma / Math.sqrt(rebal);
      const bins = Q.histogram(pnl, 50, -6, 6).map((b) => ({ ...b, y: b.density }));
      return {
        spec: { panes: [{ x: { label: 'P&L de couverture à l’échéance (€)', format: F(0), min: -6, max: 6 }, y: { label: 'Densité', ticks: [] }, layers: [
          { type: 'bars', bins, color: 'accent', alpha: 0.8, tooltip: (b) => `${fmt(b.x0, 1)} à ${fmt(b.x1, 1)} €` },
          { type: 'vline', x: 0, color: 'ink', label: 'Réplication parfaite' },
        ] }] },
        readouts: [['Écart-type simulé', `${fmt(Q.std(pnl), 2)} €`, true], ['Théorie (Derman-Kamal)', `${fmt(theory, 2)} €`], ['Prime encaissée', `${fmt(premium, 2)} €`], ['P&L moyen', `${fmt(Q.mean(pnl), 2)} €`]],
      };
    },
  },
};
