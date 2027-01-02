// Martingale — moteur quantitatif partagé (serveur + navigateur).
// Zéro dépendance. Chaque fonction est pure et déterministe à graine égale.

// ─── Aléa ────────────────────────────────────────────────────────────────────

/** Générateur Mulberry32 : rapide, 32 bits, reproductible. */
export function mulberry32(seed = 1) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Source d'aléa avec loi normale par Box-Muller (1958), paire mise en cache. */
export function rng(seed = 1) {
  const u = mulberry32(seed);
  let spare = null;
  const uniform = () => u();
  const normal = () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let a = 0;
    while (a === 0) a = u();
    const b = u();
    const r = Math.sqrt(-2 * Math.log(a));
    spare = r * Math.sin(2 * Math.PI * b);
    return r * Math.cos(2 * Math.PI * b);
  };
  return { uniform, normal };
}

// ─── Loi normale ─────────────────────────────────────────────────────────────

const INV_SQRT_2PI = 0.3989422804014327;
export const normPdf = (x) => INV_SQRT_2PI * Math.exp(-0.5 * x * x);

/** Fonction de répartition N(x), algorithme de Hart (1968) / West (2005), ~1e-15. */
export function normCdf(x) {
  const z = Math.abs(x);
  let c;
  if (z > 37) c = 0;
  else {
    const e = Math.exp(-z * z / 2);
    if (z < 7.07106781186547) {
      let n = 3.52624965998911e-2 * z + 0.700383064443688;
      n = n * z + 6.37396220353165; n = n * z + 33.912866078383;
      n = n * z + 112.079291497871; n = n * z + 221.213596169931;
      n = n * z + 220.206867912376;
      let d = 8.83883476483184e-2 * z + 1.75566716318264;
      d = d * z + 16.064177579207; d = d * z + 86.7807322029461;
      d = d * z + 296.564248779674; d = d * z + 637.333633378831;
      d = d * z + 793.826512519948; d = d * z + 440.413735824752;
      c = e * n / d;
    } else {
      let b = z + 0.65; b = z + 4 / b; b = z + 3 / b; b = z + 2 / b; b = z + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}

/** Quantile de la loi normale (Acklam, ~1e-9). */
export function normInv(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  let q, r;
  if (p < pl) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - pl) {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  q = p - 0.5; r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

// ─── Statistiques ────────────────────────────────────────────────────────────

export const sum = (xs) => { let s = 0; for (const x of xs) s += x; return s; };
export const mean = (xs) => sum(xs) / xs.length;
export function variance(xs) {
  const m = mean(xs); let s = 0;
  for (const x of xs) s += (x - m) * (x - m);
  return s / (xs.length - 1);
}
export const std = (xs) => Math.sqrt(variance(xs));
export function quantile(xs, p) {
  const s = Float64Array.from(xs).sort();
  const i = (s.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
  return s[lo] + (s[hi] - s[lo]) * (i - lo);
}
export function histogram(xs, bins = 40, lo, hi) {
  lo ??= Math.min(...xs); hi ??= Math.max(...xs);
  const w = (hi - lo) / bins || 1;
  const counts = new Array(bins).fill(0);
  for (const x of xs) {
    const k = Math.min(bins - 1, Math.max(0, Math.floor((x - lo) / w)));
    counts[k]++;
  }
  return counts.map((c, i) => ({ x0: lo + i * w, x1: lo + (i + 1) * w, density: c / (xs.length * w) }));
}
export function linreg(xs, ys) {
  const mx = mean(xs), my = mean(ys);
  let sxy = 0, sxx = 0;
  for (let i = 0; i < xs.length; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx };
}
export function correlation(xs, ys) {
  const mx = mean(xs), my = mean(ys);
  let a = 0, b = 0, c = 0;
  for (let i = 0; i < xs.length; i++) {
    a += (xs[i] - mx) * (ys[i] - my); b += (xs[i] - mx) ** 2; c += (ys[i] - my) ** 2;
  }
  return a / Math.sqrt(b * c);
}

// ─── Algèbre linéaire (petites matrices) ─────────────────────────────────────

export function matInv(M) {
  const n = M.length;
  const A = M.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    const d = A[c][c];
    if (Math.abs(d) < 1e-14) throw new Error('Matrice singulière');
    for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) {
      const f = A[r][c];
      for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j];
    }
  }
  return A.map((row) => row.slice(n));
}
export const matVec = (M, v) => M.map((row) => row.reduce((s, x, j) => s + x * v[j], 0));
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);

