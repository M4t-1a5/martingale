// Martingale — revue de presse, mise à jour chaque matin.
// Une brève : un fait de marché daté, résumé en français en 40 à 90 mots, avec ses chiffres et au moins une source publique.
// Les plus récentes en premier. L’édition d’un jour affiche les trois brèves les plus récentes datées de ce jour ou avant.
// Format vérifié par test/press.test.js.

export const PRESS = [
  {
    id: 'press-2026-12-08-europe',
    date: '2026-12-08',
    section: 'Marchés',
    title: 'Les Bourses européennes reculent à la veille de la Fed',
    text: `Le CAC 40 a cédé 0,43 % mardi, à 8 310,46 points, sa troisième séance de baisse d’affilée, après avoir touché en séance 8 405,98 points, un plus haut de trois mois. Stellantis a perdu 5,9 %, Capgemini a gagné 2,6 %. Le Stoxx 600 a abandonné ses gains du matin pour finir en repli de 0,3 %, à 653,23 points, et le DAX de 0,2 %. Thyssenkrupp a nettement chuté après avoir annoncé un flux de trésorerie disponible négatif pour l’exercice en cours.`,
    sources: [
      { name: 'Boursorama', url: 'https://www.boursorama.com/bourse/actualites/le-cac-40-poursuit-sa-glissade-a-la-veille-de-la-fed-66d1ec0253d91695753354c50fc248ba' },
      { name: 'Zonebourse', url: 'https://www.zonebourse.com/actualite-bourse/le-cac-40-poursuit-sa-glissade-a-la-veille-de-la-fed-ce7850dadd88ff27' },
      { name: 'MarketScreener', url: 'https://www.marketscreener.com/news/european-shares-end-lower-as-caution-sets-in-ahead-of-fed-decision-thyssenkrupp-falls-ce7850dadd8ff120' },
    ],
  },
  {
    id: 'press-2026-12-08-adjudication',
    date: '2026-12-08',
    section: 'Taux',
    title: 'Le Trésor place 39 milliards de dollars à dix ans sous 5 %',
    text: `Le Trésor américain a adjugé mardi 39 milliards de dollars de titres à dix ans au rendement de 4,977 %, légèrement sous le niveau du marché gris (4,986 %). Le ratio de couverture atteint 2,64, contre 2,60 en moyenne ; les enchérisseurs indirects ont pris 73,4 % de l’émission. Malgré cette demande correcte, le dix ans est resté au-dessus de 5 % : CNBC le relevait à 5,026 % dans la matinée, en hausse de 2 points de base, avant la décision de la Fed mercredi.`,
    sources: [
      { name: 'CNBC', url: 'https://www.cnbc.com/2026/12/08/treasury-yields-fed-rate-decision-december.html' },
      { name: 'Helious', url: 'https://helious.io/news/auc-91282CRX1-2026-12-08/10-year-note-auction-in-line' },
      { name: 'Babypips', url: 'https://www.babypips.com/news/daily-financial-forex-market-recap-2026-12-08' },
    ],
  },
  {
    id: 'press-2026-12-08-chine',
    date: '2026-12-08',
    section: 'Macro',
    title: 'Chine : exportations en hausse de 30,2 % en novembre',
    text: `Les exportations chinoises ont progressé de 30,2 % sur un an en novembre, à 429,73 milliards de dollars, un peu sous le consensus (30,5 %) et après 35,2 % en octobre. Les importations ont bondi de 41,8 %, à 312,19 milliards. L’excédent commercial du mois atteint 117,5 milliards de dollars et le cumul sur onze mois un record de 1 160 milliards. Les ventes vers les États-Unis augmentent de 40,2 %, sur une base faible, et celles vers l’Union européenne de 24,6 %.`,
    sources: [
      { name: 'The Washington Post', url: 'https://www.washingtonpost.com/business/2026/12/07/china-trade-data-surplus-november/705b843c-f2b5-11f1-86fa-1c77a3d526b5_story.html' },
      { name: 'U.S. News', url: 'https://www.usnews.com/news/business/articles/2026-12-07/chinas-trade-surplus-edges-closer-to-last-years-record-as-november-exports-soar' },
      { name: 'Global Times', url: 'https://www.globaltimes.cn/page/202612/1375837.shtml' },
    ],
  },
  {
    id: 'press-2026-12-07-actions',
    date: '2026-12-07',
    section: 'Marchés',
    title: 'Wall Street recule avant la Fed, Paris stable',
    text: `Le S&P 500 a perdu 1,02 % lundi, à 7 222,54 points, le Nasdaq 1,49 %, à 23 826,04 points, et le Dow Jones 0,67 %, à 50 420,61 points. Nvidia, dont la publication trimestrielle est retardée, a été le principal frein du S&P 500, sur fond de doutes quant à la rentabilité de l’IA et après un rapport sur l’emploi décevant. À Paris, le CAC 40 a fini quasi inchangé (−0,01 %), à 8 346,75 points, après avoir monté de 0,37 % dans l’après-midi.`,
    sources: [
      { name: 'Stock Market Watch', url: 'https://stockmarketwatch.com/digest/2026-12-07' },
      { name: 'NBC Palm Springs', url: 'https://www.nbcpalmsprings.com/business-finance-and-tech/2026/12/07/wall-street-closes-lower-as-dow-sp-500-and-nasdaq-decline' },
      { name: 'Boursorama', url: 'https://www.boursorama.com/bourse/actualites/le-cac-40-finit-a-plat-la-fed-et-nvidia-donnent-le-la-eae1a4dbc7bcc04b48725e3f553556a1' },
    ],
  },
  {
    id: 'press-2026-12-07-taux',
    date: '2026-12-07',
    section: 'Taux',
    title: 'Le dix ans américain tient autour de 5 % avant la Fed',
    text: `Les rendements du Trésor ont peu bougé lundi, avant la dernière décision de l’année de la Fed. Selon CNBC, le dix ans cède 2 points de base, à 5,002 %, le deux ans reste vers 4,80 % et le trente ans vers 5,36 % ; d’autres relevés donnent 5,026 %. L’outil FedWatch du CME attribue plus de 94 % de probabilité à une hausse d’un quart de point mercredi. Le Trésor adjuge cette semaine 119 milliards de dollars de titres à 3, 10 et 30 ans.`,
    sources: [
      { name: 'CNBC', url: 'https://www.cnbc.com/2026/12/07/treasury-yields-bonds-fed.html' },
      { name: 'WOL', url: 'https://www.wol.com/2026/12/07/treasury-yields-little-changed-ahead-of-fed-decision-key-auctions/' },
      { name: 'Kiplinger', url: 'https://www.kiplinger.com/investing/live/december-fed-meeting-2026-updates-and-commentary' },
    ],
  },
  {
    id: 'press-2026-12-07-23-5',
    date: '2026-12-07',
    section: 'Structure de marché',
    title: 'Les actions américaines passent à la cotation 23 heures sur 24',
    text: `Depuis dimanche 21 heures (heure de New York), Nasdaq, NYSE Arca, Cboe EDGX, MEMX et 24X cotent les actions américaines 23 heures par jour, cinq jours par semaine, avec une pause commune de 20 heures à 21 heures pour passer à la date de négociation suivante. La séance de nuit n’accepte que des ordres à cours limité. Le marché principal du NYSE conserve ses horaires. La SEC avait conditionné son feu vert à la disponibilité des flux de données consolidés.`,
    sources: [
      { name: 'Nasdaq', url: 'https://www.nasdaq.com/press-release/us-stock-trading-now-runs-23-hours-day-five-days-week-2026-12-07' },
      { name: 'Sidley', url: 'https://www.sidley.com/en/insights/newsupdates/2026/12/235-trading-begins-december-6-a-reminder-for-nasdaq-and-new-york-stock-exchangelisted-companies' },
      { name: 'Yahoo Finance', url: 'https://finance.yahoo.com/markets/articles/wall-street-begins-trading-23-173847061.html' },
    ],
  },
  {
    id: 'press-2026-12-07-or',
    date: '2026-12-07',
    section: 'Matières premières',
    title: 'L’or monte pour la quatrième séance avant la Fed',
    text: `L’once d’or au comptant a progressé jusqu’à 0,6 %, vers 3 819 dollars, dans la nuit de dimanche à lundi, sa quatrième hausse d’affilée après un gain de près de 4 % la semaine précédente. Le recul surprise des offres d’emploi américaines a un peu modéré les anticipations de resserrement, même si les swaps intègrent toujours une hausse d’un quart de point mercredi. Le métal reste en route pour sa plus faible performance annuelle depuis 2013.`,
    sources: [
      { name: 'Investing.com', url: 'https://www.investing.com/news/commodities-news/gold-rises-for-fourth-day-as-traders-reassess-fed-rate-outlook-ahead-of-meeting-5069815' },
      { name: 'Yahoo Finance', url: 'https://finance.yahoo.com/markets/commodities/articles/gold-rises-fourth-day-traders-011503119.html' },
      { name: 'GazeWire', url: 'https://gazewire.com/economy/precious-metals/gold-gains-a-fourth-session-as-traders-trim-bets-on-further-tightening' },
    ],
  },
  {
    id: 'press-2026-12-06-bitcoin',
    date: '2026-12-06',
    section: 'Structure de marché',
    title: 'Le bitcoin au plus bas depuis février 2024',
    text: `Le bitcoin est passé sous 48 000 dollars en fin de semaine, en baisse d’environ 38 % depuis début novembre et de 62 % sous son record de 126 200 dollars d’octobre 2025 ; les plus bas relevés diffèrent selon les plateformes, certaines citant un passage vers 42 000 dollars. La vente est attribuée aux craintes liées à la cryptographie post-quantique et à la hausse attendue des taux de la Fed. L’indice de peur et d’avidité de CoinMarketCap a touché un plus bas historique.`,
    sources: [
      { name: 'Crypto Briefing', url: 'https://cryptobriefing.com/quantum-computing-fears-create-market-turbulence/' },
      { name: 'Coindoo', url: 'https://coindoo.com/bitcoin-3-year-low-quantum-panic/' },
      { name: 'BigGo Finance', url: 'https://finance.biggo.com/news/6514d43c-c889-4352-860e-8a5fb8af076e' },
    ],
  },
  {
    id: 'press-2026-12-04-nvidia',
    date: '2026-12-04',
    section: 'Marchés',
    title: 'Nvidia reporte la publication de ses comptes trimestriels',
    text: `Nvidia a déclaré vendredi à la SEC ne pas pouvoir déposer à temps son rapport 10-Q du trimestre clos le 25 octobre, en raison d’une enquête interne lancée par son conseil d’administration le 8 novembre. Le 3 décembre, le groupe a jugé que ses conclusions antérieures sur l’efficacité de son contrôle interne ne devaient plus être retenues. Le titre a clôturé à 138,81 dollars (−7,81 %). Le délai supplémentaire court jusqu’au 9 décembre.`,
    sources: [
      { name: 'SEC, formulaire NT 10-Q', url: 'https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000095/q3fy27nt10-q.htm' },
      { name: 'Fortune', url: 'https://fortune.com/2026/12/04/nvidia-investigation-jay-puri-cenly-chen-jensen-alice-super-micro-computer/' },
      { name: 'Yahoo Finance', url: 'https://finance.yahoo.com/markets/stocks/articles/nvidia-delays-quarterly-filing-amid-222736785.html' },
    ],
  },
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
