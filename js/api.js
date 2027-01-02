// Martingale — accès aux données.
// Avec le serveur : API JSON (dépôts arXiv frais, abonnements, pricing serveur).
// Sans serveur (hébergement statique) : le même code partagé calcule tout dans le navigateur.

import { composeIssue, parisDate, isIsoDate, LAUNCH } from '../shared/calendar.js';

const state = { online: null };

async function getJson(path, { timeout = 1500 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(path, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (!String(res.headers.get('content-type')).includes('json')) throw new Error('Réponse non JSON');
    return await res.json();
  } finally { clearTimeout(t); }
}

/** Le serveur Martingale répond-il ? Résultat mis en cache pour la session. */
export async function serverOnline() {
  if (state.online !== null) return state.online;
  // Build statique : aucun serveur à interroger.
  if (document.querySelector('meta[name="martingale:mode"][content="static"]')) return (state.online = false);
  try { const h = await getJson('api/health'); state.online = h.status === 'ok'; state.health = h; }
  catch { state.online = false; }
  return state.online;
}
export const health = () => state.health ?? null;

/** Édition du jour : données injectées par le serveur, sinon API, sinon calcul local. */
export async function getIssue(date) {
  const today = parisDate();
  const iso = date && isIsoDate(date) ? date : today;
  if (iso === today) {
    const el = document.getElementById('issue-data');
    if (el) { try { return JSON.parse(el.textContent); } catch { /* repli */ } }
  }
  if (await serverOnline()) {
    try { return await getJson(`api/issue/${iso}`); } catch { /* repli */ }
  }
  return composeIssue(iso < LAUNCH ? LAUNCH : iso);
}

export async function subscribe(email) {
  if (!(await serverOnline())) {
    return { ok: false, offline: true, message: 'Cette version est statique : aucune adresse n’est envoyée. Lancez le serveur Martingale pour activer les abonnements.' };
  }
  try {
    const res = await fetch('api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
    const body = await res.json();
    return { ok: res.ok, message: body.message ?? body.error };
  } catch {
    return { ok: false, message: 'Le serveur ne répond pas. Réessayez dans un instant.' };
  }
}

export async function priceOnServer(params) {
  if (!(await serverOnline())) return null;
  const q = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  try { return await getJson(`api/price?${q}`, { timeout: 4000 }); } catch { return null; }
}
