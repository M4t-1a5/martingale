// Martingale — tâche d’ingestion : CLI (`npm run ingest`) et planificateur du serveur.
import { fileURLToPath } from 'node:url';
import { JsonStore } from '../store.js';
import { fetchArxiv } from './arxiv.js';
import { log } from '../http.js';
import { parisDate } from '../../shared/calendar.js';

const DATA = process.env.MARTINGALE_DATA ? `${process.env.MARTINGALE_DATA.replace(/\/$/, '')}/` : fileURLToPath(new URL('../../data/', import.meta.url));
export const arxivStore = new JsonStore(`${DATA}ingest/arxiv.json`, { fetchedAt: null, papers: [] });

const FRESH_MS = 48 * 3600 * 1000;

export async function runIngest(opts) {
  const started = Date.now();
  try {
    const papers = await fetchArxiv(opts);
    await arxivStore.update((d) => { d.fetchedAt = new Date().toISOString(); d.papers = papers; });
    log('info', 'ingestion arXiv terminée', { papers: papers.length, ms: Date.now() - started });
    return { ok: true, papers: papers.length };
  } catch (e) {
    log('error', 'ingestion arXiv impossible, la revue garde sa sélection éditoriale', { error: e.message });
    return { ok: false, error: e.message };
  }
}

/** Dépôts récents s’ils datent de moins de 48 h ; sinon tableau vide (repli éditorial). */
export async function freshPapers() {
  const d = await arxivStore.read();
  if (!d.fetchedAt || Date.now() - Date.parse(d.fetchedAt) > FRESH_MS) return [];
  return d.papers;
}

/** Lance l’ingestion une fois par jour, après 6 h heure de Paris. */
export function scheduleDaily({ hour = 6 } = {}) {
  let lastDay = null;
  const tick = async () => {
    const now = new Date();
    const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hour12: false }).format(now));
    const today = parisDate(now);
    if (h >= hour && lastDay !== today) { lastDay = today; await runIngest(); }
  };
  const timer = setInterval(tick, 15 * 60 * 1000);
  timer.unref();
  tick();
  return () => clearInterval(timer);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = await runIngest();
  process.exitCode = r.ok ? 0 : 1;
}
