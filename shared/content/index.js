// Martingale — point d’entrée du contenu éditorial.
import { MODELS_A } from './models-a.js';
import { MODELS_B } from './models-b.js';
import { ALGORITHMS } from './algorithms.js';
import { PATTERNS, PATTERN_SOURCES } from './patterns.js';
import { FUNDAMENTALS, CRISES, CRISIS_SOURCES } from './atlas.js';
import { SCIENCE_RECENT, SCIENCE_CLASSICS, PRESS } from './reviews.js';

export const CATEGORIES = {
  pricing: { label: 'Produits dérivés', short: 'Dérivés' },
  volatilite: { label: 'Volatilité', short: 'Volatilité' },
  taux: { label: 'Taux d’intérêt', short: 'Taux' },
  risque: { label: 'Risque', short: 'Risque' },
  portefeuille: { label: 'Portefeuille', short: 'Portefeuille' },
  microstructure: { label: 'Microstructure', short: 'Microstructure' },
  strategie: { label: 'Stratégies', short: 'Stratégies' },
};

// L’ordre éditorial alterne les familles pour varier les lectures d’un jour à l’autre.
const EDITORIAL_ORDER = [
  'black-scholes', 'markowitz', 'garch', 'kyle', 'vasicek', 'momentum', 'arbre-binomial',
  'var-expected-shortfall', 'capm', 'heston', 'almgren-chriss', 'nelson-siegel', 'critere-de-kelly',
  'monte-carlo', 'merton-credit', 'pairs-trading', 'volatilite-locale', 'fama-french', 'avellaneda-stoikov',
  'sauts-merton', 'filtre-de-kalman', 'black-litterman', 'sabr', 'hierarchical-risk-parity',
  'volatilite-rugueuse', 'deep-hedging',
];

const ALL = [...MODELS_A, ...MODELS_B];
const bySlug = new Map(ALL.map((m) => [m.slug, m]));
if (EDITORIAL_ORDER.length !== ALL.length || EDITORIAL_ORDER.some((s) => !bySlug.has(s))) {
  throw new Error('Calendrier éditorial incohérent avec les fiches modèles');
}

export const MODELS = EDITORIAL_ORDER.map((slug, i) => ({ ...bySlug.get(slug), number: i + 1 }));
export const modelBySlug = (slug) => MODELS.find((m) => m.slug === slug) ?? null;

export {
  ALGORITHMS, PATTERNS, PATTERN_SOURCES, FUNDAMENTALS, CRISES, CRISIS_SOURCES,
  SCIENCE_RECENT, SCIENCE_CLASSICS, PRESS,
};
