// Martingale — point d’entrée : routeur, transitions de page en 3D, thème, recherche, progression.

import { parisDate, dayIndex } from '../shared/calendar.js';
import { serverOnline } from './api.js';
import { $, $$, esc, reducedMotion } from './util.js';

const VIEWS = {
  today: () => import('./views/today.js'),
  library: () => import('./views/library.js'),
  model: () => import('./views/model.js'),
  algorithms: () => import('./views/algorithms.js'),
  figures: () => import('./views/figures.js'),
  atlas: () => import('./views/atlas.js'),
  revue: () => import('./views/revue.js'),
  colophon: () => import('./views/colophon.js'),
};

const ROUTES = [
  [/^(aujourdhui)?$/, 'today', 'aujourdhui', () => ({})],
  [/^edition-(\d{4}-\d{2}-\d{2})$/, 'today', 'aujourdhui', (m) => ({ date: m[1] })],
  [/^modeles$/, 'library', 'modeles', () => ({})],
  [/^m-([a-z0-9-]+)$/, 'model', 'modeles', (m) => ({ slug: m[1] })],
  [/^algorithmes$/, 'algorithms', 'algorithmes', () => ({})],
  [/^a-([a-z0-9-]+)$/, 'algorithms', 'algorithmes', (m) => ({ slug: m[1] })],
  [/^figures$/, 'figures', 'figures', () => ({})],
  [/^f-([a-z0-9-]+)$/, 'figures', 'figures', (m) => ({ slug: m[1] })],
  [/^atlas$/, 'atlas', 'atlas', () => ({})],
  [/^atlas-([a-z0-9-]+)$/, 'atlas', 'atlas', (m) => ({ slug: m[1] })],
  [/^crise-(\d{4})$/, 'atlas', 'atlas', (m) => ({ year: m[1] })],
  [/^revue$/, 'revue', 'revue', () => ({})],
  [/^colophon$/, 'colophon', 'colophon', () => ({})],
];

function match(hash) {
  const h = decodeURIComponent(hash.replace(/^#/, ''));
  for (const [re, view, nav, params] of ROUTES) {
    const m = h.match(re);
    if (m) return { view, nav, params: params(m), key: h };
  }
  return { view: 'today', nav: 'aujourdhui', params: {}, key: '' };
}

document.documentElement.lang ||= 'fr';
const root = $('#view');
let current = null, navId = 0;

async function navigate({ initial = false } = {}) {
  // Lien d’évitement : on donne le focus au contenu sans changer de page.
  if (location.hash === '#view') { root.focus(); return; }
  const route = match(location.hash);
  const id = ++navId;
  for (const a of $$('.nav a')) {
    if (a.dataset.nav === route.nav) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }

  // Même vue, paramètres différents (fiche ouverte, crise ciblée…) : mise à jour sans transition.
  if (current && current.view === route.view && current.api?.update && route.view !== 'model' && route.view !== 'today') {
    current.api.update(route.params);
    return;
  }
  const mod = await VIEWS[route.view]();
  const data = mod.load ? await mod.load(route.params) : undefined;
  if (id !== navId) return; // une navigation plus récente a pris le relais

  const swap = () => {
    try { current?.api?.destroy?.(); } catch (err) { console.error(err); }
    const api = mod.render(root, route.params, data) ?? {};
    current = { view: route.view, api };
    if (!initial && !route.params.slug && !route.params.year) window.scrollTo(0, 0);
    if (!initial && route.view === 'model') window.scrollTo(0, 0);
  };
  if (!initial && document.startViewTransition && !reducedMotion()) {
    const vt = document.startViewTransition(swap);
    vt.finished.finally(() => root.focus({ preventScroll: true }));
  } else {
    swap();
    if (!initial) { root.classList.remove('page-enter'); void root.offsetWidth; root.classList.add('page-enter'); root.focus({ preventScroll: true }); }
  }
}

// ─── Thème ──────────────────────────────────────────────────────────────────
const THEME_KEY = 'martingale-theme';
const store = {
  get: () => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } },
  set: (v) => { try { localStorage.setItem(THEME_KEY, v); } catch { /* stockage indisponible */ } },
};
const isDark = () => (document.documentElement.dataset.theme ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]:not([media])')?.remove();
  const m = document.createElement('meta'); m.name = 'theme-color'; m.content = t === 'dark' ? '#080b14' : '#f3f5f8';
  document.head.append(m);
  document.dispatchEvent(new Event('themechange'));
}
{ const saved = store.get(); if (saved === 'dark' || saved === 'light') setTheme(saved); }
$('#theme').addEventListener('click', () => { const t = isDark() ? 'light' : 'dark'; store.set(t); setTheme(t); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!document.documentElement.dataset.theme) document.dispatchEvent(new Event('themechange')); });

