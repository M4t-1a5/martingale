# Martingale

Site : <https://m4t-1a5.github.io/martingale/>

Revue quotidienne de finance quantitative, en français. Un modèle par jour expliqué en moins de dix minutes : intuition, équation, laboratoire interactif, usages, limites, papier fondateur. Chaque édition ajoute une revue scientifique (un dépôt arXiv récent et un classique), une revue de presse sourcée et une figure de marché.

Autour de l’édition :

- **Bibliothèque** : 26 modèles, de Markowitz (1952) au deep hedging (2019), en cartes ou en calendrier de parution.
- **Algorithmes** : 12 méthodes (Euler-Maruyama, Box-Muller, Mersenne Twister, Sobol, Cholesky, Newton-Raphson, Longstaff-Schwartz, Carr-Madan, bootstrapping, ACP, TWAP/VWAP, Donchian), avec leur code.
- **Figures** : 12 motifs chartistes dessinés à partir de points clés, confrontés à la recherche (Lo-Mamaysky-Wang, Brock et al., Sullivan-Timmermann-White…).
- **Atlas** : 8 fondamentaux manipulables et 16 crises, de 1637 à 2023, à traverser dans un tunnel 3D.

## Lancer

Node 20 ou plus, aucune dépendance à installer.

```bash
npm start          # http://localhost:8080
npm test           # 24 tests : moteur quantitatif, contenu, TeX, calendrier, recherche, ingestion, API
npm run ingest     # ingestion arXiv q-fin manuelle
npm run build      # version statique dans dist/ (artefact)
npm run build:pages  # version GitHub Pages dans site/ (installable, hors ligne)
```

Variables : `PORT` (8080 par défaut), `INGEST=off` pour couper l’ingestion quotidienne (6 h, heure de Paris), `MARTINGALE_DATA` pour déplacer le dossier de données.

## Installer sur le bureau

Martingale s’installe comme une application, avec son icône sur le bureau :

- **Ordinateur** : ouvrez le site dans Chrome ou Edge, puis cliquez sur l’icône d’installation à droite de la barre d’adresse (ou menu ⋮ → *Caster, enregistrer et partager* → *Installer la page en tant qu’application*). Chrome propose ensuite de créer le raccourci sur le bureau.
- **iPhone / iPad** : Safari → Partager → *Sur l’écran d’accueil*.
- **Android** : Chrome → menu → *Installer l’application*.

Après une première visite, tout le site reste lisible sans connexion (service worker, `site/sw.js`).

## Publication

`.github/workflows/publier.yml` lance les tests, construit `site/` et l’écrit dans la branche `gh-pages`, servie par GitHub Pages à chaque envoi sur `main`. L’édition du jour étant calculée dans le navigateur, aucune publication quotidienne n’est nécessaire. Ne modifiez pas `gh-pages` à la main.

## Architecture

```
shared/     code isomorphe, exécuté par le serveur et par le navigateur
  quant.js      Black-Scholes, arbres, Monte Carlo, Heston, SABR, GARCH, Kalman, HRP…
  tex.js        compilateur TeX → MathML (rendu natif, sans bibliothèque)
  calendar.js   édition du jour et garde-fou des 10 minutes de lecture
  search.js     index plein texte (BM25, racinisation française)
  content/      modèles, algorithmes, figures, atlas, revues
server/     HTTP natif : Brotli/gzip, ETag, CSP, limitation de débit, rendu des métadonnées,
            API JSON, flux RSS et JSON Feed, ingestion arXiv (analyseur XML maison), stockage atomique
public/     moteur de graphiques Canvas, moteur 3D fil de fer, 26 laboratoires, vues et routeur
```

Sans serveur, le navigateur calcule tout lui-même : la version statique (`npm run build`) est la même revue, sans abonnement ni ingestion.

## Sources

Chaque fiche cite son article fondateur. La revue de presse résume des sources publiques datées et les cite ; les chiffres sont ceux rapportés par ces sources. Les laboratoires utilisent des données simulées. Revue pédagogique : rien ici ne constitue un conseil en investissement.
