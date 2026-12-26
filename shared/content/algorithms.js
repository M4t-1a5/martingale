// Martingale — les algorithmes qui font tourner la finance.

export const ALGORITHMS = [
  {
    slug: 'euler-maruyama',
    name: 'Euler-Maruyama',
    year: 1955,
    authors: 'Gisiro Maruyama',
    field: 'Simulation',
    summary: `Discrétiser une équation différentielle stochastique en petits pas : la dérive fait avancer, le bruit gaussien secoue. C’est le premier schéma qu’on écrit pour simuler un prix, un taux ou une variance.`,
    why: `Presque toutes les simulations Monte Carlo de modèles sans solution exacte commencent ici. Sa convergence forte est d’ordre ½ ; le schéma de Milstein ajoute un terme correctif pour atteindre l’ordre 1.`,
    code: `function euler(x0, drift, diffusion, T, n, normal) {
  const dt = T / n, path = [x0];
  let x = x0;
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    x += drift(x, t) * dt + diffusion(x, t) * Math.sqrt(dt) * normal();
    path.push(x);
  }
  return path;
}`,
    complexity: 'O(n) par trajectoire',
    glyph: 'euler',
  },
  {
    slug: 'box-muller',
    name: 'Box-Muller',
    year: 1958,
    authors: 'George Box, Mervin Muller',
    field: 'Aléa',
    summary: `Transformer deux nombres uniformes en deux variables gaussiennes indépendantes, par un passage en coordonnées polaires. Le rayon vient du logarithme, l’angle est uniforme.`,
    why: `Chaque trajectoire simulée consomme des milliers de tirages gaussiens. La variante polaire de Marsaglia évite les fonctions trigonométriques ; l’algorithme Ziggurat est encore plus rapide.`,
    code: `function boxMuller(uniform) {
  const u1 = uniform(), u2 = uniform();
  const r = Math.sqrt(-2 * Math.log(u1));
  const a = 2 * Math.PI * u2;
  return [r * Math.cos(a), r * Math.sin(a)];
}`,
    complexity: 'O(1) par paire',
    glyph: 'box-muller',
  },
  {
    slug: 'mersenne-twister',
    name: 'Mersenne Twister',
    year: 1998,
    authors: 'Makoto Matsumoto, Takuji Nishimura',
    field: 'Aléa',
    summary: `Un générateur pseudo-aléatoire de période 2¹⁹⁹³⁷ − 1, un nombre premier de Mersenne. Il produit des suites qui passent la plupart des tests statistiques, de façon reproductible à partir d’une graine.`,
    why: `Générateur par défaut de Python, R, MATLAB et Excel pendant des années. Il n’est pas cryptographique : à partir de 624 sorties, on peut reconstruire tout son état interne.`,
    code: `// État : 624 mots de 32 bits. Extraction d'un nombre :
let y = mt[index++];
y ^= y >>> 11;
y ^= (y << 7) & 0x9d2c5680;
y ^= (y << 15) & 0xefc60000;
y ^= y >>> 18;
return y >>> 0; // « tempering » : mélange les bits de sortie`,
    complexity: 'O(1) amorti',
    glyph: 'bits',
  },
  {
    slug: 'sobol',
    name: 'Suites de Sobol',
    year: 1967,
    authors: 'Ilya M. Sobol',
    field: 'Simulation',
    summary: `Des points « quasi aléatoires » qui remplissent l’espace de façon régulière, sans trous ni amas. On ne cherche plus l’imprévisibilité mais l’uniformité.`,
    why: `En quasi-Monte Carlo, l’erreur peut décroître presque en 1/n au lieu de 1/√n. Paskov et Traub (1995) l’ont montré sur des CMO à 360 dimensions : la finance a adopté la méthode.`,
    code: `// Dimension 1 : suite de van der Corput en base 2
function vanDerCorput(i) {
  let x = 0, f = 0.5;
  while (i > 0) { x += f * (i & 1); i >>= 1; f /= 2; }
  return x;   // 0.5, 0.25, 0.75, 0.125, 0.625…
}
// Sobol généralise avec des « nombres directeurs » par dimension.`,
    complexity: 'O(log n) par point',
    glyph: 'sobol',
  },
  {
    slug: 'cholesky',
    name: 'Décomposition de Cholesky',
    year: 1924,
    authors: 'André-Louis Cholesky',
    field: 'Algèbre linéaire',
    summary: `Factoriser une matrice de covariance Σ en L·Lᵀ, où L est triangulaire. Multiplier un vecteur de gaussiennes indépendantes par L produit des gaussiennes corrélées selon Σ.`,
    why: `Indispensable pour simuler des portefeuilles multi-actifs, des paniers et des courbes de taux. Cholesky, officier d’artillerie français mort en 1918, ne l’a jamais publiée : elle paraît après sa mort.`,
    code: `function cholesky(S) {
  const n = S.length, L = S.map(() => Array(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= i; j++) {
      let s = S[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
    }
  return L;
}`,
    complexity: 'O(n³ / 3)',
    glyph: 'cholesky',
  },
  {
    slug: 'newton-raphson-vol-implicite',
    name: 'Newton-Raphson pour la vol implicite',
    year: 1982,
    authors: 'Steven Manaster, Gary Koehler',
    field: 'Calibration',
    summary: `Retrouver la volatilité qui rend le prix de Black-Scholes égal au prix de marché. La dérivée du prix par rapport à σ, le vega, sert de pente pour converger en quelques itérations.`,
    why: `Exécuté des millions de fois par jour sur tous les desks. Manaster et Koehler proposent un point de départ qui garantit la convergence ; Jäckel (2015) atteint la précision machine en deux itérations.`,
    code: `function impliedVol(price, S, K, T, r) {
  let s = 0.2;
  for (let i = 0; i < 50; i++) {
    const { price: p, vega } = blackScholes(S, K, T, r, s);
    const diff = p - price;
    if (Math.abs(diff) < 1e-10) break;
    s -= diff / vega;            // pas de Newton
  }
  return s;
}`,
    complexity: 'Convergence quadratique',
    glyph: 'newton',
  },
  {
    slug: 'longstaff-schwartz',
    name: 'Longstaff-Schwartz',
    year: 2001,
    authors: 'Francis Longstaff, Eduardo Schwartz',
    field: 'Pricing',
    summary: `Pricer une option américaine par Monte Carlo. À chaque date d’exercice, on régresse les flux futurs actualisés sur des fonctions du prix courant pour estimer la valeur de continuation.`,
    why: `Il a levé le principal obstacle de Monte Carlo : l’exercice anticipé. C’est la méthode standard pour les options bermudéennes et le calcul des expositions futures en XVA.`,
    code: `for (let t = T - 1; t >= 1; t--) {
  const itm = paths.filter(p => payoff(p[t]) > 0);
  const X = itm.map(p => [1, p[t], p[t] ** 2]);
  const Y = itm.map(p => discount * cash[p.id]);
  const beta = leastSquares(X, Y);       // régression
  for (const p of itm) {
    const cont = beta[0] + beta[1] * p[t] + beta[2] * p[t] ** 2;
    if (payoff(p[t]) > cont) cash[p.id] = payoff(p[t]); // exercer
    else cash[p.id] *= discount;
  }
}`,
    complexity: 'O(n · m · k²)',
    glyph: 'lsm',
  },
  {
    slug: 'carr-madan-fft',
    name: 'Carr-Madan par FFT',
    year: 1999,
    authors: 'Peter Carr, Dilip Madan',
    field: 'Pricing',
    summary: `Quand on connaît la fonction caractéristique d’un modèle (Heston, Variance Gamma…), une transformée de Fourier rapide donne en un seul passage les prix de calls pour des centaines de strikes.`,
    why: `Cette méthode rend la calibration des modèles à volatilité stochastique et à sauts quasi instantanée. La méthode COS de Fang et Oosterlee (2008) l’a souvent remplacée depuis.`,
    code: `// Pseudo-code en arithmétique complexe (C.exp, C.mul…)
// ψ(v) = e^{-rT} φ(v − (α+1)i) / (α² + α − v² + i(2α+1)v)
const x = v.map((vj, j) =>
  C.mul(C.exp(C.i(b * vj)), psi(vj), eta * simpson(j)));
const y = fft(x);                      // N prix d'un coup
const calls = k.map((ku, u) => Math.exp(-alpha * ku) / Math.PI * y[u].re);`,
    complexity: 'O(N log N) pour N strikes',
    glyph: 'fft',
  },
  {
    slug: 'bootstrapping-courbe',
    name: 'Bootstrapping de la courbe',
    year: null,
    authors: 'Pratique de marché',
    field: 'Taux',
    summary: `Construire la courbe zéro-coupon de proche en proche. Le premier instrument donne le premier taux ; chaque instrument suivant n’ajoute qu’une inconnue, qu’on isole en réutilisant les taux déjà trouvés.`,
    why: `C’est ainsi qu’on construit chaque matin les courbes de dépôts, futures et swaps qui servent à actualiser tous les flux. Depuis 2008, on bootstrappe plusieurs courbes : une d’actualisation, une par ténor d’index.`,
    code: `const df = [];   // facteurs d'actualisation
for (const bond of instruments) {   // triés par maturité
  const known = bond.coupons.slice(0, -1)
    .reduce((s, c, i) => s + c * df[i], 0);
  const last = bond.coupons.at(-1) + bond.notional;
  df.push((bond.price - known) / last);   // une seule inconnue
}
const zero = df.map((d, i) => -Math.log(d) / maturity[i]);`,
    complexity: 'O(n²)',
    glyph: 'bootstrap',
  },
  {
    slug: 'acp-courbe-des-taux',
    name: 'ACP de la courbe des taux',
    year: 1991,
    authors: 'Robert Litterman, José Scheinkman',
    field: 'Taux',
    summary: `Une analyse en composantes principales des variations de taux révèle trois mouvements : translation, pentification, torsion. Ensemble, ils expliquent l’essentiel des variations quotidiennes de la courbe.`,
    why: `Les desks de taux couvrent leurs positions facteur par facteur plutôt que maturité par maturité. Le résultat a structuré la gestion du risque obligataire depuis plus de trente ans.`,
    code: `const C = covariance(dailyChanges);      // maturités × maturités
const { values, vectors } = eigen(C);    // valeurs propres décroissantes
const explained = values.map(v => v / sum(values));
// vectors[0] ≈ niveau  (tous de même signe)
// vectors[1] ≈ pente   (change de signe une fois)
// vectors[2] ≈ courbure (change de signe deux fois)`,
    complexity: 'O(m³) pour m maturités',
    glyph: 'pca',
  },
  {
    slug: 'twap-vwap',
    name: 'TWAP et VWAP',
    year: 1988,
    authors: 'Berkowitz, Logue, Noser ; André Perold',
    field: 'Exécution',
    summary: `Découper un gros ordre en petits morceaux. Le TWAP répartit uniformément dans le temps ; le VWAP suit le profil de volume historique de la journée, en « U » sur les actions, plus chargé à l’ouverture et à la clôture.`,
    why: `Les deux algorithmes d’exécution les plus utilisés au monde, et les étalons de mesure de la qualité d’exécution. En 1988, Berkowitz, Logue et Noser installent le VWAP comme étalon de coût, et Perold définit l’implementation shortfall, l’écart au prix de décision.`,
    code: `function vwapSchedule(total, volumeProfile) {
  const sum = volumeProfile.reduce((a, b) => a + b, 0);
  return volumeProfile.map(v => Math.round(total * v / sum));
}
// TWAP : même chose avec un profil plat
const twap = (total, n) => Array(n).fill(total / n);`,
    complexity: 'O(n)',
    glyph: 'vwap',
  },
  {
    slug: 'turtle-donchian',
    name: 'Les règles des Turtles',
    year: 1983,
    authors: 'Richard Dennis, William Eckhardt',
    field: 'Stratégie',
    summary: `Acheter quand le prix casse son plus haut des 20 derniers jours, vendre quand il casse son plus bas : c’est le canal de Donchian. Les positions sont dimensionnées par la volatilité (ATR) et coupées sur un stop de 2 ATR.`,
    why: `En 1983, Dennis parie avec Eckhardt qu’on peut enseigner le trading. Il forme une vingtaine de novices, les « Turtles ». Les règles, publiées plus tard, sont l’archétype des stratégies de suivi de tendance des CTA.`,
    code: `const hi = max(close.slice(t - 20, t));
const lo = min(close.slice(t - 10, t));
const N = atr(high, low, close, 20, t);           // volatilité
const unit = 0.01 * equity / (N * pointValue);    // 1 % de risque par N
if (close[t] > hi && pos === 0) pos = +unit;      // cassure haussière
if (pos > 0 && (close[t] < lo || close[t] < entry - 2 * N)) pos = 0;`,
    complexity: 'O(1) par barre',
    glyph: 'donchian',
  },
];