// ─── Recherche (palette, raccourcis / et ⌘K) ────────────────────────────────
let index = null, palette = null;
async function openSearch() {
  if (palette) return;
  const lastFocus = document.activeElement;
  palette = document.createElement('div');
  palette.className = 'palette';
  palette.innerHTML = `<div class="palette-box" role="dialog" aria-modal="true" aria-label="Recherche">
    <input type="search" placeholder="Rechercher un modèle, un algorithme, une crise…" aria-label="Rechercher" aria-controls="search-results" autocomplete="off" spellcheck="false">
    <ul id="search-results" role="listbox"></ul></div>`;
  document.body.append(palette);
  const input = $('input', palette), list = $('ul', palette);
  let results = [], sel = 0;
  const close = () => { palette?.remove(); palette = null; lastFocus?.focus?.(); };
  const draw = () => {
    if (!input.value.trim()) { list.innerHTML = '<li class="empty">Essayez « volatilité », « Kelly », « 1987 » ou « Monte Carlo ».</li>'; return; }
    list.innerHTML = results.length
      ? results.map((r, i) => `<li role="option" aria-selected="${i === sel}"><a href="${r.href}" aria-selected="${i === sel}"><span class="eyebrow">${esc(r.type)}</span><span><b>${esc(r.title)}</b><small>${esc(r.subtitle)}</small></span></a></li>`).join('')
      : '<li class="empty">Aucun résultat.</li>';
  };
  draw();
  input.focus();
  if (!index) { const { SearchIndex } = await import('../shared/search.js'); index = new SearchIndex(); }
  input.addEventListener('input', () => { results = index.search(input.value, 10); sel = 0; draw(); });
  palette.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); }
    else if (e.key === 'Enter' && results[sel]) { e.preventDefault(); location.hash = results[sel].href; close(); }
  });
  palette.addEventListener('click', (e) => { if (e.target === palette) close(); else if (e.target.closest('a')) close(); });
}
$('#open-search').addEventListener('click', openSearch);
document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openSearch(); }
});

// ─── Barre de progression de lecture ────────────────────────────────────────
const bar = $('#progress');
let pRaf = 0;
addEventListener('scroll', () => {
  if (pRaf) return;
  pRaf = requestAnimationFrame(() => {
    pRaf = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  });
}, { passive: true });

// ─── Numéro du jour et état du serveur ──────────────────────────────────────
$('#brand-issue').textContent = `N° ${Math.max(1, dayIndex(parisDate()) + 1)}`;
serverOnline().then((on) => {
  $('#status-dot').classList.toggle('on', on);
  $('#status-text').textContent = on ? 'Serveur Martingale en ligne · ingestion arXiv quotidienne' : 'Version statique · tous les calculs ont lieu dans votre navigateur';
});

addEventListener('hashchange', () => navigate());
navigate({ initial: true }).catch((err) => {
  console.error(err);
  root.innerHTML = `<div class="wrap page-head"><p class="eyebrow">Incident</p><h1 class="page-title">La page n’a pas pu <em>s’afficher</em>.</h1><p class="page-intro">${esc(err.message)}</p></div>`;
});