/** Décomposition de Cholesky (1924) : M = L·Lᵀ. */
export function cholesky(M) {
  const n = M.length;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = M[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(s, 1e-14)) : s / L[j][j];
    }
  }
  return L;
}

// ─── Black-Scholes-Merton (1973) ─────────────────────────────────────────────

export function blackScholes({ S, K, T, r = 0, sigma, q = 0, type = 'call' }) {
  if (T <= 0 || sigma <= 0) {
    const intrinsic = type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0);
    return { price: intrinsic, delta: type === 'call' ? +(S > K) : -(S < K), gamma: 0, vega: 0, theta: 0, rho: 0, d1: NaN, d2: NaN };
  }
  const sq = sigma * Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / sq;
  const d2 = d1 - sq;
  const dq = Math.exp(-q * T), dr = Math.exp(-r * T);
  const gamma = dq * normPdf(d1) / (S * sq);
  const vega = S * dq * normPdf(d1) * Math.sqrt(T);
  if (type === 'call') {
    return {
      price: S * dq * normCdf(d1) - K * dr * normCdf(d2),
      delta: dq * normCdf(d1), gamma, vega,
      theta: -S * dq * normPdf(d1) * sigma / (2 * Math.sqrt(T)) - r * K * dr * normCdf(d2) + q * S * dq * normCdf(d1),
      rho: K * T * dr * normCdf(d2), d1, d2,
    };
  }
  return {
    price: K * dr * normCdf(-d2) - S * dq * normCdf(-d1),
    delta: -dq * normCdf(-d1), gamma, vega,
    theta: -S * dq * normPdf(d1) * sigma / (2 * Math.sqrt(T)) + r * K * dr * normCdf(-d2) - q * S * dq * normCdf(-d1),
    rho: -K * T * dr * normCdf(-d2), d1, d2,
  };
}

/** Volatilité implicite : Newton-Raphson sécurisé par bissection. */
export function impliedVol(price, { S, K, T, r = 0, q = 0, type = 'call' }) {
  let lo = 1e-4, hi = 5, s = 0.2;
  for (let i = 0; i < 100; i++) {
    const bs = blackScholes({ S, K, T, r, q, sigma: s, type });
    const diff = bs.price - price;
    if (Math.abs(diff) < 1e-10) return s;
    if (diff > 0) hi = s; else lo = s;
    const step = bs.vega > 1e-10 ? s - diff / bs.vega : NaN;
    s = step > lo && step < hi ? step : (lo + hi) / 2;
  }
  return s;
}

// ─── Arbre binomial de Cox-Ross-Rubinstein (1979) ────────────────────────────

export function crr({ S, K, T, r = 0, sigma, steps = 50, type = 'call', american = false, keepTree = false }) {
  const dt = T / steps;
  const u = Math.exp(sigma * Math.sqrt(dt)), d = 1 / u;
  const p = (Math.exp(r * dt) - d) / (u - d);
  const disc = Math.exp(-r * dt);
  const pay = (s) => (type === 'call' ? Math.max(s - K, 0) : Math.max(K - s, 0));
  let v = Array.from({ length: steps + 1 }, (_, j) => pay(S * u ** j * d ** (steps - j)));
  const tree = keepTree ? [v.slice()] : null;
  for (let i = steps - 1; i >= 0; i--) {
    const nv = new Array(i + 1);
    for (let j = 0; j <= i; j++) {
      const cont = disc * (p * v[j + 1] + (1 - p) * v[j]);
      nv[j] = american ? Math.max(cont, pay(S * u ** j * d ** (i - j))) : cont;
    }
    v = nv;
    if (keepTree) tree.unshift(v.slice());
  }
  return { price: v[0], u, d, p, tree };
}

// ─── Simulation de trajectoires ──────────────────────────────────────────────

/** Mouvement brownien géométrique, schéma exact. */
export function gbmPaths({ S0 = 100, mu = 0.05, sigma = 0.2, T = 1, steps = 252, n = 20, seed = 7 }) {
  const g = rng(seed), dt = T / steps;
  const drift = (mu - 0.5 * sigma * sigma) * dt, vol = sigma * Math.sqrt(dt);
  return Array.from({ length: n }, () => {
    const p = new Float64Array(steps + 1); p[0] = S0;
    for (let i = 1; i <= steps; i++) p[i] = p[i - 1] * Math.exp(drift + vol * g.normal());
    return p;
  });
}

