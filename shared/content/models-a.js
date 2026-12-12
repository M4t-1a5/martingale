// Martingale — modèles du calendrier éditorial (1/2).
// Chaque fiche se lit en 3 à 4 minutes ; le laboratoire interactif en ajoute 1 ou 2.

export const MODELS_A = [
  {
    slug: 'black-scholes',
    title: 'Black-Scholes-Merton',
    category: 'pricing',
    year: 1973,
    authors: 'Fischer Black, Myron Scholes, Robert C. Merton',
    dek: 'Comment une seule équation a donné un prix au risque, et fait naître le marché moderne des options.',
    intuition: [
      `Avant 1973, une option se négociait au flair. Black et Scholes ont posé une idée radicale : si l’on peut fabriquer une option en ajustant en continu un portefeuille d’actions et de cash, alors son prix est le coût de cette fabrication. Plus besoin de deviner l’humeur du marché ni le rendement espéré de l’action.`,
      `Le geste clé s’appelle la <em>couverture delta</em>. À chaque instant, on détient $\\Delta$ actions pour chaque option vendue. Les petits mouvements du prix se compensent, le portefeuille devient sans risque, il doit donc rapporter le taux sans risque. Tout le reste découle de cette égalité.`,
    ],
    equation: {
      tex: 'C = S\\,N(d_1) - K e^{-rT} N(d_2), \\quad d_{1,2} = \\frac{\\ln(S/K) + (r \\pm \\tfrac{1}{2}\\sigma^2)T}{\\sigma\\sqrt{T}}',
      legend: [['C', 'prix du call européen'], ['S', 'prix de l’action'], ['K', 'prix d’exercice'], ['T', 'maturité, en années'], ['r', 'taux sans risque'], ['\\sigma', 'volatilité'], ['N', 'répartition de la loi normale']],
    },
    mechanics: [
      `Le prix suit un mouvement brownien géométrique : des rendements gaussiens, une volatilité $\\sigma$ constante. Sous ces hypothèses, l’absence d’arbitrage impose une équation aux dérivées partielles, l’équation de la chaleur déguisée, dont la solution fermée est la formule ci-dessus. $N(d_2)$ se lit comme la probabilité, dans le monde « neutre au risque », que l’option finisse dans la monnaie.`,
      `Le seul paramètre inobservable est $\\sigma$. C’est pourquoi les opérateurs cotent les options en volatilité plutôt qu’en euros : la formule sert de convertisseur.`,
    ],
    lab: { id: 'black-scholes', caption: 'Bougez le prix d’exercice et la volatilité : la courbe de valeur se décolle du payoff à l’échéance. Cet écart est la valeur temps.' },
    practice: [
      `Chaque desk d’options au monde affiche encore des grecques issues de cette formule : delta, gamma, vega, thêta. Le Chicago Board Options Exchange a ouvert en avril 1973, quelques semaines avant la publication de l’article ; en quelques années, les calculatrices Texas Instruments intégraient la formule.`,
    ],
    limits: [
      `La volatilité n’est pas constante et les rendements ont des queues épaisses. Après le krach de 1987, la volatilité implicite varie selon le prix d’exercice : c’est le « smile ». Scholes et Merton reçoivent le Nobel en 1997, Black étant mort en 1995. L’année suivante, LTCM, le fonds dont ils sont associés, s’effondre.`,
    ],
    takeaways: [
      'Le prix d’une option est le coût de sa réplication, pas une espérance de gain.',
      'Le rendement espéré de l’action n’apparaît nulle part dans la formule.',
      'On cote en volatilité implicite : la formule sert de langue commune au marché.',
    ],
    paper: { authors: 'F. Black, M. Scholes', year: 1973, title: 'The Pricing of Options and Corporate Liabilities', journal: 'Journal of Political Economy, 81(3), 637–654', url: 'https://doi.org/10.1086/260062' },
    further: [{ text: 'R. C. Merton (1973), Theory of Rational Option Pricing, Bell Journal of Economics', url: 'https://doi.org/10.2307/3003143' }],
  },
  {
    slug: 'arbre-binomial',
    title: 'L’arbre binomial',
    category: 'pricing',
    year: 1979,
    authors: 'John C. Cox, Stephen A. Ross, Mark Rubinstein',
    dek: 'Le monde ne connaît que deux issues à chaque pas. Il n’en faut pas plus pour pricer presque tout.',
    intuition: [
      `Imaginez qu’à chaque pas, une action ne puisse que monter d’un facteur $u$ ou baisser d’un facteur $d$. Ce monde jouet suffit : avec une action et du cash, on reproduit exactement l’option sur un pas, donc son prix est fixé sans connaître la probabilité réelle de hausse.`,
      `On empile ensuite les pas pour former un arbre. On part des valeurs connues à l’échéance, le payoff, et on remonte nœud par nœud vers aujourd’hui. C’est la récurrence à rebours, l’idée la plus réutilisée de la finance quantitative.`,
    ],
    equation: {
      tex: 'V_{i} = e^{-r\\Delta t}\\left[ p\\, V_{i+1}^{\\uparrow} + (1-p)\\, V_{i+1}^{\\downarrow} \\right], \\quad p = \\frac{e^{r\\Delta t} - d}{u - d}, \\quad u = e^{\\sigma\\sqrt{\\Delta t}}',
      legend: [['V_i', 'valeur de l’option au nœud'], ['p', 'probabilité neutre au risque'], ['u, d', 'facteurs de hausse et de baisse, d = 1/u'], ['\\Delta t', 'durée d’un pas']],
    },
    mechanics: [
      `$p$ n’est pas une vraie probabilité : c’est le poids qui rend l’actif actualisé « équitable ». Quand le nombre de pas tend vers l’infini, l’arbre de Cox-Ross-Rubinstein converge vers Black-Scholes. Mais l’arbre fait mieux : à chaque nœud, on peut comparer la valeur de continuation à l’exercice immédiat, ce qui donne le prix des options américaines.`,
    ],
    lab: { id: 'binomial', caption: 'Chaque nœud affiche la valeur de l’option. Augmentez le nombre de pas : l’écart avec Black-Scholes se resserre en oscillant.' },
    practice: [
      `Les arbres restent la méthode de référence pour les options américaines sur actions et pour enseigner le pricing. Leurs cousins trinomiaux servent aux modèles de taux comme Hull-White.`,
    ],
    limits: [
      `La convergence oscille selon la parité du nombre de pas et la position du strike entre deux nœuds. Au-delà de deux ou trois sous-jacents, le nombre de nœuds explose : c’est le fléau de la dimension, et Monte Carlo prend le relais.`,
    ],
    takeaways: [
      'Un pas, deux issues, une réplication exacte : le prix ne dépend pas des probabilités réelles.',
      'La récurrence à rebours permet de traiter l’exercice anticipé.',
      'Avec assez de pas, l’arbre converge vers Black-Scholes.',
    ],
    paper: { authors: 'J. C. Cox, S. A. Ross, M. Rubinstein', year: 1979, title: 'Option Pricing: A Simplified Approach', journal: 'Journal of Financial Economics, 7(3), 229–263', url: 'https://doi.org/10.1016/0304-405X(79)90015-1' },
    further: [{ text: 'W. F. Sharpe (1978), Investments, première esquisse du modèle à deux états', url: '' }],
  },
  {
    slug: 'monte-carlo',
    title: 'Monte Carlo',
    category: 'pricing',
    year: 1977,
    authors: 'Phelim P. Boyle',
    dek: 'Simuler des milliers de futurs possibles, puis faire la moyenne. La méthode la plus simple est aussi la plus universelle.',
    intuition: [
      `Le prix d’une option est l’espérance actualisée de son payoff sous la mesure neutre au risque. Quand la formule fermée n’existe pas, on simule : on tire des milliers de trajectoires du sous-jacent, on calcule le payoff de chacune, on fait la moyenne et on actualise.`,
      `La loi des grands nombres garantit la convergence, le théorème central limite en donne la vitesse. L’erreur décroît en $1/\\sqrt{n}$ : pour diviser l’erreur par dix, il faut cent fois plus de simulations.`,
    ],
    equation: {
      tex: '\\hat{V} = e^{-rT}\\, \\frac{1}{n}\\sum_{i=1}^{n} \\Phi\\big(S_T^{(i)}\\big), \\quad \\text{erreur} \\approx \\frac{\\hat{s}}{\\sqrt{n}}',
      legend: [['\\Phi', 'payoff, par exemple (S_T − K)⁺'], ['S_T^{(i)}', 'i-ème prix simulé à l’échéance'], ['\\hat{s}', 'écart-type empirique des payoffs']],
    },
    mechanics: [
      `Boyle publie la première application aux options en 1977. Les praticiens ont depuis empilé des techniques de réduction de variance. Les variables antithétiques réutilisent chaque tirage $z$ avec son opposé $-z$. Les variables de contrôle corrigent l’estimateur avec un produit dont on connaît le prix exact. Les suites quasi aléatoires de Sobol remplissent l’espace plus régulièrement.`,
    ],
    lab: { id: 'monte-carlo', caption: 'L’estimation converge vers le prix exact de Black-Scholes. La bande montre l’intervalle de confiance à 95 %.' },
    practice: [
      `Monte Carlo règne sur les produits exotiques dépendant du chemin (asiatiques, barrières, autocalls), sur les modèles multi-actifs et sur le calcul des ajustements de valorisation XVA, où l’on simule des millions de scénarios de marché.`,
    ],
    limits: [
      `Lent pour une précision élevée et délicat pour l’exercice anticipé : il faut alors l’algorithme de Longstaff-Schwartz (2001). Les grecques par différences finies sont bruitées ; on leur préfère la différentiation automatique adjointe.`,
    ],
    takeaways: [
      'Prix = moyenne actualisée de payoffs simulés.',
      'L’erreur baisse en 1/√n, quelle que soit la dimension du problème.',
      'La réduction de variance compte autant que la puissance de calcul.',
    ],
    paper: { authors: 'P. P. Boyle', year: 1977, title: 'Options: A Monte Carlo Approach', journal: 'Journal of Financial Economics, 4(3), 323–338', url: 'https://doi.org/10.1016/0304-405X(77)90005-8' },
    further: [{ text: 'P. Glasserman (2003), Monte Carlo Methods in Financial Engineering, Springer', url: 'https://doi.org/10.1007/978-0-387-21617-1' }],
  },
  {
    slug: 'heston',
    title: 'Heston',
    category: 'volatilite',
    year: 1993,
    authors: 'Steven L. Heston',
    dek: 'Et si la volatilité était elle-même aléatoire ? Le modèle qui donne au smile une explication et une formule.',
    intuition: [
      `Dans Black-Scholes, la volatilité est une constante. Sur les marchés, elle respire : elle grimpe dans les krachs et retombe lentement ensuite. Heston fait de la variance $v_t$ un second processus aléatoire, qui revient vers un niveau moyen $\\theta$ à la vitesse $\\kappa$.`,
      `L’ingrédient décisif est la corrélation $\\rho$ entre le prix et sa variance. Négative sur les actions, elle signifie que les baisses s’accompagnent d’une volatilité accrue. Cela épaissit la queue gauche de la distribution et produit le skew observé sur les indices.`,
    ],
    equation: {
      tex: 'dS_t = rS_t\\,dt + \\sqrt{v_t}\\,S_t\\,dW^S_t, \\qquad dv_t = \\kappa(\\theta - v_t)\\,dt + \\xi\\sqrt{v_t}\\,dW^v_t, \\qquad d\\langle W^S, W^v \\rangle_t = \\rho\\,dt',
      legend: [['v_t', 'variance instantanée'], ['\\kappa', 'vitesse de retour à la moyenne'], ['\\theta', 'variance de long terme'], ['\\xi', 'volatilité de la volatilité'], ['\\rho', 'corrélation prix-variance']],
    },
    mechanics: [
      `La force du papier : une formule quasi fermée. La fonction caractéristique du log-prix est connue analytiquement, et une transformée de Fourier inverse donne le prix des calls en quelques millisecondes. Calibrer cinq paramètres sur une nappe entière d’options devient possible en temps réel.`,
    ],
    lab: { id: 'heston', caption: 'Volatilité de la volatilité et corrélation : regardez la volatilité s’emballer pendant les baisses quand ρ est négatif.' },
    practice: [
      `Heston est le modèle à volatilité stochastique le plus utilisé en banque, souvent comme brique d’un modèle plus riche (Heston local-stochastique). Il sert de référence pour tester les méthodes numériques.`,
    ],
    limits: [
      `Il peine à reproduire le smile très pentu des maturités courtes, qui demanderait des sauts ou une volatilité « rugueuse ». La condition de Feller $2\\kappa\\theta > \\xi^2$, qui empêche la variance de toucher zéro, est souvent violée après calibration.`,
    ],
    takeaways: [
      'La variance devient un processus qui revient vers sa moyenne.',
      'Une corrélation négative prix-volatilité crée le skew des actions.',
      'Fonction caractéristique connue : calibration rapide par Fourier.',
    ],
    paper: { authors: 'S. L. Heston', year: 1993, title: 'A Closed-Form Solution for Options with Stochastic Volatility with Applications to Bond and Currency Options', journal: 'Review of Financial Studies, 6(2), 327–343', url: 'https://doi.org/10.1093/rfs/6.2.327' },
    further: [{ text: 'J. Gatheral (2006), The Volatility Surface: A Practitioner’s Guide, Wiley', url: '' }],
  },
  {
    slug: 'volatilite-locale',
    title: 'Volatilité locale',
    category: 'volatilite',
    year: 1994,
    authors: 'Bruno Dupire ; Emanuel Derman & Iraj Kani',
    dek: 'Lire dans les prix d’options la volatilité que le marché attend, à chaque prix et à chaque date.',
    intuition: [
      `Le marché cote une nappe entière de volatilités implicites, une par strike et par maturité. Dupire pose la question à l’envers : existe-t-il une fonction $\\sigma(S, t)$, qui ne dépend que du prix et du temps, capable de reproduire exactement tous ces prix ?`,
      `La réponse est oui, et elle est unique. La volatilité locale est la volatilité instantanée que le marché « anticipe » si le prix passe par $K$ à la date $T$. C’est une lecture des prix, pas une prévision.`,
    ],
    equation: {
      tex: '\\sigma_{\\text{loc}}^2(K, T) = \\frac{\\partial_T C(K,T)}{\\tfrac{1}{2} K^2\\, \\partial_{KK} C(K,T)}',
      legend: [['C(K,T)', 'prix du call de strike K et de maturité T'], ['\\partial_T C', 'sensibilité à la maturité'], ['\\partial_{KK} C', 'convexité en strike, densité risque-neutre']],
    },
    mechanics: [
      `La formule ci-dessus est écrite à taux et dividendes nuls. Le dénominateur, la dérivée seconde du prix en strike, est la densité de probabilité risque-neutre (Breeden-Litzenberger, 1978). Une règle de pouce utile, dite « règle des deux » : près de la monnaie, la volatilité locale varie avec le strike environ deux fois plus vite que la volatilité implicite.`,
    ],
    lab: { id: 'local-vol', caption: 'Smile implicite et approximation de la volatilité locale. Faites tourner la nappe en 3D par glisser-déposer.' },
    practice: [
      `Le modèle est le standard pour les exotiques actions, car il recolle parfaitement aux vanilles. Derman et Kani publient la même année une version en arbre binomial implicite, chez Goldman Sachs.`,
    ],
    limits: [
      `La dynamique du smile est fausse : quand le prix monte, le smile prédit se déplace à contre-sens du marché (Hagan et al., 2002). Les produits sensibles au smile futur, comme les options sur variance forward, sont mal valorisés. D’où les modèles mixtes local-stochastique.`,
    ],
    takeaways: [
      'Une seule fonction σ(S,t) reproduit exactement toute la nappe de vanilles.',
      'C’est une lecture des prix, pas une prévision de la volatilité.',
      'Bonne pour calibrer, mauvaise pour la dynamique du smile.',
    ],
    paper: { authors: 'B. Dupire', year: 1994, title: 'Pricing with a Smile', journal: 'Risk, 7(1), 18–20', url: '' },
    further: [{ text: 'E. Derman, I. Kani (1994), Riding on a Smile, Risk 7(2)', url: '' }, { text: 'D. Breeden, R. Litzenberger (1978), Prices of State-Contingent Claims Implicit in Option Prices, Journal of Business', url: 'https://doi.org/10.1086/296025' }],
  },
  {
    slug: 'sabr',
    title: 'SABR',
    category: 'volatilite',
    year: 2002,
    authors: 'Patrick Hagan, Deep Kumar, Andrew Lesniewski, Diana Woodward',
    dek: 'Quatre paramètres pour dessiner un smile, et une approximation qui a conquis les desks de taux.',
    intuition: [
      `SABR, pour <em>Stochastic Alpha Beta Rho</em>, modélise un prix forward $F$ dont la volatilité $\\alpha$ est elle-même aléatoire. Chaque paramètre a un rôle lisible : $\\alpha$ fixe le niveau, $\\beta$ la relation entre niveau du prix et volatilité, $\\rho$ la pente du smile, $\\nu$ sa courbure.`,
      `L’article est né d’un constat : la volatilité locale prédit une dynamique du smile opposée à celle du marché. SABR corrige ce défaut tout en restant assez simple pour être calibré à la volée.`,
    ],
    equation: {
      tex: 'dF_t = \\alpha_t F_t^{\\beta}\\, dW_t, \\qquad d\\alpha_t = \\nu\\, \\alpha_t\\, dZ_t, \\qquad d\\langle W, Z\\rangle_t = \\rho\\, dt',
      legend: [['F_t', 'prix forward'], ['\\alpha_t', 'volatilité stochastique'], ['\\beta', 'exposant CEV, entre 0 et 1'], ['\\nu', 'volatilité de la volatilité'], ['\\rho', 'corrélation']],
    },
    mechanics: [
      `Le cœur pratique du papier est une formule asymptotique qui donne directement la volatilité implicite Black pour chaque strike. Pas de simulation, pas d’EDP : une expression algébrique. C’est elle que le laboratoire ci-dessous évalue en temps réel.`,
    ],
    lab: { id: 'sabr', caption: 'Formule de Hagan évaluée en direct. ρ incline le smile, ν le creuse, β change la façon dont le niveau réagit au prix.' },
    practice: [
      `SABR est devenu la convention de marché pour coter les swaptions et les caps. Chaque maturité et chaque ténor reçoit sa propre calibration, et β est souvent fixé par convention.`,
    ],
    limits: [
      `L’approximation se dégrade pour les strikes très bas et les maturités longues, au point de produire des densités négatives, donc de l’arbitrage. Avec les taux négatifs des années 2010, on a dû le décaler (shifted SABR) ou passer à des versions exactes.`,
    ],
    takeaways: [
      'Quatre paramètres, chacun avec un sens visuel sur le smile.',
      'Une formule fermée de volatilité implicite, d’où son succès en salle.',
      'Fragile dans les ailes : surveillez la densité implicite.',
    ],
    paper: { authors: 'P. S. Hagan, D. Kumar, A. S. Lesniewski, D. E. Woodward', year: 2002, title: 'Managing Smile Risk', journal: 'Wilmott Magazine, septembre 2002, 84–108', url: '' },
    further: [{ text: 'Hagan et al. (2014), Arbitrage-Free SABR, Wilmott', url: '' }],
  },
  {
    slug: 'sauts-merton',
    title: 'Saut-diffusion',
    category: 'pricing',
    year: 1976,
    authors: 'Robert C. Merton',
    dek: 'Les marchés ne glissent pas toujours : parfois ils sautent. Merton ajoute des chocs soudains au mouvement brownien.',
    intuition: [
      `Un mouvement brownien est continu : aucune variation n’est jamais brutale. Pourtant, une annonce de résultats, une dévaluation ou une faillite font sauter les prix d’un coup. Merton superpose à la diffusion un processus de Poisson : en moyenne $\\lambda$ sauts par an, chacun d’amplitude aléatoire.`,
      `Le résultat est une distribution des rendements aux queues épaisses, plus pointue au centre que la loi normale, ce qu’on observe sur toutes les classes d’actifs.`,
    ],
    equation: {
      tex: '\\frac{dS_t}{S_{t^-}} = (\\mu - \\lambda k)\\,dt + \\sigma\\,dW_t + (J - 1)\\,dN_t, \\qquad \\ln J \\sim \\mathcal{N}(\\mu_J, \\sigma_J^2)',
      legend: [['N_t', 'processus de Poisson d’intensité λ'], ['J', 'facteur multiplicatif du saut'], ['k', 'saut moyen, E[J] − 1'], ['\\mu_J, \\sigma_J', 'moyenne et dispersion du log-saut']],
    },
    mechanics: [
      `Le risque de saut ne peut pas être couvert avec la seule action : le marché est incomplet. Merton suppose que ce risque est diversifiable, donc non rémunéré. Le prix d’un call devient alors une moyenne de prix de Black-Scholes, pondérée par la probabilité d’observer 0, 1, 2… sauts.`,
    ],
    lab: { id: 'jumps', caption: 'Augmentez l’intensité des sauts : la distribution des rendements quotidiens s’écarte de la cloche gaussienne.' },
    practice: [
      `Les modèles à sauts expliquent le smile très pentu des options courtes, que la volatilité stochastique seule reproduit mal. Bates (1996) combine les deux. Les sauts sont centraux en crédit, en change émergent et sur l’électricité.`,
    ],
    limits: [
      `Les paramètres de sauts sont difficiles à estimer : par définition, les sauts sont rares. Le marché étant incomplet, le prix dépend d’une hypothèse sur la rémunération du risque de saut.`,
    ],
    takeaways: [
      'Diffusion plus sauts de Poisson : des queues épaisses dès les maturités courtes.',
      'Le risque de saut ne se couvre pas avec le sous-jacent seul.',
      'Le prix est une moyenne de prix de Black-Scholes conditionnels au nombre de sauts.',
    ],
    paper: { authors: 'R. C. Merton', year: 1976, title: 'Option Pricing When Underlying Stock Returns Are Discontinuous', journal: 'Journal of Financial Economics, 3(1–2), 125–144', url: 'https://doi.org/10.1016/0304-405X(76)90022-2' },
    further: [{ text: 'D. Bates (1996), Jumps and Stochastic Volatility, Review of Financial Studies', url: 'https://doi.org/10.1093/rfs/9.1.69' }],
  },
  {
    slug: 'volatilite-rugueuse',
    title: 'Volatilité rugueuse',
    category: 'volatilite',
    year: 2018,
    authors: 'Jim Gatheral, Thibault Jaisson, Mathieu Rosenbaum',
    dek: 'Mesurée finement, la volatilité est bien plus irrégulière qu’un mouvement brownien. Une découverte empirique qui a redessiné le domaine.',
    intuition: [
      `Prenez la volatilité réalisée d’un indice, jour après jour, et regardez comment ses variations grandissent avec l’horizon. Pour un mouvement brownien, l’écart grandit comme $\\Delta^{1/2}$. Gatheral, Jaisson et Rosenbaum mesurent un exposant proche de $0{,}1$ sur de nombreux indices boursiers.`,
      `Un exposant de Hurst $H$ aussi faible signifie une trajectoire extrêmement « rugueuse » : de petites variations violentes, empilées à toutes les échelles. La volatilité n’a pas de mémoire longue, contrairement à ce qu’on croyait : elle est rugueuse.`,
    ],
    equation: {
      tex: '\\log \\sigma_t = \\nu\\, W^H_t + c, \\qquad \\mathbb{E}\\left[ |W^H_{t+\\Delta} - W^H_t|^2 \\right] = \\Delta^{2H}, \\quad H \\approx 0{,}1',
      legend: [['W^H', 'mouvement brownien fractionnaire'], ['H', 'exposant de Hurst ; 0,5 pour le brownien standard'], ['\\nu', 'intensité de la volatilité de la volatilité']],
    },
    mechanics: [
      `Ce modèle, dit RFSV, reproduit sans effort le comportement du skew à maturité courte, qui explose comme $T^{H - 1/2}$, alors que les modèles classiques prédisent une pente qui reste finie. Une hypothèse unique explique à la fois les séries temporelles et la nappe d’options.`,
    ],
    lab: { id: 'rough', caption: 'Comparez une trajectoire avec H = 0,5 (brownien) et la rugosité mesurée sur les marchés. Même aléa, autre exposant.' },
    practice: [
      `Les modèles rough Bergomi et rough Heston servent désormais à pricer les options courtes sur indices et à prévoir la volatilité réalisée. La recherche 2026 se concentre sur leur calibration rapide par réseaux de neurones.`,
    ],
    limits: [
      `Le processus n’est pas markovien : le futur dépend de toute l’histoire. La simulation est coûteuse et les méthodes d’EDP classiques ne s’appliquent pas. Une partie du débat porte aussi sur le biais de mesure de la rugosité.`,
    ],
    takeaways: [
      'La log-volatilité se comporte comme un brownien fractionnaire avec H ≈ 0,1.',
      'Une seule hypothèse explique séries temporelles et skew court terme.',
      'Prix à payer : modèles non markoviens, simulation plus lourde.',
    ],
    paper: { authors: 'J. Gatheral, T. Jaisson, M. Rosenbaum', year: 2018, title: 'Volatility is Rough', journal: 'Quantitative Finance, 18(6), 933–949', url: 'https://doi.org/10.1080/14697688.2017.1393551' },
    further: [{ text: 'C. Bayer, P. Friz, J. Gatheral (2016), Pricing under Rough Volatility, Quantitative Finance', url: 'https://doi.org/10.1080/14697688.2015.1099717' }],
  },
  {
    slug: 'vasicek',
    title: 'Vasicek',
    category: 'taux',
    year: 1977,
    authors: 'Oldřich Vašíček',
    dek: 'Les taux d’intérêt sont attirés par un niveau normal. Un ressort, du bruit, et toute une courbe des taux en découle.',
    intuition: [
      `Une action peut monter indéfiniment ; un taux d’intérêt, non. Il oscille autour d’un niveau que la politique monétaire et l’économie rendent « normal ». Vasicek modélise le taux court par un processus d’Ornstein-Uhlenbeck : un ressort qui ramène $r_t$ vers $\\theta$, secoué par du bruit.`,
      `De cette seule dynamique, il déduit le prix de toutes les obligations zéro-coupon, donc la courbe des taux entière. Selon la position de $r$ par rapport à $\\theta$, la courbe est croissante, décroissante ou bossue.`,
    ],
    equation: {
      tex: 'dr_t = \\kappa(\\theta - r_t)\\,dt + \\sigma\\,dW_t, \\qquad P(t,T) = A(\\tau)\\, e^{-B(\\tau)\\, r_t}, \\quad B(\\tau) = \\frac{1 - e^{-\\kappa\\tau}}{\\kappa}',
      legend: [['r_t', 'taux court'], ['\\kappa', 'force de rappel'], ['\\theta', 'niveau de long terme'], ['P(t,T)', 'prix du zéro-coupon'], ['\\tau', 'maturité résiduelle T − t']],
    },
    mechanics: [
      `Le modèle est « affine » : le log-prix des obligations est linéaire en $r_t$. Cette propriété fonde une famille entière, de Cox-Ingersoll-Ross (1985) aux modèles affines multifacteurs de Duffie et Kan. La demi-vie d’un choc vaut $\\ln 2 / \\kappa$.`,
    ],
    lab: { id: 'vasicek', caption: 'Trajectoires du taux court sur dix ans et courbe des taux implicite. Placez r au-dessus de θ : la courbe s’inverse.' },
    practice: [
      `Le même processus sert en crédit (le modèle de Vasicek à un facteur est au cœur des formules de capital bancaire de Bâle II) et en trading de spreads qui reviennent à la moyenne.`,
    ],
    limits: [
      `Les taux peuvent devenir négatifs avec une probabilité non nulle. Critique majeure en 1977, curiosité entre 2014 et 2022 quand le taux de dépôt de la BCE était sous zéro. Un seul facteur ne capte pas les torsions de la courbe.`,
    ],
    takeaways: [
      'Le taux court revient vers θ avec une demi-vie ln 2/κ.',
      'Une dynamique de taux court suffit à générer toute la courbe.',
      'Les taux négatifs, défaut théorique d’hier, sont devenus réalité.',
    ],
    paper: { authors: 'O. Vasicek', year: 1977, title: 'An Equilibrium Characterization of the Term Structure', journal: 'Journal of Financial Economics, 5(2), 177–188', url: 'https://doi.org/10.1016/0304-405X(77)90016-2' },
    further: [{ text: 'J. Cox, J. Ingersoll, S. Ross (1985), A Theory of the Term Structure of Interest Rates, Econometrica', url: 'https://doi.org/10.2307/1911242' }],
  },
  {
    slug: 'nelson-siegel',
    title: 'Nelson-Siegel',
    category: 'taux',
    year: 1987,
    authors: 'Charles R. Nelson, Andrew F. Siegel',
    dek: 'Trois nombres pour résumer une courbe des taux : niveau, pente, courbure.',
    intuition: [
      `Une banque centrale observe quelques dizaines d’obligations ; elle veut une courbe lisse, définie pour toutes les maturités. Nelson et Siegel proposent une forme fonctionnelle parcimonieuse : trois facteurs, chacun pondéré par une courbe de charge fixe.`,
      `$\\beta_0$ est le niveau de long terme. $\\beta_1$ pèse sur le court terme et règle la pente. $\\beta_2$ crée une bosse aux maturités intermédiaires. $\\lambda$ choisit où se situe cette bosse.`,
    ],
    equation: {
      tex: 'y(\\tau) = \\beta_0 + \\beta_1 \\frac{1 - e^{-\\tau/\\lambda}}{\\tau/\\lambda} + \\beta_2 \\left( \\frac{1 - e^{-\\tau/\\lambda}}{\\tau/\\lambda} - e^{-\\tau/\\lambda} \\right)',
      legend: [['y(\\tau)', 'taux zéro-coupon de maturité τ'], ['\\beta_0', 'niveau'], ['\\beta_1', 'pente'], ['\\beta_2', 'courbure'], ['\\lambda', 'échelle de temps de la bosse']],
    },
    mechanics: [
      `Ces trois facteurs coïncident presque avec les trois premières composantes principales des variations de taux, mises en évidence par Litterman et Scheinkman en 1991. Diebold et Li (2006) en font un modèle de prévision dynamique : on prévoit les trois bêtas, pas les dizaines de taux.`,
    ],
    lab: { id: 'nelson-siegel', caption: 'La courbe (trait plein) est la somme des trois contributions. Jouez sur β₁ pour inverser la courbe.' },
    practice: [
      `La plupart des banques centrales publient leurs courbes avec Nelson-Siegel ou son extension à quatre facteurs de Svensson (1994). La BCE diffuse chaque jour une courbe Svensson de la zone euro.`,
    ],
    limits: [
      `La forme n’impose pas l’absence d’arbitrage entre maturités ; Christensen, Diebold et Rudebusch (2011) en donnent une version cohérente. Estimation instable quand β₁ et β₂ se compensent.`,
    ],
    takeaways: [
      'Niveau, pente, courbure : trois facteurs expliquent l’essentiel des courbes.',
      'Lisse, interprétable, utilisé par les banques centrales.',
      'Proche des composantes principales des mouvements de taux.',
    ],
    paper: { authors: 'C. R. Nelson, A. F. Siegel', year: 1987, title: 'Parsimonious Modeling of Yield Curves', journal: 'Journal of Business, 60(4), 473–489', url: 'https://doi.org/10.1086/296409' },
    further: [{ text: 'F. Diebold, C. Li (2006), Forecasting the Term Structure of Government Bond Yields, Journal of Econometrics', url: 'https://doi.org/10.1016/j.jeconom.2005.03.005' }],
  },
  {
    slug: 'garch',
    title: 'ARCH et GARCH',
    category: 'risque',
    year: 1986,
    authors: 'Robert F. Engle (1982) ; Tim Bollerslev (1986)',
    dek: 'Les grandes variations suivent les grandes variations. Le modèle qui a fait de la volatilité une quantité prévisible.',
    intuition: [
      `Regardez n’importe quelle série de rendements : les périodes agitées se regroupent, les périodes calmes aussi. Mandelbrot l’avait noté dès 1963. Engle propose en 1982 de modéliser la variance de demain comme une fonction des chocs d’aujourd’hui : c’est ARCH.`,
      `Son élève Bollerslev ajoute en 1986 la variance passée elle-même. GARCH(1,1) devient le cheval de trait de l’économétrie financière : trois paramètres, et la volatilité devient prévisible à court terme.`,
    ],
    equation: {
      tex: 'r_t = \\sigma_t\\, \\varepsilon_t, \\qquad \\sigma_t^2 = \\omega + \\alpha\\, r_{t-1}^2 + \\beta\\, \\sigma_{t-1}^2',
      legend: [['r_t', 'rendement du jour'], ['\\sigma_t^2', 'variance conditionnelle'], ['\\alpha', 'réaction au dernier choc'], ['\\beta', 'persistance'], ['\\omega', 'plancher, lié à la variance de long terme']],
    },
    mechanics: [
      `La somme $\\alpha + \\beta$ mesure la persistance : proche de 1 sur les données journalières, typiquement 0,98. La variance revient vers $\\omega / (1 - \\alpha - \\beta)$. La moyenne mobile exponentielle de RiskMetrics est un cas limite, sans retour à la moyenne.`,
    ],
    lab: { id: 'garch', caption: 'Rendements simulés et volatilité conditionnelle. Montez β : les grappes de volatilité s’allongent.' },
    practice: [
      `GARCH alimente les calculs de VaR, le dimensionnement des positions par ciblage de volatilité et la prévision de volatilité réalisée. Engle reçoit le Nobel en 2003 pour ARCH, aux côtés de Clive Granger.`,
    ],
    limits: [
      `La version de base réagit de façon symétrique aux hausses et aux baisses, alors que les baisses font davantage monter la volatilité. Les variantes EGARCH (Nelson, 1991) et GJR (1993) captent cet effet de levier.`,
    ],
    takeaways: [
      'La volatilité forme des grappes : elle est prévisible à court terme.',
      'α + β proche de 1 signale une forte persistance.',
      'Base des modèles de risque, à étendre pour l’asymétrie.',
    ],
    paper: { authors: 'T. Bollerslev', year: 1986, title: 'Generalized Autoregressive Conditional Heteroskedasticity', journal: 'Journal of Econometrics, 31(3), 307–327', url: 'https://doi.org/10.1016/0304-4076(86)90063-1' },
    further: [{ text: 'R. Engle (1982), Autoregressive Conditional Heteroscedasticity…, Econometrica', url: 'https://doi.org/10.2307/1912773' }],
  },
  {
    slug: 'var-expected-shortfall',
    title: 'VaR et Expected Shortfall',
    category: 'risque',
    year: 1999,
    authors: 'J.P. Morgan RiskMetrics (1994) ; Artzner, Delbaen, Eber, Heath (1999)',
    dek: 'Combien peut-on perdre un mauvais jour ? Et que se passe-t-il au-delà ? Deux mesures, une querelle mathématique.',
    intuition: [
      `La Value-at-Risk répond à une question de dirigeant : « au seuil de 99 %, quelle perte ne sera dépassée qu’un jour sur cent ? ». Chez J.P. Morgan, le président Dennis Weatherstone exige ce chiffre unique chaque soir, le fameux rapport de 16 h 15. RiskMetrics le rend public en 1994.`,
      `Mais la VaR ne dit rien de la profondeur du trou au-delà du seuil. L’Expected Shortfall répond à la question suivante : <em>quand</em> on dépasse la VaR, combien perd-on en moyenne ?`,
    ],
    equation: {
      tex: '\\mathrm{VaR}_\\alpha = -\\inf\\{ x : \\mathbb{P}(L \\le x) > 1 - \\alpha \\}, \\qquad \\mathrm{ES}_\\alpha = -\\mathbb{E}\\left[ X \\mid X \\le -\\mathrm{VaR}_\\alpha \\right]',
      legend: [['X', 'rendement ou P&L du portefeuille'], ['\\alpha', 'niveau de confiance, par exemple 99 %'], ['\\mathrm{ES}', 'perte moyenne dans la queue']],
    },
    mechanics: [
      `Artzner, Delbaen, Eber et Heath définissent en 1999 les axiomes d’une mesure de risque « cohérente ». La VaR viole la sous-additivité : la VaR d’un portefeuille peut dépasser la somme des VaR de ses parties, ce qui pénalise la diversification. L’Expected Shortfall respecte les quatre axiomes.`,
    ],
    lab: { id: 'var-es', caption: 'Distribution simulée à queues épaisses. La VaR marque le seuil, l’ES la moyenne au-delà. Comparez au calcul gaussien.' },
    practice: [
      `Le Comité de Bâle a remplacé la VaR à 99 % par l’Expected Shortfall à 97,5 % dans sa revue fondamentale du portefeuille de négociation (FRTB). La VaR reste l’indicateur de pilotage quotidien de la plupart des salles.`,
    ],
    limits: [
      `Les deux mesures dépendent de l’historique ou du modèle choisi. L’ES est plus difficile à valider a posteriori (backtesting) que la VaR, qu’on vérifie simplement en comptant les dépassements.`,
    ],
    takeaways: [
      'La VaR donne un seuil, l’ES la perte moyenne au-delà.',
      'L’ES est cohérente ; la VaR peut décourager la diversification.',
      'Bâle est passé de la VaR 99 % à l’ES 97,5 %.',
    ],
    paper: { authors: 'P. Artzner, F. Delbaen, J.-M. Eber, D. Heath', year: 1999, title: 'Coherent Measures of Risk', journal: 'Mathematical Finance, 9(3), 203–228', url: 'https://doi.org/10.1111/1467-9965.00068' },
    further: [{ text: 'J.P. Morgan / Reuters (1996), RiskMetrics — Technical Document, 4e édition', url: '' }],
  },
  {
    slug: 'merton-credit',
    title: 'Le modèle de crédit de Merton',
    category: 'risque',
    year: 1974,
    authors: 'Robert C. Merton',
    dek: 'Une action est une option d’achat sur l’entreprise. De cette idée découle la probabilité de faillite.',
    intuition: [
      `À l’échéance de sa dette $D$, une entreprise dont les actifs valent $V$ rembourse ses créanciers si $V > D$ ; sinon, les créanciers prennent les actifs. Les actionnaires reçoivent donc $\\max(V - D, 0)$ : exactement le payoff d’un call sur les actifs, de strike $D$.`,
      `La dette, elle, vaut une obligation sans risque moins un put. Toute la machinerie de Black-Scholes s’applique au bilan d’une entreprise. La faillite survient quand les actifs tombent sous la dette.`,
    ],
    equation: {
      tex: 'E = V\\,N(d_1) - D e^{-rT} N(d_2), \\qquad \\mathrm{PD} = N(-d_2), \\qquad d_2 = \\frac{\\ln(V/D) + (r - \\tfrac{1}{2}\\sigma_V^2)T}{\\sigma_V\\sqrt{T}}',
      legend: [['E', 'valeur des fonds propres'], ['V', 'valeur des actifs'], ['D', 'nominal de la dette'], ['\\sigma_V', 'volatilité des actifs'], ['\\mathrm{PD}', 'probabilité de défaut risque-neutre']],
    },
    mechanics: [
      `$d_2$ est une « distance au défaut » : le nombre d’écarts-types qui séparent les actifs du seuil de faillite. Comme $V$ et $\\sigma_V$ ne sont pas observables, on les déduit du cours de bourse et de sa volatilité, en inversant deux équations.`,
    ],
    lab: { id: 'merton-credit', caption: 'Trajectoires des actifs face au mur de la dette. Augmentez le levier : la probabilité de défaut et le spread s’envolent.' },
    practice: [
      `KMV, racheté par Moody’s en 2002, industrialise l’approche sous le nom d’Expected Default Frequency, calibrée sur des bases historiques de défauts. Les modèles structurels relient marché actions et marché du crédit.`,
    ],
    limits: [
      `Le défaut ne peut survenir qu’à l’échéance, et une entreprise saine a une probabilité de défaut quasi nulle à court terme, ce qui sous-estime les spreads courts observés. Black et Cox (1976) ajoutent une barrière franchissable à tout moment.`,
    ],
    takeaways: [
      'Actions = call sur les actifs ; dette = sans risque moins un put.',
      'La distance au défaut se lit en écarts-types.',
      'Spreads courts sous-estimés : il faut des barrières ou des sauts.',
    ],
    paper: { authors: 'R. C. Merton', year: 1974, title: 'On the Pricing of Corporate Debt: The Risk Structure of Interest Rates', journal: 'Journal of Finance, 29(2), 449–470', url: 'https://doi.org/10.1111/j.1540-6261.1974.tb03058.x' },
    further: [{ text: 'F. Black, J. Cox (1976), Valuing Corporate Securities: Some Effects of Bond Indenture Provisions, Journal of Finance', url: 'https://doi.org/10.1111/j.1540-6261.1976.tb01891.x' }],
  },
];
