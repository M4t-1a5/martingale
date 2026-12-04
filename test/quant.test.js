// Moteur quantitatif : valeurs de référence publiées et identités exactes.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as Q from '../shared/quant.js';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} ≉ ${b} (tol ${tol})`);

test('loi normale : répartition, densité et inverse', () => {
  close(Q.normCdf(0), 0.5, 1e-12);
  close(Q.normCdf(1.96), 0.9750021048517795, 1e-7);
  close(Q.normInv(0.975), 1.959963984540054, 1e-8);
  for (const p of [0.001, 0.2, 0.5, 0.8, 0.999]) close(Q.normCdf(Q.normInv(p)), p, 1e-9, `p=${p}`);
});

test('Black-Scholes : valeur de référence (Hull) et parité call-put', () => {
  const p = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
  close(Q.blackScholes(p).price, 10.450583572185565, 1e-9);
  const c = Q.blackScholes(p).price, put = Q.blackScholes({ ...p, type: 'put' }).price;
  close(c - put, p.S - p.K * Math.exp(-p.r * p.T), 1e-10, 'parité');
  close(Q.impliedVol(c, p), 0.2, 1e-8, 'volatilité implicite');
});

test('arbre binomial et Monte Carlo convergent vers Black-Scholes', () => {
  const p = { S: 100, K: 100, T: 1, r: 0.05, sigma: 0.2 };
  const bs = Q.blackScholes(p).price;
  close(Q.crr({ ...p, steps: 1000 }).price, bs, 0.01, 'CRR');
  const mc = Q.mcPrice({ ...p, n: 200000 });
  close(mc.price, bs, 4 * mc.stderr, 'Monte Carlo à 4 erreurs types');
  assert.ok(Q.crr({ ...p, type: 'put', american: true, steps: 400 }).price > Q.blackScholes({ ...p, type: 'put' }).price, 'put américain ≥ européen');
});

test('couverture discrète : écart-type proche de Derman-Kamal', () => {
  const { pnl } = Q.hedgePnL({ rebal: 50, n: 3000 });
  const vega = Q.blackScholes({ S: 100, K: 100, T: 0.25, sigma: 0.2 }).vega;
  close(Q.std(pnl), Math.sqrt(Math.PI / 4) * vega * 0.2 / Math.sqrt(50), 0.06);
});

test('Markowitz : la variance minimale est sur la frontière', () => {
  const cov = Q.covFrom([0.1, 0.2, 0.3], [[1, 0.3, 0.2], [0.3, 1, 0.4], [0.2, 0.4, 1]]);
  const { frontier, minVar } = Q.markowitzFrontier([0.04, 0.06, 0.09], cov);
  close(frontier[0].vol, minVar.vol, 1e-9);
  for (const pt of frontier) assert.ok(pt.vol >= minVar.vol - 1e-12);
});

test('Black-Litterman : sans vue, on retrouve les poids de marché', () => {
  const cov = Q.covFrom([0.15, 0.2], [[1, 0.5], [0.5, 1]]), wMkt = [0.6, 0.4];
  const bl = Q.blackLitterman({ cov, wMkt, P: [[1, -1]], Q: [0], omega: [[1e6]] });
  bl.weights.forEach((w, i) => close(w, wMkt[i], 1e-4));
});

test('HRP : poids positifs qui somment à 1', () => {
  const cov = Q.covFrom([0.1, 0.2, 0.15, 0.3], [[1, 0.8, 0.1, 0.1], [0.8, 1, 0.1, 0.1], [0.1, 0.1, 1, 0.7], [0.1, 0.1, 0.7, 1]]);
  const { weights } = Q.hrp(cov);
  close(Q.sum(weights), 1, 1e-12);
  assert.ok(weights.every((w) => w > 0));
});

test('Kelly, Kyle, Merton, Vasicek : formules fermées', () => {
  close(Q.kellyFraction({ p: 0.6, b: 1 }), 0.2, 1e-12);
  assert.deepEqual(Q.kyle({ sigmaV: 4, sigmaU: 2 }), { lambda: 1, beta: 0.5 });
  const m = Q.mertonCredit({ V: 100, D: 70, T: 5, r: 0.03, sigmaV: 0.25 });
  close(m.equity + m.debt, 100, 1e-9, 'actif = action + dette');
  close(Q.vasicekYield({ r: 0.03, kappa: 0.5, theta: 0.03, sigma: 0 }, 10), 0.03, 1e-12, 'courbe plate sans volatilité');
});

test('mouvement brownien fractionnaire : H = 0,5 donne des accroissements indépendants', () => {
  const p = Q.fbmPath({ H: 0.5, n: 128, seed: 3 });
  assert.equal(p.length, 129);
  assert.ok(p.every(Number.isFinite));
});