/** Prix Monte Carlo d'un call/put européen (Boyle, 1977), variables antithétiques en option. */
export function mcPrice({ S, K, T, r = 0, sigma, type = 'call', n = 20000, antithetic = true, seed = 11, checkpoints = 60 }) {
  const g = rng(seed);
  const drift = (r - 0.5 * sigma * sigma) * T, vol = sigma * Math.sqrt(T), disc = Math.exp(-r * T);
  const pay = (s) => (type === 'call' ? Math.max(s - K, 0) : Math.max(K - s, 0));
  let s1 = 0, s2 = 0, m = 0;
  const running = [];
  const every = Math.max(1, Math.floor(n / checkpoints));
  for (let i = 0; i < n; i++) {
    const z = g.normal();
    let x = pay(S * Math.exp(drift + vol * z));
    if (antithetic) x = 0.5 * (x + pay(S * Math.exp(drift - vol * z)));
    x *= disc; s1 += x; s2 += x * x; m++;
    if (m % every === 0) {
      const mu = s1 / m, sd = Math.sqrt(Math.max(s2 / m - mu * mu, 0) / m);
      running.push({ n: m, price: mu, lo: mu - 1.96 * sd, hi: mu + 1.96 * sd });
    }
  }
  const price = s1 / m;
  return { price, stderr: Math.sqrt(Math.max(s2 / m - price * price, 0) / m), running };
}

/** Heston (1993) : Euler à troncature complète (Lord, Koekkoek, van Dijk, 2010). */
export function hestonPaths({ S0 = 100, v0 = 0.04, kappa = 2, theta = 0.04, xi = 0.5, rho = -0.7, r = 0, T = 1, steps = 252, n = 8, seed = 3 }) {
  const g = rng(seed), dt = T / steps, sq = Math.sqrt(dt), rc = Math.sqrt(1 - rho * rho);
  const S = [], V = [];
  for (let k = 0; k < n; k++) {
    const s = new Float64Array(steps + 1), v = new Float64Array(steps + 1);
    s[0] = S0; v[0] = v0;
    for (let i = 1; i <= steps; i++) {
      const z1 = g.normal(), z2 = rho * z1 + rc * g.normal();
      const vp = Math.max(v[i - 1], 0);
      v[i] = v[i - 1] + kappa * (theta - vp) * dt + xi * Math.sqrt(vp) * sq * z2;
      s[i] = s[i - 1] * Math.exp((r - 0.5 * vp) * dt + Math.sqrt(vp) * sq * z1);
    }
    S.push(s); V.push(v);
  }
  return { S, V };
}

/** Saut-diffusion de Merton (1976) : GBM + sauts poissonniens log-normaux. */
export function mertonJumpPaths({ S0 = 100, mu = 0.05, sigma = 0.15, lambda = 1, muJ = -0.1, sigJ = 0.15, T = 1, steps = 252, n = 6, seed = 5 }) {
  const g = rng(seed), dt = T / steps;
  const k = Math.exp(muJ + 0.5 * sigJ * sigJ) - 1;
  const paths = [], jumps = [];
  for (let p = 0; p < n; p++) {
    const s = new Float64Array(steps + 1); s[0] = S0;
    for (let i = 1; i <= steps; i++) {
      let jump = 0;
      if (g.uniform() < lambda * dt) { jump = muJ + sigJ * g.normal(); jumps.push({ path: p, i }); }
      s[i] = s[i - 1] * Math.exp((mu - lambda * k - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * g.normal() + jump);
    }
    paths.push(s);
  }
  return { paths, jumps };
}

/** Bruit gaussien fractionnaire par Cholesky, puis cumul : mouvement brownien fractionnaire. */
export function fbmPath({ H = 0.1, n = 256, seed = 9 }) {
  const cov = (k) => 0.5 * (Math.abs(k + 1) ** (2 * H) - 2 * Math.abs(k) ** (2 * H) + Math.abs(k - 1) ** (2 * H));
  const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => cov(i - j)));
  const L = cholesky(M);
  const g = rng(seed);
  const z = Array.from({ length: n }, () => g.normal());
  const out = new Float64Array(n + 1);
  const scale = (1 / n) ** H;
  for (let i = 0; i < n; i++) {
    let x = 0;
    for (let k = 0; k <= i; k++) x += L[i][k] * z[k];
    out[i + 1] = out[i] + x * scale;
  }
  return out;
}

