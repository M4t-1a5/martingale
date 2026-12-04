// Contenu éditorial, compilateur TeX, calendrier et recherche.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELS, ALGORITHMS, PATTERNS, FUNDAMENTALS, CRISES } from '../shared/content/index.js';
import { tex, inlineTex } from '../shared/tex.js';
import { composeIssue, schedule, addDays, LAUNCH, BUDGET_MINUTES, longDate, shortDate, isIsoDate } from '../shared/calendar.js';
import { SearchIndex, stem, fold } from '../shared/search.js';

test('chaque modèle est complet et cite un papier', () => {
  assert.equal(MODELS.length, 26);
  for (const m of MODELS) {
    for (const k of ['slug', 'title', 'dek', 'intuition', 'equation', 'mechanics', 'lab', 'practice', 'limits', 'takeaways', 'paper']) assert.ok(m[k], `${m.slug}.${k}`);
    assert.equal(m.takeaways.length, 3, m.slug);
    // Dupire (1994, Risk) et SABR (2002, Wilmott) ont paru en revue professionnelle, sans DOI.
    assert.ok(m.paper.url === '' || /^https:\/\//.test(m.paper.url), m.slug);
    assert.ok(m.paper.title && m.paper.journal, m.slug);
  }
  assert.equal(new Set(MODELS.map((m) => m.slug)).size, MODELS.length);
});

test('toutes les formules se compilent en MathML sans commande inconnue', () => {
  const formulas = [
    ...MODELS.flatMap((m) => [m.equation.tex, ...m.equation.legend.map((l) => l[0])]),
    ...FUNDAMENTALS.map((f) => f.formula),
  ];
  for (const f of formulas) {
    const out = tex(f);
    assert.match(out, /^<math/, f);
    assert.doesNotMatch(out, /\\[a-zA-Z]/, `commande non traduite dans : ${f}`);
  }
  const texts = MODELS.flatMap((m) => [m.dek, ...m.intuition, ...m.mechanics, ...m.practice, ...m.limits, ...m.takeaways]);
  for (const t of texts) assert.doesNotMatch(inlineTex(t), /\$/, t.slice(0, 60));
});

test('TeX : fractions, indices et texte', () => {
  const m = tex('\\frac{a}{b} + x_i^2 \\text{ si } y');
  assert.match(m, /<mfrac>/);
  assert.match(m, /<msubsup>/);
  assert.match(m, /<mtext> si <\/mtext>/);
});

test('l’édition quotidienne tient en dix minutes, sur un cycle complet', () => {
  for (let k = 0; k < MODELS.length * 2; k++) {
    const iso = addDays(LAUNCH, k);
    const issue = composeIssue(iso);
    assert.ok(issue.budget.total <= BUDGET_MINUTES, `${iso} : ${issue.budget.total} min`);
    assert.equal(issue.number, k + 1);
    assert.ok(issue.science.length === 2 && issue.press.length >= 1);
  }
  const cycle = schedule(LAUNCH);
  assert.equal(new Set(cycle.map((d) => d.slug)).size, MODELS.length, 'chaque modèle paraît une fois par cycle');
});

test('dates en français', () => {
  assert.equal(longDate('2026-12-01'), 'mardi 1er décembre 2026');
  assert.equal(shortDate('2026-11-05'), '5 nov.');
  assert.equal(isIsoDate('2026-02-30'), false);
});

test('recherche : accents, racines et préfixes', () => {
  assert.equal(fold('Volatilité'), 'volatilite');
  assert.equal(stem('volatilités'), stem('volatilité'));
  const idx = new SearchIndex();
  assert.equal(idx.search('black scholes')[0].href, '#m-black-scholes');
  assert.equal(idx.search('1987')[0].href, '#crise-1987');
  assert.ok(idx.search('cholesk').some((r) => r.href === '#a-cholesky'), 'préfixe');
  assert.deepEqual(idx.search('   '), []);
});

test('catalogues : algorithmes, figures et crises', () => {
  assert.equal(ALGORITHMS.length, 12);
  assert.equal(PATTERNS.length, 12);
  assert.ok(CRISES.every((c, i) => i === 0 || c.year >= CRISES[i - 1].year), 'crises en ordre chronologique');
});
