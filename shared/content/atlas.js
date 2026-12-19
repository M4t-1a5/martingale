// Martingale — l’atlas : les fondamentaux de la finance et la chronologie des crises.

export const FUNDAMENTALS = [
  {
    slug: 'interets-composes',
    title: 'Intérêts composés',
    viz: 'compound',
    text: `Un capital placé à 7 % double en un peu plus de dix ans : c’est la règle de 72, qui divise 72 par le taux. Les intérêts produisent eux-mêmes des intérêts, d’où une croissance exponentielle. Jacob Bernoulli découvre en 1683 la constante e en étudiant la capitalisation continue.`,
    formula: 'C_n = C_0\\,(1 + r)^n, \\qquad C(t) = C_0\\, e^{rt} \\;\\text{(continu)}',
  },
  {
    slug: 'valeur-actuelle',
    title: 'Valeur actuelle',
    viz: 'discount',
    text: `Un euro demain vaut moins qu’un euro aujourd’hui. Actualiser, c’est ramener chaque flux futur à sa valeur présente en le divisant par (1 + r)ᵗ. Toute la valorisation, des obligations aux entreprises, repose sur cette opération. Fibonacci l’applique déjà dans son <em>Liber Abaci</em> en 1202.`,
    formula: 'VA = \\sum_{t=1}^{T} \\frac{F_t}{(1 + r)^t}',
  },
  {
    slug: 'obligations-duration',
    title: 'Obligations et duration',
    viz: 'bond',
    text: `Quand les taux montent, le prix des obligations baisse. La duration de Macaulay (1938) mesure cette sensibilité : une obligation de duration modifiée 7 perd environ 7 % si les taux montent d’un point. La courbe prix-taux est convexe, ce qui protège un peu le détenteur.`,
    formula: '\\frac{\\Delta P}{P} \\approx -D_{\\text{mod}}\\, \\Delta y + \\tfrac{1}{2}\\, \\mathcal{C}\\, (\\Delta y)^2',
  },
  {
    slug: 'dcf',
    title: 'Valorisation par les flux',
    viz: 'gordon',
    text: `John Burr Williams pose en 1938 que la valeur d’une action est la valeur actuelle de ses dividendes futurs. Le modèle de Gordon et Shapiro (1956) en donne la forme la plus simple : un dividende qui croît à taux constant g. La valeur explose quand g s’approche du taux d’actualisation.`,
    formula: 'P_0 = \\frac{D_1}{r - g}',
  },
  {
    slug: 'parite-call-put',
    title: 'Parité call-put',
    viz: 'parity',
    text: `Détenir un call et vendre un put de même strike et même échéance équivaut à détenir un contrat à terme. Cette relation, formalisée par Stoll en 1969, tient sans aucun modèle : la violer offrirait un arbitrage sans risque.`,
    formula: 'C - P = S - K e^{-rT}',
  },
  {
    slug: 'diversification',
    title: 'Diversification',
    viz: 'diversification',
    text: `Le risque d’un portefeuille équipondéré de n titres converge vers le risque commun quand n grandit. Avec une corrélation moyenne de 0,3 entre actions, une trentaine de titres suffit à éliminer l’essentiel du risque spécifique. Le risque de marché, lui, reste.`,
    formula: '\\sigma_p^2 = \\frac{\\sigma^2}{n} + \\left(1 - \\frac{1}{n}\\right) \\rho\\, \\sigma^2',
  },
  {
    slug: 'efficience',
    title: 'Efficience des marchés',
    viz: 'random-walk',
    text: `Louis Bachelier modélise dès 1900, dans sa thèse <em>Théorie de la spéculation</em>, les cours comme une marche aléatoire. Fama formalise en 1970 l’hypothèse d’efficience : les prix reflètent l’information disponible. Shiller (1981) montre que les prix varient trop pour n’être que l’attente des dividendes.`,
    formula: '\\mathbb{E}\\left[ P_{t+1} \\mid \\mathcal{F}_t \\right] = P_t \\quad \\text{(martingale)}',
  },
  {
    slug: 'finance-comportementale',
    title: 'Finance comportementale',
    viz: 'prospect',
    text: `Kahneman et Tversky (1979) observent qu’une perte fait environ deux fois plus mal qu’un gain équivalent ne fait plaisir. Leur fonction de valeur est concave pour les gains, convexe pour les pertes. Elle explique l’effet de disposition : on vend trop tôt ses gagnants et on garde trop longtemps ses perdants.`,
    formula: 'v(x) = x^{\\alpha} \\;\\text{si } x \\ge 0, \\qquad v(x) = -\\lambda\\,(-x)^{\\beta} \\;\\text{sinon}',
  },
];