// ─── Taux ────────────────────────────────────────────────────────────────────

/** Vasicek (1977) : dr = κ(θ − r)dt + σ dW, schéma exact. */
export function vasicekPaths({ r0 = 0.03, kappa = 0.8, theta = 0.035, sigma = 0.01, T = 10, steps = 520, n = 12, seed = 13 }) {
  const g = rng(seed), dt = T / steps, e = Math.exp(-kappa * dt);
  const sd = sigma * Math.sqrt((1 - e * e) / (2 * kappa));
  return Array.from({ length: n }, () => {
    const p = new Float64Array(steps + 1); p[0] = r0;
    for (let i = 1; i <= steps; i++) p[i] = theta + (p[i - 1] - theta) * e + sd * g.normal();
    return p;
  });
}
/** Rendement zéro-coupon de Vasicek pour une maturité τ (années). */
export function vasicekYield({ r, kappa, theta, sigma }, tau) {
  if (tau <= 0) return r;
  const B = (1 - Math.exp(-kappa * tau)) / kappa;
  const A = (theta - sigma * sigma / (2 * kappa * kappa)) * (B - tau) - (sigma * sigma * B * B) / (4 * kappa);
  return -(A - B * r) / tau;
}
/** Nelson-Siegel (1987). */
export function nelsonSiegel(tau, { b0, b1, b2, lambda }) {
  const x = tau / lambda;
  const f = x < 1e-8 ? 1 : (1 - Math.exp(-x)) / x;
  return b0 + b1 * f + b2 * (f - Math.exp(-x));
}

// ─── Volatilité ──────────────────────────────────────────────────────────────

/** GARCH(1,1) de Bollerslev (1986). */
export function garchSim({ omega = 0.000002, alpha = 0.09, beta = 0.9, n = 750, seed = 21 }) {
  const g = rng(seed);
  const lr = omega / Math.max(1 - alpha - beta, 1e-6);
  let s2 = lr, prev = 0;
  const returns = new Float64Array(n), vol = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    s2 = omega + alpha * prev * prev + beta * s2;
    const e = Math.sqrt(s2) * g.normal();
    returns[i] = e; vol[i] = Math.sqrt(s2); prev = e;
  }
  return { returns, vol, longRun: Math.sqrt(lr) };
}

/** Approximation de Hagan, Kumar, Lesniewski & Woodward (2002) pour SABR. */
export function sabrVol({ F, K, T, alpha, beta, rho, nu }) {
  const eps = 1e-7;
  if (Math.abs(F - K) < eps) {
    const Fb = F ** (1 - beta);
    const t1 = ((1 - beta) ** 2 / 24) * alpha * alpha / (Fb * Fb);
    const t2 = 0.25 * rho * beta * nu * alpha / Fb;
    const t3 = ((2 - 3 * rho * rho) / 24) * nu * nu;
    return (alpha / Fb) * (1 + (t1 + t2 + t3) * T);
  }
  const lfk = Math.log(F / K), fkb = (F * K) ** ((1 - beta) / 2);
  const z = (nu / alpha) * fkb * lfk;
  const x = Math.log((Math.sqrt(1 - 2 * rho * z + z * z) + z - rho) / (1 - rho));
  const den = fkb * (1 + ((1 - beta) ** 2 / 24) * lfk * lfk + ((1 - beta) ** 4 / 1920) * lfk ** 4);
  const t1 = ((1 - beta) ** 2 / 24) * alpha * alpha / (fkb * fkb);
  const t2 = 0.25 * rho * beta * nu * alpha / fkb;
  const t3 = ((2 - 3 * rho * rho) / 24) * nu * nu;
  return (alpha / den) * (z / x) * (1 + (t1 + t2 + t3) * T);
}

/** Surface de volatilité implicite stylisée (smile + structure par terme), pour l'illustration 3D. */
export function styleSurface(m, t, phase = 0) {
  const atm = 0.16 + 0.05 * Math.exp(-2.2 * t) + 0.006 * Math.sin(phase + t * 3);
  const skew = -0.11 / Math.sqrt(t + 0.08);
  const curv = (0.22 + 0.02 * Math.sin(phase * 0.7)) / (t + 0.25);
  return Math.max(0.04, atm + skew * m * 0.5 + curv * m * m * 0.5);
}

