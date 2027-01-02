// Martingale — page d’un modèle de la bibliothèque.

import { MODELS, modelBySlug } from '../../shared/content/index.js';
import { esc, icons } from '../util.js';
import { articleMarkup, mountArticle } from './article.js';

export function render(root, { slug }) {
  const m = modelBySlug(slug);
  if (!m) {
    root.innerHTML = `<div class="wrap page-head"><p class="eyebrow">Erreur 404</p><h1 class="page-title">Ce modèle <em>n’existe pas</em>.</h1>
      <p class="page-intro">La bibliothèque compte ${MODELS.length} modèles. <a href="#modeles">Les parcourir</a>.</p></div>`;
    return {};
  }
  const i = MODELS.indexOf(m);
  const prev = MODELS[(i - 1 + MODELS.length) % MODELS.length], next = MODELS[(i + 1) % MODELS.length];
  root.innerHTML = `${articleMarkup(m)}
    <nav class="wrap tomorrow" aria-label="Modèles voisins">
      <div><p class="eyebrow">Modèle suivant</p><h2 class="tomorrow-title"><a href="#m-${next.slug}" style="text-decoration:none"><em>${esc(next.title)}</em></a></h2></div>
      <div class="cover-actions"><a class="btn ghost" href="#m-${prev.slug}">← ${esc(prev.title)}</a><a class="btn" href="#modeles">Toute la bibliothèque ${icons.arrow}</a></div>
    </nav>`;
  document.title = `${m.title} · Martingale`;
  return { destroy: mountArticle(root) };
}