// Chronologie : dates, chiffres et sources vérifiables.
export const CRISES = [
  { year: 1637, date: 'février 1637', title: 'La tulipomanie', place: 'Provinces-Unies', figure: '≈ 3 mois', figureLabel: 'd’envolée, de novembre 1636 à février 1637', text: `Les contrats sur bulbes de tulipes s’envolent puis s’effondrent en quelques jours. L’historienne Anne Goldgar (2007) a montré que l’ampleur de la crise et ses ruines ont été largement exagérées par les récits moralisateurs.` },
  { year: 1720, date: 'été 1720', title: 'Mississippi et Mer du Sud', place: 'Paris, Londres', figure: '−85 %', figureLabel: 'chute de l’action de la Compagnie des mers du Sud', text: `À Paris, le système de John Law mêle banque centrale, papier-monnaie et Compagnie du Mississippi ; à Londres, la South Sea Company échange sa dette contre des actions. Newton y perd une fortune.` },
  { year: 1929, date: '24–29 octobre 1929', title: 'Le krach de 1929', place: 'New York', figure: '−89 %', figureLabel: 'baisse du Dow Jones entre 1929 et 1932', text: `Achats à crédit massifs, puis panique : le « jeudi noir » ouvre une chute de trois ans. La Grande Dépression conduit au Glass-Steagall Act et à la création de la SEC.` },
  { year: 1987, date: '19 octobre 1987', title: 'Lundi noir', place: 'Marchés mondiaux', figure: '−22,6 %', figureLabel: 'baisse du Dow Jones en une séance', text: `La plus forte baisse en une journée de l’histoire du Dow Jones. Les stratégies d’assurance de portefeuille, qui vendent mécaniquement quand le marché baisse, amplifient la chute. Après ce jour, le smile de volatilité ne disparaît plus.` },
  { year: 1998, date: 'août–septembre 1998', title: 'LTCM', place: 'Greenwich', figure: '4,6 Md$', figureLabel: 'pertes du fonds en moins de quatre mois', text: `Le défaut russe déclenche une fuite vers la qualité. Long-Term Capital Management, qui comptait Scholes et Merton parmi ses associés, est sauvé par un consortium de quatorze banques sous l’égide de la Fed de New York.` },
  { year: 2000, date: 'mars 2000', title: 'La bulle internet', place: 'Nasdaq', figure: '−78 %', figureLabel: 'baisse du Nasdaq de mars 2000 à octobre 2002', text: `Des valorisations sans bénéfices, des introductions en bourse qui doublent dans la journée. Le Nasdaq met quinze ans à retrouver son sommet de 2000.` },
  { year: 2007, date: 'août 2007', title: 'Le « quant quake »', place: 'Fonds systématiques', figure: '3 jours', figureLabel: 'du 7 au 9 août, pertes concentrées', text: `Des fonds quantitatifs long-short perdent massivement sur des positions similaires. Khandani et Lo (2007) l’attribuent au débouclage forcé d’un grand portefeuille, qui a contaminé tous les acteurs aux stratégies voisines.` },
  { year: 2008, date: '15 septembre 2008', title: 'Lehman Brothers', place: 'Monde', figure: '613 Md$', figureLabel: 'de dettes, la plus grande faillite américaine', text: `Les crédits subprimes titrisés contaminent tout le système. La faillite de Lehman gèle les marchés interbancaires. Les banques centrales inventent l’assouplissement quantitatif.` },
  { year: 2010, date: '6 mai 2010', title: 'Le flash crash', place: 'New York', figure: '~1 000 pts', figureLabel: 'chute intraday du Dow Jones, effacée en minutes', text: `En une demi-heure, le Dow Jones perd près de 1 000 points avant de rebondir. Un gros ordre de vente de contrats E-mini, exécuté sans contrainte de prix, assèche la liquidité des teneurs de marché électroniques.` },
  { year: 2012, date: '1er août 2012', title: 'Knight Capital', place: 'New York', figure: '440 M$', figureLabel: 'perdus en 45 minutes', text: `Un déploiement logiciel incomplet réactive un vieux code sur un serveur. L’algorithme envoie des millions d’ordres non voulus. Le premier teneur de marché actions américain est racheté dans la foulée.` },
  { year: 2015, date: '15 janvier 2015', title: 'Le franc suisse décroche', place: 'Zurich', figure: '−30 %', figureLabel: 'chute intraday de l’EUR/CHF', text: `La Banque nationale suisse abandonne sans préavis le plancher de 1,20 franc pour un euro. Plusieurs courtiers de change font faillite : les ordres stop ne trouvent aucune contrepartie.` },
  { year: 2018, date: '5 février 2018', title: 'Volmageddon', place: 'Chicago', figure: '+116 %', figureLabel: 'hausse du VIX en une séance', text: `Les produits « short volatilité » s’effondrent quand le VIX double. Le XIV, qui pariait sur une volatilité basse, perd plus de 90 % de sa valeur et est liquidé.` },
  { year: 2020, date: '20 avril 2020', title: 'Pétrole à prix négatif', place: 'NYMEX', figure: '−37,63 $', figureLabel: 'règlement du baril de WTI de mai', text: `Le confinement vide la demande, les cuves de Cushing se remplissent. Les détenteurs du contrat de mai doivent payer pour s’en débarrasser : une première historique.` },
  { year: 2021, date: 'janvier 2021', title: 'GameStop', place: 'Reddit, Wall Street', figure: '×18', figureLabel: 'de la clôture du 31 décembre 2020 à celle du 27 janvier 2021', text: `Des particuliers coordonnés sur un forum achètent une action très vendue à découvert. Les vendeurs sont pris en étau, Robinhood restreint les achats. La microstructure devient un sujet grand public.` },
  { year: 2022, date: 'septembre 2022', title: 'La crise des LDI', place: 'Londres', figure: '65 Md£', figureLabel: 'enveloppe d’achats d’urgence annoncée par la Banque d’Angleterre', text: `Le « mini-budget » fait bondir les taux britanniques. Les fonds de pension à stratégie LDI, très exposés via des dérivés, subissent des appels de marge en cascade et vendent leurs gilts. La Banque d’Angleterre intervient.` },
  { year: 2023, date: '10 mars 2023', title: 'Silicon Valley Bank', place: 'Californie', figure: '42 Md$', figureLabel: 'de retraits demandés en une journée', text: `Une banque gorgée d’obligations longues, dont la valeur a fondu avec la hausse des taux. La panique se propage sur les réseaux sociaux ; au moment des faits, la plus grande faillite bancaire américaine depuis 2008.` },
];

export const CRISIS_SOURCES = [
  { text: 'A. Goldgar (2007), Tulipmania: Money, Honor, and Knowledge in the Dutch Golden Age, University of Chicago Press', url: '' },
  { text: 'A. Khandani, A. Lo (2007), What Happened to the Quants in August 2007?, Journal of Investment Management', url: 'https://doi.org/10.2139/ssrn.1015987' },
  { text: 'CFTC & SEC (2010), Findings Regarding the Market Events of May 6, 2010', url: 'https://www.sec.gov/news/studies/2010/marketevents-report.pdf' },
  { text: 'SEC (2013), In the Matter of Knight Capital Americas LLC, ordonnance administrative', url: 'https://www.sec.gov/litigation/admin/2013/34-70694.pdf' },
];