// ─── Risque ──────────────────────────────────────────────────────────────────

export function varEs(returns, alpha = 0.99) {
  const s = Float64Array.from(returns).sort();
  const k = Math.max(1, Math.floor((1 - alpha) * s.length));
  let tail = 0;
  for (let i = 0; i < k; i++) tail += s[i];
  return { var: -s[k - 1], es: -tail / k };
}
export function normalVarEs({ mu = 0, sigma, alpha = 0.99 }) {
  const z = normInv(alpha);
  return { var: -(mu - z * sigma), es: -(mu - sigma * normPdf(z) / (1 - alpha)) };
}

/** Modèle structurel de Merton (1974) : l'action est un call sur l'actif. */
export function mertonCredit({ V, D, T, r, sigmaV }) {
  const bs = blackScholes({ S: V, K: D, T, r, sigma: sigmaV });
  const debt = V - bs.price;
  const yieldDebt = -Math.log(debt / D) / T;
  return { equity: bs.price, debt, pd: normCdf(-bs.d2), spread: yieldDebt - r, d2: bs.d2 };
}

// ─── Portefeuille ────────────────────────────────────────────────────────────

/** Frontière de Markowitz (1952) analytique (ventes à découvert permises). */
export function markowitzFrontier(mu, cov, points = 60) {
  const Si = matInv(cov), one = mu.map(() => 1);
  const A = dot(one, matVec(Si, one)), B = dot(one, matVec(Si, mu)), C = dot(mu, matVec(Si, mu));
  const D = A * C - B * B;
  const mMin = B / A;
  const out = [];
  const hi = Math.max(...mu) * 1.25;
  for (let i = 0; i <= points; i++) {
    const m = mMin + (hi - mMin) * (i / points);
    out.push({ ret: m, vol: Math.sqrt((A * m * m - 2 * B * m + C) / D) });
  }
  return { frontier: out, minVar: { ret: mMin, vol: Math.sqrt(1 / A) } };
}
export function randomPortfolios(mu, cov, n = 1500, seed = 4) {
  const g = rng(seed), k = mu.length;
  return Array.from({ length: n }, () => {
    let w = Array.from({ length: k }, () => -Math.log(g.uniform() + 1e-12));
    const s = sum(w); w = w.map((x) => x / s);
    const ret = dot(w, mu), vol = Math.sqrt(dot(w, matVec(cov, w)));
    return { ret, vol, w };
  });
}
export function covFrom(vols, corr) {
  return vols.map((a, i) => vols.map((b, j) => a * b * corr[i][j]));
}

/** Kelly (1956) : croissance logarithmique espérée pour une fraction f misée. */
export const kellyGrowth = ({ p, b }, f) => p * Math.log(1 + b * f) + (1 - p) * Math.log(Math.max(1 - f, 1e-12));
export const kellyFraction = ({ p, b }) => p - (1 - p) / b;
export function kellyWealth({ p, b, f, n = 300, paths = 6, seed = 17 }) {
  const g = rng(seed);
  return Array.from({ length: paths }, () => {
    const w = new Float64Array(n + 1); w[0] = 1;
    for (let i = 1; i <= n; i++) w[i] = w[i - 1] * (g.uniform() < p ? 1 + b * f : 1 - f);
    return w;
  });
}

/** Black-Litterman (1992) : mélange équilibre implicite et vues de l'investisseur. */
export function blackLitterman({ cov, wMkt, delta = 2.5, tau = 0.05, P, Q, omega }) {
  const pi = matVec(cov, wMkt).map((x) => x * delta);
  const tS = cov.map((r) => r.map((x) => x * tau));
  const tSi = matInv(tS);
  const Oi = matInv(omega);
  // Pᵀ Ω⁻¹ P et Pᵀ Ω⁻¹ Q
  const k = P.length, n = cov.length;
  const PtOiP = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => {
    let s = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += P[i][a] * Oi[i][j] * P[j][b]; return s;
  }));
  const PtOiQ = Array.from({ length: n }, (_, a) => {
    let s = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += P[i][a] * Oi[i][j] * Q[j]; return s;
  });
  const M = tSi.map((row, i) => row.map((x, j) => x + PtOiP[i][j]));
  const rhs = matVec(tSi, pi).map((x, i) => x + PtOiQ[i]);
  const post = matVec(matInv(M), rhs);
  const w = matVec(matInv(cov), post).map((x) => x / delta);
  return { prior: pi, posterior: post, weights: w };
}

