// Martingale — ingestion quotidienne des derniers dépôts arXiv q-fin.
// Les dépôts sont normalisés au format de la revue scientifique et reliés
// automatiquement aux modèles de la bibliothèque par mots-clés.

import { parseXml, findAll, child, children, textOf } from './xml.js';

export const ARXIV_ENDPOINT = 'https://export.arxiv.org/api/query?search_query=cat:q-fin.*&sortBy=submittedDate&sortOrder=descending&max_results=40';

const CATEGORY_NAMES = {
  'q-fin.CP': 'Finance computationnelle', 'q-fin.EC': 'Économie', 'q-fin.GN': 'Finance générale',
  'q-fin.MF': 'Finance mathématique', 'q-fin.PM': 'Gestion de portefeuille', 'q-fin.PR': 'Pricing',
  'q-fin.RM': 'Gestion des risques', 'q-fin.ST': 'Finance statistique', 'q-fin.TR': 'Microstructure et trading',
};

// Mots-clés anglais → modèles de la bibliothèque.
const TOPICS = [
  [/\bhedg/i, ['deep-hedging', 'black-scholes']],
  [/rough vol|fractional brownian|hurst/i, ['volatilite-rugueuse']],
  [/stochastic vol|heston/i, ['heston']],
  [/local vol|dupire/i, ['volatilite-locale']],
  [/\bsabr\b/i, ['sabr']],
  [/jump/i, ['sauts-merton']],
  [/garch|volatility forecast|realized vol/i, ['garch']],
  [/value-at-risk|\bvar\b|expected shortfall|tail risk/i, ['var-expected-shortfall']],
  [/credit|default/i, ['merton-credit']],
  [/portfolio|allocation|mean-variance/i, ['markowitz', 'hierarchical-risk-parity']],
  [/factor|cross-section/i, ['fama-french', 'capm']],
  [/momentum|trend/i, ['momentum']],
  [/execution|price impact|liquidation/i, ['almgren-chriss']],
  [/market mak|limit order book|order book/i, ['avellaneda-stoikov']],
  [/informed trad|insider|price discovery/i, ['kyle']],
  [/pairs|cointegrat|statistical arbitrage|mean.revert/i, ['pairs-trading']],
  [/kalman|filtering/i, ['filtre-de-kalman']],
  [/yield curve|term structure|interest rate/i, ['vasicek', 'nelson-siegel']],
  [/monte carlo|simulation/i, ['monte-carlo']],
  [/option pric|implied vol/i, ['black-scholes']],
  [/kelly|growth optimal/i, ['critere-de-kelly']],
];

export function tagModels(text) {
  const out = new Set();
  for (const [re, slugs] of TOPICS) if (re.test(text)) slugs.forEach((s) => out.add(s));
  return [...out].slice(0, 3);
}

const firstSentences = (s, n = 2) => (s.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [s]).slice(0, n).join('').trim();

/** Convertit un flux Atom arXiv en dépôts normalisés. */
export function parseArxivFeed(xml) {
  const doc = parseXml(xml);
  return findAll(doc, 'entry').map((e) => {
    const rawId = textOf(child(e, 'id'));
    const id = rawId.replace(/^.*\/abs\//, '').replace(/v\d+$/, '');
    const title = textOf(child(e, 'title'));
    const abstract = textOf(child(e, 'summary'));
    const authors = children(e, 'author').map((a) => textOf(child(a, 'name')));
    const primary = child(e, 'primary_category')?.attrs.term ?? children(e, 'category')[0]?.attrs.term ?? 'q-fin';
    const published = textOf(child(e, 'published')).slice(0, 10);
    return {
      id: `arxiv-${id}`,
      kind: 'recent',
      date: published,
      title,
      authors: authors.length > 4 ? `${authors.slice(0, 3).join(', ')} et al.` : authors.join(', '),
      venue: `arXiv:${id} · ${primary}${CATEGORY_NAMES[primary] ? ` (${CATEGORY_NAMES[primary]})` : ''}`,
      url: `https://arxiv.org/abs/${id}`,
      summary: firstSentences(abstract, 2),
      why: '',
      lang: 'en',
      models: tagModels(`${title} ${abstract}`),
    };
  }).filter((p) => p.title && p.id !== 'arxiv-');
}

export async function fetchArxiv({ fetchImpl = fetch, timeoutMs = 15_000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetchImpl(ARXIV_ENDPOINT, { signal: ctrl.signal, headers: { 'User-Agent': 'martingale-revue/1.0 (ingestion arXiv)' } });
    if (!res.ok) throw new Error(`arXiv a répondu ${res.status}`);
    return parseArxivFeed(await res.text());
  } finally { clearTimeout(t); }
}
