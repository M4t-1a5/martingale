// Martingale — revue de presse, mise à jour chaque matin.
// Une brève : un fait de marché daté, résumé en français en 40 à 90 mots, avec ses chiffres et au moins une source publique.
// Les plus récentes en premier. L’édition d’un jour affiche les trois brèves les plus récentes datées de ce jour ou avant.
// Format vérifié par test/press.test.js.

export const PRESS = [
  {
    id: 'press-2026-12-04-actions',
    date: '2026-12-04',
    section: 'Marchés',
    title: 'Les semi-conducteurs font chuter Wall Street',
    text: `Le S&P 500 a perdu 1,47 % vendredi, à 7 297,07 points, le Nasdaq 2,37 %, à 24 186,78 points, et le Dow Jones 0,77 %, à 50 760,79 points. Nvidia a reculé de 7,81 %, après un article du Wall Street Journal selon lequel les revenus annualisés d’OpenAI seraient inférieurs à ses prévisions internes. À Paris, le CAC 40 a cédé 0,22 %, à 8 347,40 points, mais gagne 2,35 % sur la semaine.`,
    sources: [
      { name: 'Swingfolio', url: 'https://swingfolio.com/daily/us/2026-12-04/afternoon' },
      { name: 'CEO Economy', url: 'https://ceoeconomy.com/article/nyse-market-close-2026-12-04' },
      { name: 'Option Finance', url: 'https://www.optionfinance.fr/info-financiere-en-continu/d/2026-12-04-le-cac-40-stoppe-sa-serie-lia-questionne-encore.html' },
    ],
  },
  {
    id: 'press-2026-12-04-emploi',
    date: '2026-12-04',
    section: 'Macro',
    title: 'États-Unis : l’emploi recule de 6 000 postes en novembre',
    text: `Selon le Bureau of Labor Statistics, les créations d’emplois non agricoles sont quasi nulles en novembre (−6 000), loin d’un consensus situé entre 80 000 et 90 000 selon les sources. Le gain d’octobre est révisé de 165 000 à 144 000. Le taux de chômage baisse pourtant de 4,1 % à 4,0 %, surtout parce que la population active se contracte : le taux de participation passe de 61,9 % à 61,8 %.`,
    sources: [
      { name: 'BLS, Employment Situation', url: 'https://www.bls.gov/news.release/empsit.nr0.htm' },
      { name: 'Morningstar', url: 'https://www.morningstar.com/economy/november-us-jobs-report-6000-fall-payrolls-sharply-below-forecasts' },
      { name: 'Advisor Perspectives', url: 'https://www.advisorperspectives.com/dshort/updates/2026/12/04/jobs-report-employment-november-2026' },
    ],
  },
  {
    id: 'press-2026-12-04-fed',
    date: '2026-12-04',
    section: 'Taux',
    title: 'Malgré l’emploi, une hausse de la Fed reste attendue le 9 décembre',
    text: `Les rendements du Trésor américain ont reculé après le rapport sur l’emploi, le 10 ans restant autour de 5 % ; l’ampleur exacte du repli diffère selon les relevés de clôture. D’après l’outil FedWatch du CME cité par la presse, la probabilité d’une hausse de 25 points de base le 9 décembre dépasse toujours 90 %, ce qui porterait la fourchette des fed funds à 4,00–4,25 %. Certains économistes jugent qu’une hausse en janvier devient moins probable.`,
    sources: [
      { name: 'BigGo Finance', url: 'https://finance.biggo.com/news/b8a5a6f8-00b4-4fa1-a297-40d773cc9b83' },
      { name: 'TheStreet', url: 'https://thestreet.com/fed/december-fed-rate-hike-2027-forecast-november-jobs' },
      { name: 'Investing Cube', url: 'https://www.investingcube.com/forex/us-nov-nfp-implications-for-treasury-yields-and-the-feds-decision/' },
    ],
  },
  {
    id: 'press-2026-12-03-actions',
    date: '2026-12-03',
    section: 'Marchés',
    title: 'Wall Street finit à l’équilibre, le Dow Jones rompt sa série',
    text: `Le S&P 500 a gagné 0,06 % jeudi, à 7 405,98 points, après avoir cédé jusqu’à 0,8 % en séance. Les valeurs de cybersécurité et les semi-conducteurs ont compensé le recul des grandes plateformes technologiques et des financières. Le Dow Jones a perdu 0,20 %, à 51 156,87 points, et met fin à sept séances de hausse consécutives.`,
    sources: [
      { name: 'N環球 (nglobenews)', url: 'https://nglobenews.com/en/article/us-stocks-close-dec3-mixed-dow-streak-ends-2026-12-03' },
      { name: 'Swingfolio', url: 'https://swingfolio.com/daily/us/2026-12-03/afternoon' },
    ],
  },
  {
    id: 'press-2026-12-02-fonds',
    date: '2026-12-02',
    section: 'Gestion quantitative',
    title: 'Novembre : les quants souffrent, les multi-stratégies tiennent',
    text: `Le gérant quantitatif Quantedge annonce −9,4 % en novembre, pénalisé par ses poches actions et matières premières, mais reste à +45 % depuis janvier. Les hedge funds mondiaux ont perdu environ 4 % sur le mois au 20 novembre, en réduisant risque et levier. À l’inverse, Point72 gagne 2,4 % en novembre et Coatue 5,1 %. Ces chiffres proviennent des lettres aux investisseurs, non auditées.`,
    sources: [
      { name: 'Hedgeweek', url: 'https://hedgeweek.com/news/point72-millennium-and-citadel-post-gains-amid-november-market-selloff' },
      { name: 'Alpha Maven', url: 'https://alpha-maven.com/story/hedge-fund/the-week-in-hedge-funds-a-rough-november-balyasny-shuts-the-door-and-market-makers-keep-winning-linkedin' },
    ],
  },
  {
    id: 'press-2026-12-01-inflation',
    date: '2026-12-01',
    section: 'Banques centrales',
    title: 'Zone euro : l’inflation recule à 3,7 % en novembre',
    text: `Selon l’estimation rapide d’Eurostat, l’inflation de la zone euro passe de 4,0 % en octobre à 3,7 % en novembre, sous le consensus de 3,9 %. L’inflation sous-jacente est de 2,4 %, l’énergie reste à +18,1 % sur un an. L’Italie est à 5,6 %, l’Espagne à 4,1 %, la France à 3,2 % et l’Allemagne à 2,7 %. La BCE se réunit le 17 décembre.`,
    sources: [
      { name: 'Eurostat', url: 'https://ec.europa.eu/eurostat/web/products-euro-indicators/w/2-01122026-ap' },
      { name: 'BCE, données d’inflation', url: 'https://data.ecb.europa.eu/key-figures/inflation-and-other-prices/inflation' },
    ],
  },
  {
    id: 'press-2026-11-29-actions',
    date: '2026-11-29',
    section: 'Marchés',
    title: 'Wall Street signe sa meilleure semaine depuis avril 2025',
    text: `Le S&P 500 a gagné 5,6 % sur la semaine du 23 au 27 novembre et le Nasdaq 6,7 %, après une semaine précédente difficile. Les petites capitalisations ont suivi. Sur le mois, le bilan reste négatif : environ −3,7 % pour le S&P 500 et −5,1 % pour le Nasdaq. Les chiffres exacts varient légèrement selon les récapitulatifs.`,
    sources: [
      { name: 'Navera Research', url: 'https://naveraresearch.substack.com/p/week-that-was-stock-breadth-credit-november-29-2026' },
      { name: 'Atrani Capital', url: 'https://atranicapital.substack.com/p/week-48-market-update-for-november-86e' },
    ],
  },
  {
    id: 'press-2026-11-30-fed',
    date: '2026-11-30',
    section: 'Banques centrales',
    title: 'La Fed attendue en hausse de 25 points de base le 9 décembre',
    text: `Le marché anticipe un relèvement d’un quart de point de la fourchette des fed funds, aujourd’hui à 3,75–4,00 %, lors de la réunion du 9 décembre, et au moins une hausse supplémentaire au premier trimestre 2027. Oxford Economics juge que le marché surestime la probabilité d’une hausse de 50 points.`,
    sources: [
      { name: 'Oxford Economics', url: 'https://www.oxfordeconomics.com/resource/us-pce-nowcast-broadening-pressures-lock-in-december-rate-hike/' },
      { name: 'Clearbrook', url: 'https://www.clearbrookglobal.com/weekly-market-commentary-november-30-2026/' },
    ],
  },
  {
    id: 'press-2026-11-30-bce',
    date: '2026-11-30',
    section: 'Banques centrales',
    title: 'BCE : un compte rendu d’octobre jugé restrictif',
    text: `Le taux de dépôt de la BCE est à 2,50 %. Le compte rendu de la réunion d’octobre a été lu comme restrictif, et certaines analyses évoquent une hausse à 2,75 % le 17 décembre, sans consensus établi. Le rendement du Bund à 10 ans a reculé de 3 points de base sur la semaine, à 3,27 %.`,
    sources: [
      { name: 'Investomine', url: 'https://investomine.substack.com/p/weekly-market-report27-november-2026' },
    ],
  },
  {
    id: 'press-2026-11-27-obligations',
    date: '2026-11-27',
    section: 'Taux',
    title: 'Les taux courts montent, la courbe américaine s’aplatit',
    text: `Les anticipations de hausse ont poussé les rendements à court terme vers le haut et aplati l’écart 2 ans-10 ans. Le marché obligataire américain a pourtant signé une deuxième semaine positive. Côté inflation, l’indice PCE est ressorti à 3,8 % sur un an et à 3,3 % hors énergie et alimentation, selon les récapitulatifs de la semaine.`,
    sources: [
      { name: 'Atrani Capital', url: 'https://atranicapital.substack.com/p/week-48-market-update-for-november-86e' },
      { name: 'T. Rowe Price, Weekly Markets Wrap', url: 'https://www.troweprice.com/content/dam/gdx/pdfs/Weekly%20Markets%20Wrap.pdf' },
    ],
  },
  {
    id: 'press-2026-11-12-quants',
    date: '2026-11-12',
    section: 'Gestion quantitative',
    title: 'Octobre contrasté pour les fonds quantitatifs',
    text: `En Chine, les fonds quantitatifs indexés sur le CSI 1000 ont perdu 16,7 % en octobre, effaçant leurs gains de l’année. Aux États-Unis, l’indice HFRI pondéré recule d’environ 1,4 % sur le mois. Le suivi de tendance résiste : l’indice SG Trend affiche environ +14,9 % depuis janvier malgré un octobre à −0,8 %.`,
    sources: [
      { name: 'Hedgeweek', url: 'https://hedgeweek.com/news/china-quant-hedge-funds-suffer-double-digit-losses-in-october-tech-rout' },
      { name: 'HFR', url: 'https://www.hfr.com/' },
    ],
  },
  {
    id: 'press-2026-11-09-tech',
    date: '2026-11-09',
    section: 'Gestion alternative',
    title: 'La chute de la tech efface les gains annuels de nombreux hedge funds',
    text: `Selon la revue de presse d’Opalesque du 9 novembre, la baisse des valeurs technologiques de la semaine a effacé les gains de l’année de nombreux fonds, qui ont allégé leurs positions sur les valeurs liées à l’intelligence artificielle.`,
    sources: [
      { name: 'Opalesque', url: 'https://www.opalesque.com/717040/Opalesque_Roundup_Hedge_funds_dump_AI_stocks_cut704.html' },
    ],
  },
];