/** Hierarchical Risk Parity (López de Prado, 2016). */
export function hrp(cov) {
  const n = cov.length;
  const sd = cov.map((r, i) => Math.sqrt(r[i]));
  const corr = cov.map((r, i) => r.map((x, j) => x / (sd[i] * sd[j])));
  const dist = corr.map((r) => r.map((c) => Math.sqrt(Math.max(0, 0.5 * (1 - c)))));
  // Classification hiérarchique à lien simple → ordre quasi-diagonal.
  let clusters = Array.from({ length: n }, (_, i) => ({ items: [i] }));
  const d = (a, b) => Math.min(...a.items.flatMap((i) => b.items.map((j) => dist[i][j])));
  while (clusters.length > 1) {
    let best = [0, 1], bd = Infinity;
    for (let i = 0; i < clusters.length; i++) for (let j = i + 1; j < clusters.length; j++) {
      const v = d(clusters[i], clusters[j]); if (v < bd) { bd = v; best = [i, j]; }
    }
    const [i, j] = best;
    const merged = { items: [...clusters[i].items, ...clusters[j].items] };
    clusters = clusters.filter((_, k) => k !== i && k !== j).concat(merged);
  }
  const order = clusters[0].items;
  // Bissection récursive avec allocation en parité de variance inverse.
  const w = new Array(n).fill(1);
  const clusterVar = (idx) => {
    const iv = idx.map((i) => 1 / cov[i][i]); const s = sum(iv);
    const ww = iv.map((x) => x / s);
    let v = 0; for (let a = 0; a < idx.length; a++) for (let b = 0; b < idx.length; b++) v += ww[a] * ww[b] * cov[idx[a]][idx[b]];
    return v;
  };
  const stack = [order];
  while (stack.length) {
    const c = stack.pop();
    if (c.length < 2) continue;
    const L = c.slice(0, c.length >> 1), R = c.slice(c.length >> 1);
    const vl = clusterVar(L), vr = clusterVar(R);
    const a = 1 - vl / (vl + vr);
    for (const i of L) w[i] *= a;
    for (const i of R) w[i] *= 1 - a;
    stack.push(L, R);
  }
  return { order, weights: w, corr };
}

// ─── Microstructure & exécution ──────────────────────────────────────────────

/** Almgren-Chriss (2000) : trajectoire de liquidation optimale. */
export function almgrenChriss({ X = 1e6, T = 1, N = 50, sigma = 0.3, eta = 2.5e-6, lambda = 1e-6 }) {
  const tau = T / N;
  const kt = Math.acosh(1 + (lambda * sigma * sigma * tau * tau) / (2 * eta)) / tau;
  return Array.from({ length: N + 1 }, (_, j) => {
    const t = j * tau;
    return { t, x: kt * T < 1e-9 ? X * (1 - t / T) : (X * Math.sinh(kt * (T - t))) / Math.sinh(kt * T) };
  });
}

/** Avellaneda-Stoikov (2008) : prix de réservation et écart optimal. */
export function avellanedaStoikov({ s, q, gamma, sigma, tLeft, k }) {
  const reservation = s - q * gamma * sigma * sigma * tLeft;
  const spread = gamma * sigma * sigma * tLeft + (2 / gamma) * Math.log(1 + gamma / k);
  return { reservation, spread, bid: reservation - spread / 2, ask: reservation + spread / 2 };
}
export function avellanedaSim({ gamma = 0.1, sigma = 2, k = 1.5, A = 140, T = 1, steps = 400, seed = 31 }) {
  const g = rng(seed), dt = T / steps;
  let s = 100, q = 0, cash = 0;
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const { reservation, bid, ask } = avellanedaStoikov({ s, q, gamma, sigma, tLeft: T - t, k });
    out.push({ t, s, reservation, bid, ask, q, pnl: cash + q * s });
    const db = s - bid, da = ask - s;
    if (g.uniform() < A * Math.exp(-k * db) * dt) { q++; cash -= bid; }
    if (g.uniform() < A * Math.exp(-k * da) * dt) { q--; cash += ask; }
    s += sigma * Math.sqrt(dt) * (g.uniform() < 0.5 ? 1 : -1);
  }
  return out;
}

