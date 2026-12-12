// Martingale — calendrier des éditions.
// Une édition par jour, heure de Paris. N° 1 le jour du lancement.
// Budget de lecture : 10 minutes au maximum, laboratoire compris.

import { MODELS, PATTERNS, SCIENCE_RECENT, SCIENCE_CLASSICS, PRESS } from './content/index.js';

export const LAUNCH = '2026-12-02';
export const WORDS_PER_MINUTE = 220;
export const BUDGET_MINUTES = 10;
const LAB_MINUTES = 1.5;
const DAY = 86_400_000;

const toUTC = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
export const isIsoDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUTC(s)) && new Date(toUTC(s)).toISOString().startsWith(s);

/** Date du jour à Paris au format AAAA-MM-JJ. */
export function parisDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}
export const addDays = (iso, n) => new Date(toUTC(iso) + n * DAY).toISOString().slice(0, 10);
export const dayIndex = (iso) => Math.round((toUTC(iso) - toUTC(LAUNCH)) / DAY);
const mod = (a, n) => ((a % n) + n) % n;

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export function longDate(iso) {
  const d = new Date(toUTC(iso));
  const day = d.getUTCDate();
  return `${DAYS[d.getUTCDay()]} ${day === 1 ? '1er' : day} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export function shortDate(iso) {
  const d = new Date(toUTC(iso));
  const SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  return `${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${SHORT[d.getUTCMonth()]}`;
}

// ─── Temps de lecture ────────────────────────────────────────────────────────

const stripMarkup = (s) => String(s).replace(/<[^>]+>/g, ' ').replace(/\$[^$]+\$/g, ' x ');
export const countWords = (...texts) => texts.flat(Infinity).filter(Boolean)
  .reduce((n, t) => n + stripMarkup(t).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length, 0);

export function modelWords(m) {
  return countWords(m.title, m.dek, m.intuition, m.mechanics, m.practice, m.limits, m.takeaways, m.lab?.caption, m.equation?.legend?.map((l) => l[1]));
}
export const minutesFor = (words) => words / WORDS_PER_MINUTE;

/** Lecture du modèle seule, laboratoire compris (pour les pages de la bibliothèque). */
export const modelMinutes = (m) => Math.max(1, Math.round(minutesFor(modelWords(m)) + LAB_MINUTES));

// ─── Composition d’une édition ───────────────────────────────────────────────

/**
 * Compose l’édition d’une date donnée.
 * @param {string} iso date AAAA-MM-JJ (Paris)
 * @param {{ freshPapers?: object[] }} [opts] dépôts arXiv ingérés par le serveur, prioritaires s’ils existent
 */
export function composeIssue(iso, { freshPapers = [] } = {}) {
  if (!isIsoDate(iso)) throw new RangeError(`Date invalide : ${iso}`);
  const i = dayIndex(iso);
  const model = MODELS[mod(i, MODELS.length)];
  const tomorrow = MODELS[mod(i + 1, MODELS.length)];
  const figure = PATTERNS[mod(i, PATTERNS.length)];

  const recentPool = freshPapers.length ? freshPapers : SCIENCE_RECENT;
  const science = [recentPool[mod(i, recentPool.length)], SCIENCE_CLASSICS[mod(i, SCIENCE_CLASSICS.length)]];

  const press = PRESS.filter((p) => p.date <= iso).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const pressIsArchive = press.length > 0 && dayIndex(iso) - dayIndex(press[0].date) > 7;

  const budget = {
    model: minutesFor(modelWords(model)) + LAB_MINUTES,
    science: minutesFor(countWords(science.map((s) => [s.title, s.summary, s.why]))),
    press: minutesFor(countWords(press.map((p) => [p.title, p.text]))),
    figure: minutesFor(countWords(figure.name, figure.read, figure.research)),
  };
  budget.total = budget.model + budget.science + budget.press + budget.figure;

  // Garde-fou éditorial : si l’édition dépasse 10 minutes, on retire la figure, puis un article de presse.
  if (budget.total > BUDGET_MINUTES) {
    budget.total -= budget.figure; budget.figure = 0;
  }
  while (budget.total > BUDGET_MINUTES && press.length > 1) {
    const dropped = press.pop();
    const m = minutesFor(countWords(dropped.title, dropped.text));
    budget.press -= m; budget.total -= m;
  }

  return {
    date: iso,
    number: i + 1,
    label: longDate(iso),
    model,
    tomorrow: { slug: tomorrow.slug, title: tomorrow.title, date: addDays(iso, 1) },
    science,
    press,
    pressIsArchive,
    figure: budget.figure ? figure : null,
    budget: Object.fromEntries(Object.entries(budget).map(([k, v]) => [k, Math.round(v * 10) / 10])),
  };
}

/** Liste des dates de parution du modèle sur un cycle complet à partir d’une date. */
export function schedule(fromIso, days = MODELS.length) {
  return Array.from({ length: days }, (_, k) => {
    const iso = addDays(fromIso, k);
    const m = MODELS[mod(dayIndex(iso), MODELS.length)];
    return { date: iso, number: dayIndex(iso) + 1, slug: m.slug, title: m.title, category: m.category };
  });
}
