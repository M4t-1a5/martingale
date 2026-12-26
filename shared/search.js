// Martingale — moteur de recherche plein texte.
// Index inversé, pondération TF-IDF (BM25 simplifié), normalisation des accents,
// racinisation légère du français, recherche par préfixe pour la frappe en cours.

import { MODELS, ALGORITHMS, PATTERNS, FUNDAMENTALS, CRISES, CATEGORIES } from './content/index.js';

const STOP = new Set('le la les un une des de du d l et ou en au aux a à ce ces se sa son ses sur par pour pas plus est sont qui que quoi dont dans avec sans the of and to in for on is it by an as at be or'.split(' '));

export const fold = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function stem(w) {
  if (w.length <= 4) return w;
  return w.replace(/(issements?|ements?|ations?|ateurs?|atrices?|ances?|ences?|ités?|iques?|eurs?|euses?|ismes?|istes?|ables?|ibles?|ments?|ions?|eaux?|aux|es|s|e)$/, '') || w;
}

export function tokenize(text) {
  return fold(String(text).replace(/<[^>]+>/g, ' ').replace(/\$[^$]+\$/g, ' '))
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

function documents() {
  return [
    ...MODELS.map((m) => ({
      id: `m-${m.slug}`, type: 'Modèle', title: m.title, subtitle: `${CATEGORIES[m.category].label} · ${m.year}`, href: `#m-${m.slug}`,
      fields: [[m.title, 4], [m.authors, 2], [m.dek, 2], [m.intuition, 1], [m.mechanics, 1], [m.practice, 1], [m.limits, 1], [m.takeaways, 1], [m.paper.title, 2]],
    })),
    ...ALGORITHMS.map((a) => ({
      id: `a-${a.slug}`, type: 'Algorithme', title: a.name, subtitle: `${a.field}${a.year ? ` · ${a.year}` : ''}`, href: `#a-${a.slug}`,
      fields: [[a.name, 4], [a.authors, 2], [a.summary, 1], [a.why, 1], [a.field, 2]],
    })),
    ...PATTERNS.map((p) => ({
      id: `f-${p.slug}`, type: 'Figure', title: p.name, subtitle: p.family, href: `#f-${p.slug}`,
      fields: [[p.name, 4], [p.family, 2], [p.read, 1], [p.research, 1]],
    })),
    ...FUNDAMENTALS.map((f) => ({
      id: `atlas-${f.slug}`, type: 'Atlas', title: f.title, subtitle: 'Fondamentaux', href: `#atlas-${f.slug}`,
      fields: [[f.title, 4], [f.text, 1]],
    })),
    ...CRISES.map((c) => ({
      id: `crise-${c.year}`, type: 'Crise', title: c.title, subtitle: `${c.date} · ${c.place}`, href: `#crise-${c.year}`,
      fields: [[c.title, 4], [c.text, 1], [c.place, 1], [String(c.year), 3]],
    })),
  ];
}

export class SearchIndex {
  constructor(docs = documents()) {
    this.docs = docs.map(({ fields, ...d }) => d);
    this.postings = new Map(); // terme → Map(docIndex → poids)
    this.lengths = [];
    docs.forEach((doc, i) => {
      let len = 0;
      for (const [text, weight] of doc.fields) {
        for (const t of tokenize([text].flat().join(' '))) {
          len += weight;
          if (!this.postings.has(t)) this.postings.set(t, new Map());
          const p = this.postings.get(t);
          p.set(i, (p.get(i) ?? 0) + weight);
        }
      }
      this.lengths.push(len);
    });
    this.avgLen = this.lengths.reduce((a, b) => a + b, 0) / this.lengths.length;
    this.terms = [...this.postings.keys()].sort();
  }

  /** Termes de l’index commençant par un préfixe (dernier mot en cours de frappe). */
  expand(prefix) {
    let lo = 0, hi = this.terms.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (this.terms[mid] < prefix) lo = mid + 1; else hi = mid; }
    const out = [];
    for (let i = lo; i < this.terms.length && this.terms[i].startsWith(prefix) && out.length < 30; i++) out.push(this.terms[i]);
    return out;
  }

  search(query, limit = 12) {
    const q = tokenize(query);
    if (!q.length) return [];
    const N = this.docs.length, k1 = 1.2, b = 0.75;
    const scores = new Map();
    q.forEach((term, qi) => {
      const isLast = qi === q.length - 1;
      const variants = isLast ? [...new Set([term, ...this.expand(term)])] : [term];
      for (const v of variants) {
        const p = this.postings.get(v);
        if (!p) continue;
        const idf = Math.log(1 + (N - p.size + 0.5) / (p.size + 0.5));
        const boost = v === term ? 1 : 0.6;
        for (const [doc, tf] of p) {
          const norm = tf * (k1 + 1) / (tf + k1 * (1 - b + b * this.lengths[doc] / this.avgLen));
          scores.set(doc, (scores.get(doc) ?? 0) + idf * norm * boost);
        }
      }
    });
    return [...scores.entries()]
      .sort((a, b2) => b2[1] - a[1])
      .slice(0, limit)
      .map(([doc, score]) => ({ ...this.docs[doc], score: Math.round(score * 100) / 100 }));
  }
}