/** Kyle (1985), équilibre à une période. */
export function kyle({ sigmaV, sigmaU }) {
  return { lambda: sigmaV / (2 * sigmaU), beta: sigmaU / sigmaV };
}

// ─── Séries temporelles ──────────────────────────────────────────────────────

/** Ornstein-Uhlenbeck, schéma exact. */
export function ouPath({ x0 = 0, kappa = 5, theta = 0, sigma = 0.5, T = 2, steps = 500, seed = 41 }) {
  const g = rng(seed), dt = T / steps, e = Math.exp(-kappa * dt);
  const sd = sigma * Math.sqrt((1 - e * e) / (2 * kappa));
  const p = new Float64Array(steps + 1); p[0] = x0;
  for (let i = 1; i <= steps; i++) p[i] = theta + (p[i - 1] - theta) * e + sd * g.normal();
  return p;
}

/** Filtre de Kalman (1960) scalaire : niveau caché à marche aléatoire, observé avec bruit. */
export function kalmanDemo({ q = 0.02, rNoise = 1, n = 300, seed = 51, qFilter }) {
  const g = rng(seed);
  const truth = new Float64Array(n), obs = new Float64Array(n), est = new Float64Array(n), band = new Float64Array(n);
  let x = 100, xh = 100, P = 1;
  const Qf = qFilter ?? q;
  for (let i = 0; i < n; i++) {
    x += Math.sqrt(q) * g.normal() * 3;
    const y = x + Math.sqrt(rNoise) * g.normal() * 3;
    P += Qf * 9;
    const K = P / (P + rNoise * 9);
    xh += K * (y - xh);
    P *= 1 - K;
    truth[i] = x; obs[i] = y; est[i] = xh; band[i] = 1.96 * Math.sqrt(P);
  }
  return { truth, obs, est, band };
}

/** Momentum (Jegadeesh-Titman, 1993) sur un univers simulé à dérives persistantes. */
export function momentumBacktest({ assets = 40, months = 180, lookback = 12, hold = 1, persistence = 0.6, seed = 61 }) {
  const g = rng(seed);
  const alpha = Array.from({ length: assets }, () => 0);
  const R = [];
  for (let t = 0; t < months; t++) {
    const mkt = 0.006 + 0.045 * g.normal();
    R.push(alpha.map((a, i) => {
      alpha[i] = persistence * a + Math.sqrt(1 - persistence * persistence) * 0.008 * g.normal();
      return mkt + alpha[i] + 0.06 * g.normal();
    }));
  }
  let wml = 1, mkt = 1;
  const curve = [{ t: lookback, wml, mkt }];
  for (let t = lookback; t + hold <= months; t += hold) {
    const score = alpha.map((_, i) => { let s = 0; for (let k = t - lookback; k < t - 1; k++) s += R[k][i]; return s; });
    const order = score.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    const dec = Math.floor(assets / 10);
    const win = order.slice(0, dec), lose = order.slice(-dec);
    for (let h = 0; h < hold; h++) {
      const rw = mean(win.map((i) => R[t + h][i])), rl = mean(lose.map((i) => R[t + h][i]));
      wml *= 1 + (rw - rl); mkt *= 1 + mean(R[t + h]);
    }
    curve.push({ t: t + hold, wml, mkt });
  }
  return curve;
}

/** Couverture delta discrète : distribution du P&L de couverture d'un call vendu. */
export function hedgePnL({ S0 = 100, K = 100, T = 0.25, sigma = 0.2, r = 0, rebal = 20, n = 1500, seed = 71 }) {
  const g = rng(seed), dt = T / rebal;
  const premium = blackScholes({ S: S0, K, T, r, sigma }).price;
  const out = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    let S = S0, cash = premium, delta = 0;
    for (let i = 0; i < rebal; i++) {
      const nd = blackScholes({ S, K, T: T - i * dt, r, sigma }).delta;
      cash -= (nd - delta) * S; delta = nd;
      cash *= Math.exp(r * dt);
      S *= Math.exp((r - 0.5 * sigma * sigma) * dt + sigma * Math.sqrt(dt) * g.normal());
    }
    out[k] = cash + delta * S - Math.max(S - K, 0);
  }
  return { pnl: out, premium };
}

// ─── Échantillonnage & arrondi utilitaires ───────────────────────────────────

export const linspace = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
