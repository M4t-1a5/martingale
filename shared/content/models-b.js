// Martingale — modèles du calendrier éditorial (2/2).

export const MODELS_B = [
  {
    slug: 'markowitz',
    title: 'La frontière de Markowitz',
    category: 'portefeuille',
    year: 1952,
    authors: 'Harry Markowitz',
    dek: 'Le risque d’un portefeuille n’est pas la somme des risques. Quatorze pages qui ont fondé la gestion moderne.',
    intuition: [
      `Avant Markowitz, on choisissait des actions une à une, pour leurs qualités propres. Son article de 1952 déplace le regard vers le portefeuille entier. Ce qui compte n’est pas la volatilité de chaque titre, mais la façon dont ils bougent <em>ensemble</em>.`,
      `Deux actifs imparfaitement corrélés se compensent partiellement : le mélange est moins risqué que la moyenne de ses parties. Pour chaque niveau de rendement visé, il existe un portefeuille de risque minimal. L’ensemble de ces portefeuilles dessine la frontière efficiente.`,
    ],
    equation: {
      tex: '\\min_{w}\\; w^{\\top} \\Sigma\\, w \\quad \\text{sous} \\quad w^{\\top}\\mu = m, \\quad w^{\\top}\\mathbb{1} = 1',
      legend: [['w', 'poids des actifs'], ['\\Sigma', 'matrice de covariance'], ['\\mu', 'rendements espérés'], ['m', 'rendement visé']],
    },
    mechanics: [
      `Le problème est quadratique et se résout en forme fermée quand les ventes à découvert sont permises. La frontière est une hyperbole dans le plan volatilité-rendement. Son point le plus à gauche est le portefeuille de variance minimale, qui ne dépend que de $\\Sigma$.`,
    ],
    lab: { id: 'markowitz', caption: 'Chaque point est un portefeuille aléatoire de quatre actifs. Baissez la corrélation : la frontière recule vers la gauche, la diversification paie.' },
    practice: [
      `L’optimisation moyenne-variance structure l’allocation d’actifs des fonds de pension et des assureurs. Markowitz partage le Nobel 1990 avec William Sharpe et Merton Miller.`,
    ],
    limits: [
      `L’optimiseur est un « maximiseur d’erreurs » (Michaud, 1989) : de petites erreurs sur les rendements espérés produisent des poids extrêmes et instables. D’où le recours aux contraintes, au rétrécissement de la covariance, à Black-Litterman ou à HRP.`,
    ],
    takeaways: [
      'Le risque d’un portefeuille dépend des corrélations, pas seulement des volatilités.',
      'La frontière efficiente rassemble les meilleurs compromis risque-rendement.',
      'Sans précautions, l’optimisation amplifie les erreurs d’estimation.',
    ],
    paper: { authors: 'H. Markowitz', year: 1952, title: 'Portfolio Selection', journal: 'Journal of Finance, 7(1), 77–91', url: 'https://doi.org/10.1111/j.1540-6261.1952.tb01525.x' },
    further: [{ text: 'R. Michaud (1989), The Markowitz Optimization Enigma: Is ‘Optimized’ Optimal?, Financial Analysts Journal', url: 'https://doi.org/10.2469/faj.v45.n1.31' }],
  },
  {
    slug: 'capm',
    title: 'Le MEDAF (CAPM)',
    category: 'portefeuille',
    year: 1964,
    authors: 'William F. Sharpe ; John Lintner ; Jan Mossin ; Jack Treynor',
    dek: 'Un seul risque est rémunéré : celui qu’on ne peut pas diversifier. Le bêta entre dans la langue courante.',
    intuition: [
      `Si tous les investisseurs optimisent à la Markowitz avec les mêmes informations, ils détiennent tous le même portefeuille risqué : le marché lui-même. Le risque propre à chaque titre disparaît par diversification. Il ne reste que l’exposition au marché.`,
      `Le bêta mesure cette exposition. Un titre de bêta 1,5 amplifie de 50 % les mouvements du marché. Le modèle d’évaluation des actifs financiers, ou MEDAF, affirme que le rendement espéré excédentaire est proportionnel au bêta, et à rien d’autre.`,
    ],
    equation: {
      tex: '\\mathbb{E}[R_i] - r_f = \\beta_i\\, \\big(\\mathbb{E}[R_m] - r_f\\big), \\qquad \\beta_i = \\frac{\\operatorname{Cov}(R_i, R_m)}{\\operatorname{Var}(R_m)}',
      legend: [['R_i', 'rendement du titre i'], ['R_m', 'rendement du marché'], ['r_f', 'taux sans risque'], ['\\beta_i', 'sensibilité au marché']],
    },
    mechanics: [
      `La droite de marché des titres relie le bêta au rendement espéré. Un titre au-dessus de la droite a un alpha positif : il rapporte plus que son risque systématique ne le justifie. Le bêta s’estime par une simple régression des rendements du titre sur ceux du marché.`,
    ],
    lab: { id: 'capm', caption: 'Rendements mensuels simulés d’une action face au marché. La pente de la régression est le bêta ; la dispersion autour est le risque diversifiable.' },
    practice: [
      `Le MEDAF sert à calculer le coût des fonds propres dans les valorisations DCF, à mesurer la performance des gérants (l’alpha de Jensen, 1968) et à construire les stratégies « bêta faible ».`,
    ],
    limits: [
      `Empiriquement, la relation entre bêta et rendement est trop plate : les titres à bêta faible rapportent plus que prévu (Black, Jensen, Scholes, 1972 ; Frazzini et Pedersen, 2014). Le portefeuille de marché réel est inobservable, critique de Roll (1977).`,
    ],
    takeaways: [
      'Seul le risque systématique, mesuré par le bêta, est rémunéré.',
      'L’alpha est l’écart à la droite de marché des titres.',
      'Empiriquement, la droite est trop plate : d’où les modèles multifacteurs.',
    ],
    paper: { authors: 'W. F. Sharpe', year: 1964, title: 'Capital Asset Prices: A Theory of Market Equilibrium under Conditions of Risk', journal: 'Journal of Finance, 19(3), 425–442', url: 'https://doi.org/10.1111/j.1540-6261.1964.tb02865.x' },
    further: [{ text: 'A. Frazzini, L. H. Pedersen (2014), Betting Against Beta, Journal of Financial Economics', url: 'https://doi.org/10.1016/j.jfineco.2013.10.005' }],
  },
  {
    slug: 'fama-french',
    title: 'Les facteurs de Fama-French',
    category: 'portefeuille',
    year: 1993,
    authors: 'Eugene F. Fama, Kenneth R. French',
    dek: 'Le bêta ne suffit pas. Taille et valeur expliquent une large part de ce qu’il laisse inexpliqué.',
    intuition: [
      `Au début des années 1990, Fama et French constatent que le bêta n’explique presque plus les écarts de rendement entre actions américaines. Deux caractéristiques simples font mieux : la taille de l’entreprise et son ratio valeur comptable sur valeur de marché.`,
      `Ils construisent deux portefeuilles « facteurs » : SMB, petites moins grandes capitalisations, et HML, valeurs « value » moins valeurs « growth ». Avec le marché, ces trois facteurs expliquent l’essentiel de la variance des portefeuilles diversifiés.`,
    ],
    equation: {
      tex: 'R_{i,t} - r_{f,t} = \\alpha_i + \\beta_i\\, \\mathrm{MKT}_t + s_i\\, \\mathrm{SMB}_t + h_i\\, \\mathrm{HML}_t + \\varepsilon_{i,t}',
      legend: [['\\mathrm{MKT}', 'excès de rendement du marché'], ['\\mathrm{SMB}', 'facteur taille (small minus big)'], ['\\mathrm{HML}', 'facteur valeur (high minus low)'], ['\\alpha_i', 'rendement inexpliqué']],
    },
    mechanics: [
      `On régresse les rendements d’un fonds sur les facteurs. Les coefficients révèlent son style réel : un gérant « value small caps » aura des $s$ et $h$ positifs. Ce qui reste, l’alpha, est la vraie valeur ajoutée. Kenneth French publie gratuitement les séries de facteurs depuis des décennies.`,
    ],
    lab: { id: 'fama-french', caption: 'Un fonds simulé avec des expositions connues. La régression retrouve les vraies charges ; l’alpha estimé oscille autour de zéro.' },
    practice: [
      `Toute l’industrie du « smart beta » repose sur cette grille. En 2015, Fama et French ajoutent la rentabilité et l’investissement (modèle à cinq facteurs). Fama reçoit le Nobel en 2013.`,
    ],
    limits: [
      `La prime value a été longue et décevante entre 2007 et 2020. La multiplication des facteurs publiés, plus de 300 selon Harvey, Liu et Zhu (2016), pose un sérieux problème de tests multiples.`,
    ],
    takeaways: [
      'Marché, taille, valeur : trois facteurs pour lire le style d’un portefeuille.',
      'L’alpha est ce qui reste après les facteurs.',
      'Méfiance envers le « zoo des facteurs » : beaucoup ne survivent pas aux tests.',
    ],
    paper: { authors: 'E. F. Fama, K. R. French', year: 1993, title: 'Common Risk Factors in the Returns on Stocks and Bonds', journal: 'Journal of Financial Economics, 33(1), 3–56', url: 'https://doi.org/10.1016/0304-405X(93)90023-5' },
    further: [{ text: 'C. Harvey, Y. Liu, H. Zhu (2016), …and the Cross-Section of Expected Returns, Review of Financial Studies', url: 'https://doi.org/10.1093/rfs/hhv059' }],
  },
  {
    slug: 'black-litterman',
    title: 'Black-Litterman',
    category: 'portefeuille',
    year: 1992,
    authors: 'Fischer Black, Robert Litterman',
    dek: 'Partir de l’équilibre du marché, puis y injecter ses convictions, dosées par sa confiance.',
    intuition: [
      `L’optimisation de Markowitz exige des rendements espérés pour chaque actif, et produit des portefeuilles absurdes au moindre écart. Black et Litterman, chez Goldman Sachs, renversent la logique : on part des rendements <em>implicites</em> que le marché « suppose » pour que ses pondérations actuelles soient optimales.`,
      `L’investisseur exprime ensuite quelques vues, par exemple « les actions européennes battront les américaines de 2 % », chacune avec un degré de confiance. Le modèle mélange les deux sources par un raisonnement bayésien.`,
    ],
    equation: {
      tex: '\\mu_{BL} = \\left[ (\\tau\\Sigma)^{-1} + P^{\\top}\\Omega^{-1}P \\right]^{-1} \\left[ (\\tau\\Sigma)^{-1}\\Pi + P^{\\top}\\Omega^{-1}Q \\right], \\qquad \\Pi = \\delta\\, \\Sigma\\, w_{\\text{mkt}}',
      legend: [['\\Pi', 'rendements d’équilibre implicites'], ['P, Q', 'matrice et valeurs des vues'], ['\\Omega', 'incertitude des vues'], ['\\tau', 'incertitude sur l’équilibre'], ['\\delta', 'aversion au risque']],
    },
    mechanics: [
      `Sans vue, on retrouve exactement le portefeuille de marché. Une vue faiblement crue ne déplace les poids que légèrement, et seulement sur les actifs concernés. C’est ce qui rend le modèle utilisable : les portefeuilles restent intuitifs et stables.`,
    ],
    lab: { id: 'black-litterman', caption: 'Une vue : « l’actif B battra l’actif D ». Augmentez la confiance : les poids s’écartent du marché, mais seulement là où la vue porte.' },
    practice: [
      `Utilisé par les gérants multi-actifs et les allocataires institutionnels pour traduire les vues des comités d’investissement en portefeuilles.`,
    ],
    limits: [
      `Les paramètres τ et Ω sont délicats à choisir et changent fortement le résultat. Le modèle hérite des hypothèses de Markowitz : normalité, horizon unique.`,
    ],
    takeaways: [
      'Point de départ : les rendements implicites de l’équilibre du marché.',
      'Les vues s’ajoutent avec une confiance explicite, à la manière bayésienne.',
      'Des portefeuilles stables et intuitifs, là où Markowitz déraille.',
    ],
    paper: { authors: 'F. Black, R. Litterman', year: 1992, title: 'Global Portfolio Optimization', journal: 'Financial Analysts Journal, 48(5), 28–43', url: 'https://doi.org/10.2469/faj.v48.n5.28' },
    further: [{ text: 'T. Idzorek (2005), A Step-by-Step Guide to the Black-Litterman Model', url: '' }],
  },
  {
    slug: 'critere-de-kelly',
    title: 'Le critère de Kelly',
    category: 'portefeuille',
    year: 1956,
    authors: 'John L. Kelly Jr.',
    dek: 'Combien miser quand on a un avantage ? Un ingénieur des Bell Labs répond par la théorie de l’information.',
    intuition: [
      `Vous avez un avantage : une pièce truquée qui tombe sur pile 55 fois sur 100. Miser tout à chaque coup mène presque sûrement à la ruine ; miser trop peu gaspille l’avantage. Kelly cherche la fraction qui maximise la vitesse de croissance du capital à long terme.`,
      `La réponse maximise l’espérance du <em>logarithme</em> de la richesse. Pour un pari simple, la fraction optimale est l’avantage divisé par la cote. Au-delà du double de cette fraction, la croissance devient négative : on perd de l’argent avec un jeu gagnant.`,
    ],
    equation: {
      tex: 'g(f) = p\\,\\ln(1 + bf) + (1-p)\\,\\ln(1 - f), \\qquad f^{*} = p - \\frac{1-p}{b}',
      legend: [['f', 'fraction du capital misée'], ['p', 'probabilité de gain'], ['b', 'gain net par euro misé'], ['g(f)', 'taux de croissance logarithmique']],
    },
    mechanics: [
      `Kelly publie dans le Bell System Technical Journal, en reliant le taux de croissance optimal au débit d’information d’un canal bruité, dans l’esprit de Shannon. Pour un actif continu de rendement excédentaire $\\mu$ et de volatilité $\\sigma$, la fraction optimale devient $\\mu / \\sigma^2$.`,
    ],
    lab: { id: 'kelly', caption: 'La courbe de croissance culmine en f*. Les trajectoires de richesse montrent ce que coûte un sur-pari.' },
    practice: [
      `Edward Thorp l’applique au blackjack puis à son fonds Princeton Newport. La plupart des praticiens jouent « demi-Kelly » : trois quarts de la croissance, une volatilité divisée par deux.`,
    ],
    limits: [
      `Kelly suppose des probabilités connues avec certitude. En pratique, on surestime son avantage, et sur-parier est bien plus coûteux que sous-parier. Les trajectoires restent très volatiles, avec des pertes temporaires profondes.`,
    ],
    takeaways: [
      'Maximiser l’espérance du log de la richesse, pas la richesse moyenne.',
      'f* = avantage / cote ; au-delà de 2f*, la croissance devient négative.',
      'En pratique : demi-Kelly, car l’avantage est toujours incertain.',
    ],
    paper: { authors: 'J. L. Kelly Jr.', year: 1956, title: 'A New Interpretation of Information Rate', journal: 'Bell System Technical Journal, 35(4), 917–926', url: 'https://doi.org/10.1002/j.1538-7305.1956.tb03809.x' },
    further: [{ text: 'E. O. Thorp (2006), The Kelly Criterion in Blackjack, Sports Betting and the Stock Market', url: '' }],
  },
  {
    slug: 'hierarchical-risk-parity',
    title: 'Hierarchical Risk Parity',
    category: 'portefeuille',
    year: 2016,
    authors: 'Marcos López de Prado',
    dek: 'Allouer le risque comme on range une bibliothèque : par familles d’actifs, sans jamais inverser la matrice de covariance.',
    intuition: [
      `L’optimisation de Markowitz inverse la matrice de covariance, une opération numériquement instable dès que les actifs sont nombreux et corrélés. López de Prado propose de s’en passer en s’inspirant de l’apprentissage automatique.`,
      `On regroupe d’abord les actifs par similarité, avec une classification hiérarchique. On réordonne la matrice pour que les actifs proches soient voisins. Puis on répartit le capital de haut en bas : chaque branche de l’arbre reçoit une part inversement proportionnelle à son risque.`,
    ],
    equation: {
      tex: 'd_{ij} = \\sqrt{\\tfrac{1}{2}(1 - \\rho_{ij})}, \\qquad \\alpha = 1 - \\frac{V_{L}}{V_{L} + V_{R}}',
      legend: [['d_{ij}', 'distance entre actifs déduite de la corrélation'], ['V_L, V_R', 'variances des deux sous-groupes'], ['\\alpha', 'part du capital allouée au groupe de gauche']],
    },
    mechanics: [
      `Trois étapes : classification, quasi-diagonalisation, bissection récursive. Les actifs très corrélés se partagent le risque entre eux au lieu de se concurrencer. Le portefeuille est diversifié par construction et reste stable quand les données changent un peu.`,
    ],
    lab: { id: 'hrp', caption: 'Matrice de corrélation avant et après réordonnancement : des blocs apparaissent. Les barres donnent les poids HRP.' },
    practice: [
      `HRP et ses variantes sont utilisés dans des fonds systématiques et chez des allocataires qui cherchent une diversification robuste sans prévision de rendement.`,
    ],
    limits: [
      `La classification à lien simple est sensible aux valeurs aberrantes, et la bissection coupe l’arbre de façon un peu arbitraire. Les résultats hors échantillon publiés dépendent fortement des données et des périodes testées.`,
    ],
    takeaways: [
      'Aucune inversion de matrice : stabilité numérique.',
      'L’arbre de corrélations guide une allocation de haut en bas.',
      'Une diversification robuste, sans prévision de rendements.',
    ],
    paper: { authors: 'M. López de Prado', year: 2016, title: 'Building Diversified Portfolios that Outperform Out of Sample', journal: 'Journal of Portfolio Management, 42(4), 59–69', url: 'https://doi.org/10.3905/jpm.2016.42.4.059' },
    further: [{ text: 'M. López de Prado (2018), Advances in Financial Machine Learning, Wiley', url: '' }],
  },
  {
    slug: 'kyle',
    title: 'Le modèle de Kyle',
    category: 'microstructure',
    year: 1985,
    authors: 'Albert S. Kyle',
    dek: 'Un initié, des ordres aléatoires, un teneur de marché. Comment l’information se glisse dans les prix.',
    intuition: [
      `Trois acteurs. Un initié connaît la vraie valeur de l’actif. Des « noise traders » passent des ordres sans information. Un teneur de marché voit seulement le flux total d’ordres et fixe le prix. L’initié veut profiter de son information sans se dévoiler.`,
      `À l’équilibre, il trade juste assez pour se cacher dans le bruit. Le teneur de marché, qui sait qu’une partie du flux est informée, déplace le prix proportionnellement au flux : c’est le célèbre lambda de Kyle, mesure de l’impact de prix.`,
    ],
    equation: {
      tex: 'p = p_0 + \\lambda\\, (x + u), \\qquad \\lambda = \\frac{\\sigma_v}{2\\,\\sigma_u}, \\qquad x = \\beta\\,(v - p_0), \\quad \\beta = \\frac{\\sigma_u}{\\sigma_v}',
      legend: [['v', 'vraie valeur, connue de l’initié'], ['x', 'ordre de l’initié'], ['u', 'ordres non informés'], ['\\lambda', 'impact de prix'], ['\\sigma_u, \\sigma_v', 'dispersion du bruit et de la valeur']],
    },
    mechanics: [
      `Plus il y a de bruit, plus l’initié trade gros et plus le marché est profond : λ baisse. À l’équilibre, la moitié de l’information privée passe dans les prix en une période. En version continue, elle s’y incorpore graduellement, au rythme exact qui laisse l’initié indétectable.`,
    ],
    lab: { id: 'kyle', caption: 'Flux d’ordres et valeur révélée. Augmentez le bruit : la droite d’impact s’aplatit, le marché devient plus profond.' },
    practice: [
      `Le lambda de Kyle est estimé empiriquement par la régression des variations de prix sur le flux d’ordres signé. Il sert à mesurer la liquidité et à calibrer les modèles de coût d’exécution.`,
    ],
    limits: [
      `Un seul initié, un teneur de marché neutre au risque, des lois normales. Les extensions à plusieurs initiés (Holden et Subrahmanyam, 1992) montrent que la concurrence accélère la révélation.`,
    ],
    takeaways: [
      'Le prix bouge avec le flux d’ordres parce que le flux contient de l’information.',
      'λ = σᵥ / 2σᵤ : le bruit rend le marché profond.',
      'L’initié se cache dans le bruit et révèle son information graduellement.',
    ],
    paper: { authors: 'A. S. Kyle', year: 1985, title: 'Continuous Auctions and Insider Trading', journal: 'Econometrica, 53(6), 1315–1335', url: 'https://doi.org/10.2307/1913210' },
    further: [{ text: 'L. Glosten, P. Milgrom (1985), Bid, Ask and Transaction Prices…, Journal of Financial Economics', url: 'https://doi.org/10.1016/0304-405X(85)90044-3' }],
  },
  {
    slug: 'almgren-chriss',
    title: 'Almgren-Chriss',
    category: 'microstructure',
    year: 2000,
    authors: 'Robert Almgren, Neil Chriss',
    dek: 'Vendre vite coûte de l’impact, vendre lentement expose au risque. L’exécution optimale est un arbitrage entre les deux.',
    intuition: [
      `Un gérant doit vendre un million d’actions avant ce soir. S’il vend tout d’un coup, il écrase le carnet d’ordres et paie un impact énorme. S’il étale, il reste exposé aux mouvements du prix pendant des heures. Almgren et Chriss formalisent ce dilemme.`,
      `Ils cherchent la trajectoire de vente qui minimise une combinaison du coût attendu et de sa variance. Le paramètre d’aversion au risque $\\lambda$ choisit le point sur une « frontière efficiente de l’exécution ».`,
    ],
    equation: {
      tex: 'x(t) = X\\, \\frac{\\sinh\\big(\\kappa\\,(T - t)\\big)}{\\sinh(\\kappa T)}, \\qquad \\kappa \\approx \\sqrt{\\frac{\\lambda\\,\\sigma^2}{\\eta}}',
      legend: [['x(t)', 'quantité restant à vendre'], ['X', 'quantité initiale'], ['\\eta', 'impact temporaire'], ['\\sigma', 'volatilité du prix'], ['\\lambda', 'aversion au risque']],
    },
    mechanics: [
      `Si $\\lambda = 0$, la solution est une vente à vitesse constante : la stratégie TWAP. Plus $\\lambda$ augmente, plus on vend vite au début pour réduire l’exposition. $1/\\kappa$ est le « temps de demi-vie » naturel de l’ordre.`,
    ],
    lab: { id: 'almgren-chriss', caption: 'Inventaire restant au fil de la séance. λ = 0 donne la ligne droite du TWAP ; plus d’aversion au risque creuse la courbe.' },
    practice: [
      `Ce cadre fonde les algorithmes d’exécution « implementation shortfall » proposés par tous les brokers. Les desks calibrent η sur leurs propres données d’impact.`,
    ],
    limits: [
      `L’impact y est linéaire et sans mémoire, alors que les études empiriques trouvent un impact en racine carrée de la taille et une résilience progressive du carnet (Obizhaeva et Wang, 2013).`,
    ],
    takeaways: [
      'Exécuter, c’est arbitrer entre coût d’impact et risque de prix.',
      'λ = 0 donne le TWAP ; l’aversion au risque accélère le début.',
      'Base de tous les algorithmes « implementation shortfall ».',
    ],
    paper: { authors: 'R. Almgren, N. Chriss', year: 2000, title: 'Optimal Execution of Portfolio Transactions', journal: 'Journal of Risk, 3(2), 5–39', url: 'https://doi.org/10.21314/JOR.2001.041' },
    further: [{ text: 'A. Obizhaeva, J. Wang (2013), Optimal Trading Strategy and Supply/Demand Dynamics, Journal of Financial Markets', url: 'https://doi.org/10.1016/j.finmar.2012.09.001' }],
  },
  {
    slug: 'avellaneda-stoikov',
    title: 'Avellaneda-Stoikov',
    category: 'microstructure',
    year: 2008,
    authors: 'Marco Avellaneda, Sasha Stoikov',
    dek: 'Le teneur de marché déplace ses prix selon son stock. Un modèle de contrôle optimal devenu la référence du market making.',
    intuition: [
      `Un teneur de marché affiche en permanence un prix d’achat et un prix de vente. Il gagne l’écart, mais accumule un stock risqué quand les ordres arrivent d’un seul côté. Avellaneda et Stoikov calculent comment placer ses cotations pour maximiser son utilité.`,
      `Deux idées. D’abord, un prix de réservation : avec un stock long, il baisse ses prix pour attirer les acheteurs et se délester. Ensuite, un écart optimal qui dépend de son aversion au risque et de la sensibilité du flux d’ordres au prix.`,
    ],
    equation: {
      tex: 'r = s - q\\,\\gamma\\,\\sigma^2 (T - t), \\qquad \\delta^a + \\delta^b = \\gamma\\,\\sigma^2 (T-t) + \\frac{2}{\\gamma}\\ln\\left(1 + \\frac{\\gamma}{k}\\right)',
      legend: [['s', 'prix moyen du marché'], ['q', 'stock détenu'], ['\\gamma', 'aversion au risque'], ['k', 'sensibilité des arrivées d’ordres à l’écart'], ['r', 'prix de réservation']],
    },
    mechanics: [
      `Les ordres arrivent selon un processus de Poisson dont l’intensité décroît exponentiellement avec la distance au prix moyen. Le problème se résout par une équation de Hamilton-Jacobi-Bellman. Le modèle s’appuie sur le travail fondateur de Ho et Stoll (1981).`,
    ],
    lab: { id: 'avellaneda-stoikov', caption: 'Prix moyen, cotations bid et ask, et stock du teneur de marché. Une forte aversion au risque resserre le stock autour de zéro.' },
    practice: [
      `Point de départ de la plupart des stratégies de tenue de marché, des actions aux cryptomonnaies. Guéant, Lehalle et Fernandez-Tapia (2013) en donnent des solutions fermées avec limite de stock.`,
    ],
    limits: [
      `Le prix suit un brownien sans tendance et le flux d’ordres ignore la sélection adverse : un ordre informé est traité comme un ordre aléatoire. Les extensions modernes ajoutent signaux à court terme et file d’attente.`,
    ],
    takeaways: [
      'Le prix de réservation glisse contre le stock détenu.',
      'L’écart optimal combine risque d’inventaire et sensibilité du flux.',
      'La brique de base du market making algorithmique.',
    ],
    paper: { authors: 'M. Avellaneda, S. Stoikov', year: 2008, title: 'High-Frequency Trading in a Limit Order Book', journal: 'Quantitative Finance, 8(3), 217–224', url: 'https://doi.org/10.1080/14697680701381228' },
    further: [{ text: 'O. Guéant, C.-A. Lehalle, J. Fernandez-Tapia (2013), Dealing with the Inventory Risk, Mathematics and Financial Economics', url: 'https://doi.org/10.1007/s11579-012-0087-0' }],
  },
  {
    slug: 'momentum',
    title: 'Le momentum',
    category: 'strategie',
    year: 1993,
    authors: 'Narasimhan Jegadeesh, Sheridan Titman',
    dek: 'Les gagnants d’hier continuent de gagner, un temps. L’anomalie la plus robuste et la plus dérangeante de la finance.',
    intuition: [
      `Classez les actions selon leur performance des six à douze derniers mois. Achetez les meilleures, vendez à découvert les pires. Jegadeesh et Titman montrent qu’entre 1965 et 1989, cette stratégie rapporte environ 1 % par mois sur le marché américain.`,
      `C’est un affront à l’efficience des marchés : une information publique, les prix passés, permet de prévoir les rendements. Le phénomène a depuis été retrouvé sur presque tous les marchés et toutes les classes d’actifs.`,
    ],
    equation: {
      tex: '\\mathrm{WML}_t = \\frac{1}{|W|}\\sum_{i \\in W} R_{i,t} - \\frac{1}{|L|}\\sum_{j \\in L} R_{j,t}, \\qquad \\text{classement sur } \\textstyle\\sum_{k=2}^{12} R_{i,t-k}',
      legend: [['W, L', 'décile des gagnants et des perdants'], ['\\mathrm{WML}', 'rendement « winners minus losers »'], ['R_{i,t-k}', 'rendement passé, hors dernier mois']],
    },
    mechanics: [
      `On saute généralement le dernier mois, car à très court terme les rendements s’inversent. Les explications se disputent : sous-réaction aux nouvelles, biais comportementaux, ou rémunération d’un risque caché. Le momentum se combine bien avec la valeur, avec laquelle il est négativement corrélé.`,
    ],
    lab: { id: 'momentum', caption: 'Univers simulé de 40 actifs dont les rendements ont une composante persistante. La persistance est le carburant du momentum.' },
    practice: [
      `Le momentum est intégré aux modèles de risque (le quatrième facteur de Carhart, 1997) et aux stratégies de suivi de tendance des CTA, qui l’appliquent en série temporelle sur les contrats à terme.`,
    ],
    limits: [
      `Il subit des krachs brutaux lors des rebonds de marché : en 2009, les perdants ont violemment rebondi. Daniel et Moskowitz (2016) montrent qu’on peut en partie les anticiper en pilotant la volatilité.`,
    ],
    takeaways: [
      'Acheter les gagnants, vendre les perdants : environ 1 % par mois historiquement.',
      'Une anomalie présente presque partout, aux explications débattues.',
      'Rare mais brutal : les « momentum crashes » lors des rebonds.',
    ],
    paper: { authors: 'N. Jegadeesh, S. Titman', year: 1993, title: 'Returns to Buying Winners and Selling Losers: Implications for Stock Market Efficiency', journal: 'Journal of Finance, 48(1), 65–91', url: 'https://doi.org/10.1111/j.1540-6261.1993.tb04702.x' },
    further: [{ text: 'K. Daniel, T. Moskowitz (2016), Momentum Crashes, Journal of Financial Economics', url: 'https://doi.org/10.1016/j.jfineco.2015.12.002' }],
  },
  {
    slug: 'pairs-trading',
    title: 'Pairs trading',
    category: 'strategie',
    year: 2006,
    authors: 'Evan Gatev, William Goetzmann, K. Geert Rouwenhorst',
    dek: 'Deux actions qui marchent ensemble finissent par se retrouver. L’arbitrage statistique dans sa forme la plus pure.',
    intuition: [
      `Coca-Cola et Pepsi, Shell et BP : certaines paires d’actions évoluent de concert. Quand l’écart entre elles s’ouvre anormalement, on vend la plus chère, on achète la moins chère, et on attend que l’écart se referme. La stratégie est neutre au marché.`,
      `Popularisée dans l’équipe de Nunzio Tartaglia chez Morgan Stanley au milieu des années 1980, elle est étudiée rigoureusement par Gatev, Goetzmann et Rouwenhorst : des rendements excédentaires annualisés allant jusqu’à 11 % sur 1962-2002, avant coûts.`,
    ],
    equation: {
      tex: 's_t = \\ln P^A_t - \\beta \\ln P^B_t, \\qquad ds_t = \\kappa(\\mu - s_t)\\,dt + \\sigma\\,dW_t, \\qquad z_t = \\frac{s_t - \\mu}{\\sigma/\\sqrt{2\\kappa}}',
      legend: [['s_t', 'écart (spread) entre les deux actifs'], ['\\beta', 'ratio de couverture'], ['\\kappa', 'vitesse de retour à la moyenne'], ['z_t', 'écart standardisé, signal d’entrée']],
    },
    mechanics: [
      `On modélise l’écart par un processus d’Ornstein-Uhlenbeck. On entre quand le z-score dépasse un seuil, souvent 2, et on sort à son retour vers 0. La demi-vie $\\ln 2/\\kappa$ indique combien de temps une position reste ouverte. La cointégration d’Engle et Granger (1987) fournit le test formel.`,
    ],
    lab: { id: 'pairs', caption: 'Écart simulé, seuils d’entrée et transactions. Une force de rappel plus faible allonge la demi-vie et espace les trades.' },
    practice: [
      `Les fonds d’arbitrage statistique généralisent l’idée à des centaines d’actions, en traitant les résidus de modèles factoriels (Avellaneda et Lee, 2010).`,
    ],
    limits: [
      `La relation peut se rompre définitivement : fusion, faillite, changement de modèle économique. Les rendements ont nettement baissé depuis les années 2000, à mesure que la stratégie s’est diffusée. En août 2007, le « quant quake » a frappé tous les fonds positionnés de la même façon.`,
    ],
    takeaways: [
      'Vendre le cher, acheter le bon marché, attendre la convergence.',
      'L’écart se modélise par un processus d’Ornstein-Uhlenbeck.',
      'Le risque majeur : une relation qui se brise pour de bon.',
    ],
    paper: { authors: 'E. Gatev, W. N. Goetzmann, K. G. Rouwenhorst', year: 2006, title: 'Pairs Trading: Performance of a Relative-Value Arbitrage Rule', journal: 'Review of Financial Studies, 19(3), 797–827', url: 'https://doi.org/10.1093/rfs/hhj020' },
    further: [{ text: 'M. Avellaneda, J.-H. Lee (2010), Statistical Arbitrage in the US Equities Market, Quantitative Finance', url: 'https://doi.org/10.1080/14697680903124632' }],
  },
  {
    slug: 'filtre-de-kalman',
    title: 'Le filtre de Kalman',
    category: 'strategie',
    year: 1960,
    authors: 'Rudolf E. Kálmán',
    dek: 'Estimer ce qu’on ne voit pas à partir de mesures bruitées. L’algorithme d’Apollo, recyclé par les traders.',
    intuition: [
      `Un état caché évolue dans le temps : la position d’une fusée, la « vraie » valeur d’un actif, un ratio de couverture. On ne l’observe qu’à travers des mesures bruitées. Le filtre de Kalman combine, à chaque instant, la prédiction du modèle et la nouvelle mesure.`,
      `Le dosage se fait selon les incertitudes : si la mesure est fiable, on la suit ; si elle est bruitée, on fait confiance au modèle. Ce poids, le gain de Kalman, se recalcule à chaque pas. Le filtre est optimal pour des systèmes linéaires gaussiens.`,
    ],
    equation: {
      tex: '\\hat{x}_{t} = \\hat{x}_{t|t-1} + K_t\\,(y_t - \\hat{x}_{t|t-1}), \\qquad K_t = \\frac{P_{t|t-1}}{P_{t|t-1} + R}, \\qquad P_{t|t-1} = P_{t-1} + Q',
      legend: [['\\hat{x}_t', 'estimation de l’état caché'], ['y_t', 'observation bruitée'], ['K_t', 'gain de Kalman, entre 0 et 1'], ['Q', 'bruit de l’état'], ['R', 'bruit de mesure']],
    },
    mechanics: [
      `Deux étapes alternent : prédire, puis corriger avec l’innovation $y_t - \\hat{x}_{t|t-1}$, la surprise apportée par la mesure. Le rapport $Q/R$ règle la réactivité du filtre. Stanley Schmidt, à la NASA Ames, l’adapte à la navigation des missions Apollo.`,
    ],
    lab: { id: 'kalman', caption: 'Points : mesures bruitées. Trait fin : la vraie valeur cachée. Trait bleu : l’estimation de Kalman et sa bande de confiance.' },
    practice: [
      `En finance, il estime des ratios de couverture qui évoluent dans le temps pour le pairs trading, calibre des modèles de taux à facteurs latents et lisse des signaux de trading.`,
    ],
    limits: [
      `Optimal seulement si le modèle est linéaire et les bruits gaussiens et bien spécifiés. Pour les systèmes non linéaires, on passe au filtre de Kalman étendu, « unscented », ou aux filtres particulaires.`,
    ],
    takeaways: [
      'Prédire, puis corriger avec la surprise de la mesure.',
      'Le gain de Kalman dose modèle et observation selon leur incertitude.',
      'En finance : ratios de couverture dynamiques et facteurs latents.',
    ],
    paper: { authors: 'R. E. Kalman', year: 1960, title: 'A New Approach to Linear Filtering and Prediction Problems', journal: 'Journal of Basic Engineering, 82(1), 35–45', url: 'https://doi.org/10.1115/1.3662552' },
    further: [{ text: 'A. Harvey (1989), Forecasting, Structural Time Series Models and the Kalman Filter, Cambridge', url: '' }],
  },
  {
    slug: 'deep-hedging',
    title: 'Deep hedging',
    category: 'pricing',
    year: 2019,
    authors: 'Hans Buehler, Lukas Gonon, Josef Teichmann, Ben Wood',
    dek: 'Et si un réseau de neurones apprenait à couvrir une option, coûts de transaction compris, sans formule ?',
    intuition: [
      `Black-Scholes suppose une couverture continue et gratuite. Dans la réalité, on rebalance à intervalles discrets, chaque transaction coûte, et la liquidité est limitée. La couverture delta n’est plus optimale, et le P&L de couverture devient aléatoire.`,
      `Buehler et ses coauteurs, chez J.P. Morgan et à l’ETH Zurich, posent la couverture comme un problème d’apprentissage. Un réseau de neurones décide de la position à chaque date, et il est entraîné sur des milliers de scénarios simulés pour minimiser une mesure de risque du P&L final.`,
    ],
    equation: {
      tex: '\\min_{\\theta}\\; \\rho\\Big( -Z_T + \\textstyle\\sum_{k} \\delta^{\\theta}_{k}\\,(S_{k+1} - S_k) - \\sum_{k} c\\,|\\delta^{\\theta}_{k} - \\delta^{\\theta}_{k-1}|\\,S_k \\Big)',
      legend: [['Z_T', 'payoff de l’option vendue'], ['\\delta^{\\theta}_k', 'position choisie par le réseau'], ['c', 'coût de transaction proportionnel'], ['\\rho', 'mesure de risque convexe, par exemple l’ES']],
    },
    mechanics: [
      `Sans frictions, le réseau retrouve le delta de Black-Scholes. Avec des coûts, il apprend une zone de non-transaction : ne pas rebalancer tant que l’écart reste modéré. Le laboratoire montre l’ingrédient de départ, l’erreur de couverture d’un delta-hedge discret, qui décroît comme $1/\\sqrt{N}$ avec le nombre de rebalancements.`,
    ],
    lab: { id: 'hedging', caption: 'Distribution du P&L d’un call vendu et couvert en delta. Plus de rebalancements resserrent la distribution, à un coût que le deep hedging apprend à arbitrer.' },
    practice: [
      `Le deep hedging est utilisé dans des banques pour des books d’options sur actions et fait l’objet d’une recherche très active en 2026, notamment sur l’apprentissage de la distribution complète du P&L de couverture.`,
    ],
    limits: [
      `Le réseau n’est bon que dans le monde qu’on lui a simulé. Sous des dynamiques plus réalistes, comme la volatilité rugueuse, les performances peuvent se dégrader nettement (Horvath, Teichmann et Žurič, 2021). L’interprétabilité et la validation réglementaire restent des défis.`,
    ],
    takeaways: [
      'La couverture devient un problème d’optimisation sur scénarios simulés.',
      'Avec frictions, le réseau apprend une zone de non-transaction.',
      'Il ne vaut que ce que valent les scénarios d’entraînement.',
    ],
    paper: { authors: 'H. Buehler, L. Gonon, J. Teichmann, B. Wood', year: 2019, title: 'Deep Hedging', journal: 'Quantitative Finance, 19(8), 1271–1291', url: 'https://doi.org/10.1080/14697688.2019.1571683' },
    further: [{ text: 'B. Horvath, J. Teichmann, Ž. Žurič (2021), Deep Hedging under Rough Volatility, Risks', url: 'https://doi.org/10.3390/risks9070138' }],
  },
];
