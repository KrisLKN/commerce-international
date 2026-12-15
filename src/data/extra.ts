// Contenu ajouté au cours : questions de validation de chaque carte,
// exemples, mini-jeux insérés entre les cartes.

export type Check = { q: string; o: string[]; e: string }; // o[0] = bonne réponse
export type GameDef = { title: string; intro: string; cats: string[]; items: [string, number, string][] };

// Une question de validation par carte, dans l'ordre des cartes de chaque niveau.
export const CHECKS: (Check | null)[][] = [
  [
    { q: "Quelle est la tendance actuelle des échanges selon le cours ?", o: ["Un retour au protectionnisme", "Une ouverture totale des frontières", "Le retour à l'étalon-or", "La disparition des entreprises"], e: "Depuis 2008 les échanges ralentissent, et la tendance actuelle est la fermeture des échanges." },
    { q: "Selon Smith, pourquoi la division du travail est-elle source de croissance ?", o: ["Chaque travailleur spécialisé produit plus et mieux", "Les salaires baissent", "On importe moins", "On supprime des usines"], e: "Manufacture d'épingles : la spécialisation multiplie la production." },
    { q: "Que recherchent les mercantilistes ?", o: ["Un excédent commercial : exporter plus qu'importer", "Le libre-échange total", "Un déficit commercial", "La spécialisation selon Ricardo"], e: "Ils veulent accumuler les richesses (métaux précieux) et se protéger." },
    { q: "Un pays est le meilleur pour produire du vin. Selon Smith, que doit-il faire ?", o: ["Se spécialiser dans le vin et acheter le reste", "Tout produire lui-même", "Arrêter de produire du vin", "Taxer le vin étranger"], e: "Avantage absolu : on se spécialise là où on est le meilleur." },
    { q: "Avec les valeurs de départ du simulateur (80/90 contre 120/100), où le Portugal se spécialise-t-il ?", o: ["Dans le vin", "Dans le drap", "Dans les deux", "Dans aucun"], e: "80/120 = 0,67 est plus faible que 90/100 = 0,9 : son avance est la plus grande sur le vin." },
    { q: "Selon HOS, un pays riche en capital (machines) se spécialise dans…", o: ["Les productions qui demandent beaucoup de capital", "Les productions qui demandent beaucoup de main-d'œuvre", "L'accumulation de métaux précieux", "Les services uniquement"], e: "On se spécialise dans ce qui utilise le facteur abondant, donc bon marché." },
    { q: "Quelle réponse est complète et correcte pour « Rappeler les théories classiques et leurs auteurs » ?", o: ["Avantage absolu (Smith), avantage comparatif (Ricardo), dotation en facteurs (HOS)", "Smith, Ricardo, HOS, Krugman et List", "Avantage absolu (Ricardo), avantage comparatif (Smith)", "Mercantilisme (Smith), commerce intra-branche (HOS)"], e: "Court, et sans Krugman : il n'est pas classique." },
  ],
  [
    { q: "Qu'est-ce que le commerce intra-branche ?", o: ["Des pays aux dotations proches qui échangent des biens de même nature", "Des pays très différents qui échangent des biens différents", "Le commerce entre filiales d'une même entreprise", "L'échange de matières premières"], e: "C'est l'essentiel du commerce actuel, expliqué par Krugman." },
    { q: "Une marque vend plus cher que ses concurrentes grâce à son image. Elle utilise sa…", o: ["Compétitivité hors-prix", "Compétitivité-prix", "Subvention", "Licence d'importation"], e: "Qualité, nature du produit, image de marque." },
    { q: "Quand la quantité produite augmente, le coût unitaire…", o: ["Baisse : ce sont les économies d'échelle", "Augmente", "Ne change pas", "Devient nul"], e: "Les coûts fixes sont répartis sur plus d'unités." },
  ],
  [
    { q: "Supprimer les droits de douane entre deux pays, c'est…", o: ["Du libre-échange", "Du protectionnisme", "Un quota", "Du dumping"], e: "Le libre-échange abolit les obstacles tarifaires et non tarifaires." },
    { q: "Quel avantage du libre-échange pousse les entreprises nationales à innover ?", o: ["La concurrence étrangère", "La variété des produits", "Les quotas", "La taille critique"], e: "Pour garder leurs clients, elles baissent leurs prix, différencient, innovent." },
    { q: "Quel poste du budget des ménages a fortement baissé grâce au libre-échange ?", o: ["L'habillement", "Le logement", "Les transports", "L'énergie"], e: "La garde-robe de la prof coûte environ 6 fois moins que celle de sa grand-mère." },
    { q: "Quelle chaîne est correcte ?", o: ["Délocalisation → chômage → perte du métier", "Chômage → délocalisation → hausse des salaires", "Perte du métier → libre-échange → quota", "Quota → délocalisation → croissance"], e: "C'est l'enchaînement attendu à la question « inconvénients »." },
  ],
  [
    { q: "Dans ce cours, « politique commerciale » veut dire…", o: ["Protéger les produits nationaux", "Faire une promotion commerciale", "Baisser les prix", "Ouvrir les frontières"], e: "Piège classique : ce n'est pas une promo." },
    { q: "Une barrière non tarifaire agit…", o: ["Sur les quantités, et augmente le prix indirectement", "Directement sur le prix, en pourcentage", "Uniquement sur la monnaie", "Seulement sur les exportations"], e: "Le tarifaire, lui, agit directement sur le prix." },
    { q: "Une licence d'importation, c'est…", o: ["Une autorisation administrative pour importer des marchandises soumises à restriction", "Une taxe sur les importations", "Une aide aux producteurs", "Un plafond de quantité"], e: "Sans licence, pas d'importation : mesure non tarifaire." },
    { q: "Simulateur : Toyota baisse son prix à 80 avec un droit de 30 %. Que se passe-t-il ?", o: ["L'importée (104) reste moins chère que la nationale (110) : les voitures entrent", "Les voitures sont bloquées", "L'État ne perçoit rien", "Un quota s'applique automatiquement"], e: "80 × 1,30 = 104. C'est pourquoi la prof juge le quota plus efficace." },
    { q: "Un pays baisse la valeur de sa monnaie. Ses exportations…", o: ["Deviennent moins chères pour les étrangers et augmentent", "Deviennent plus chères", "Sont interdites", "Ne changent pas"], e: "C'est le protectionnisme monétaire." },
  ],
  [
    { q: "Pourquoi les pays se protègent-ils malgré le coût du protectionnisme ?", o: ["Tous les agents économiques ne bénéficient pas directement de l'ouverture", "L'OMC l'impose", "Le libre-échange n'apporte aucun gain", "Pour baisser les prix"], e: "Phrase dictée en cours." },
    { q: "Un pays renonce à une production où il n'a pas d'avantage comparatif. Qui est touché ?", o: ["Les entreprises et les salariés de ce secteur", "Personne", "Seulement les consommateurs étrangers", "L'OMC"], e: "D'où la justification par l'emploi et la rémunération." },
    { q: "Pourquoi la protection des industries naissantes est-elle temporaire ?", o: ["Elle dure le temps d'atteindre la taille critique et de réduire les coûts", "L'OMC l'interdit au bout d'un an", "Les industries naissantes disparaissent toujours", "Elle n'est pas temporaire"], e: "Ensuite, l'industrie est compétitive seule." },
    { q: "Quel est le but de la protection d'une industrie vieillissante ?", o: ["Lisser les destructions d'emplois et permettre la reconversion", "Conquérir le marché mondial", "Créer une industrie nouvelle", "Faire baisser les prix"], e: "On ralentit le déclin, on ne sauve pas le secteur." },
    { q: "Quel exemple illustre la politique commerciale stratégique ?", o: ["Airbus face à Boeing", "Le textile des Hauts-de-France", "Toyota et le quota", "Le MACF"], e: "L'État subventionne son champion national dans un oligopole." },
    { q: "Le MACF de l'Union européenne taxe les importations selon…", o: ["Les émissions de CO2 liées à leur production", "Leur prix", "Leur quantité", "Le salaire des ouvriers"], e: "Protectionnisme vert contre les « fuites de carbone »." },
  ],
  [
    { q: "Avec un droit de douane, qui perd ?", o: ["Les consommateurs", "L'État", "Les producteurs nationaux", "Personne"], e: "Et leur perte n'est pas compensée par le gain des producteurs." },
    { q: "Le pays B taxe le vin du pays A en réponse à une taxe sur son acier. C'est…", o: ["Une mesure de rétorsion", "Un quota", "Une norme sanitaire", "Une subvention"], e: "« Si tu m'empêches, moi je t'empêche »." },
    { q: "Combien de membres compte l'OMC selon ton cours ?", o: ["164", "27", "193", "97"], e: "Siège à Genève, 97 % du commerce mondial." },
    { q: "Le pays A baisse ses droits de douane pour le pays B. Selon la clause de la nation la plus favorisée, il doit…", o: ["Accorder le même avantage à tous ses partenaires", "Taxer davantage les autres pays", "Demander l'accord de l'ORD", "Rien faire de plus"], e: "Pas de favoritisme entre partenaires." },
    { q: "Comment l'ORD règle-t-il un conflit commercial ?", o: ["Par la négociation ou par des mesures de rétorsion approuvées", "Par une amende versée à l'ONU", "En fermant les frontières", "En fixant le taux de change"], e: "Il a un pouvoir de coercition." },
  ],
  [
    { q: "Si EUR/USD passe de 1,11 à 1,30, l'euro…", o: ["S'apprécie : nos produits coûtent plus cher aux Américains", "Se déprécie", "Est dévalué par l'État", "Ne change pas de valeur"], e: "Vérifie avec le curseur : 100 € coûtent alors 130 $." },
    { q: "Le Danemark a un régime de change…", o: ["Fixe", "Flottant", "Intermédiaire", "Étalon-or"], e: "Comme les pays de la Zone franc, par rapport à l'euro." },
    { q: "Une monnaie qui se déprécie rend les produits importés…", o: ["Plus chers", "Moins chers", "Gratuits", "Interdits"], e: "D'où un risque d'inflation (ex. l'énergie)." },
    { q: "Que se passe-t-il en 1976 ?", o: ["Les accords de la Jamaïque officialisent le change flottant", "L'euro est créé", "Les accords de Bretton Woods", "La fin de l'étalon-or"], e: "Depuis, les grandes économies sont en change flottant." },
    { q: "Pourquoi les États-Unis ont-ils un degré d'ouverture peu élevé ?", o: ["Leur marché intérieur est très développé", "Ils n'exportent rien", "Ils sont dans la zone euro", "Un quota les en empêche"], e: "La Chine, à l'inverse, produit pour l'exportation." },
    { q: "Taux de couverture des services en 2000 (88 474 / 67 703) ?", o: ["Environ 130,7 %", "Environ 76,5 %", "Environ 100 %", "Environ 13 %"], e: "Clique sur « Services 2000 » dans le calculateur pour vérifier." },
    { q: "Comment calcule-t-on le solde ?", o: ["Crédit − Débit", "Débit − Crédit", "Crédit + Débit", "Crédit / Débit"], e: "505 120 − 482 457 = 22 663 dans le tableau 2000." },
  ],
  [
    { q: "« Caractériser » une mesure, c'est…", o: ["Donner sa catégorie du cours (tarifaire, non tarifaire, monétaire)", "Recopier le texte", "Donner son avis", "Calculer son montant"], e: "« Identifier », c'est la nommer ; il faut faire les deux." },
    null,
    null,
    { q: "Une guerre commerciale et une réorganisation des échanges, c'est un impact à…", o: ["Moyen terme", "Court terme", "Aucun horizon", "Très court terme"], e: "Court : rétorsion, OMC. Moyen : guerre commerciale, réorganisation. Long : ralentissement." },
    { q: "Dans la Q1 du test, faut-il citer Krugman ?", o: ["Non, ce n'est pas une théorie classique", "Oui, toujours", "Oui, en premier", "Seulement avec List"], e: "La prof voulait seulement les classiques, en version courte." },
  ],
];

// Exemples ajoutés sous certaines cartes : [niveau, carte, texte]. Ceux marqués « Pour comprendre » sont des illustrations, pas des faits du cours.
export const EXAMPLES: [number, number, string][] = [
  [0, 0, "<b>Pour comprendre</b> : un téléphone conçu dans un pays, assemblé dans un autre, vendu partout. La conception (service), le téléphone (bien) et l'argent investi dans l'usine (capitaux) traversent les frontières."],
  [0, 3, "<b>Pour comprendre</b> : la France met 50 h pour faire du vin et l'Écosse 100 h ; l'Écosse met 40 h pour faire du drap et la France 80 h. Chacune est la meilleure dans un bien : la France fait le vin, l'Écosse le drap, et elles échangent."],
  [0, 5, "<b>Pour comprendre</b> : un pays avec beaucoup de main-d'œuvre se spécialise dans ce qui demande beaucoup de travail ; un pays avec beaucoup de machines, dans ce qui demande beaucoup de capital."],
  [1, 1, "<b>Exemple du cours</b> : l'iPhone, « ce n'est pas qu'un téléphone ». On l'achète aussi pour sa marque, pas seulement pour son prix."],
  [2, 0, "<b>Exemple du cours</b> : l'harmonisation des normes, comme les tests sur les médicaments. Limite : des normes alimentaires trop laxistes chez un partenaire, c'est mauvais."],
  [3, 2, "<b>Pour comprendre</b> : un pays impose une norme de sécurité spéciale sur les jouets. Le fabricant étranger doit créer une version à part pour ce pays : ça lui coûte, donc son prix monte indirectement."],
  [3, 4, "<b>Pour comprendre</b> : avec 1 € = 1,11 $, un produit français à 100 € coûte 111 $ à un Américain. Si l'euro baisse à 1 €= 1,00 $, il ne coûte plus que 100 $ : il se vend mieux."],
  [4, 2, "<b>Exemple du cours</b> : dans le pharmaceutique, des entreprises fusionnent pour atteindre la taille critique, car la recherche coûte très cher."],
  [5, 1, "<b>Exemple du test</b> : les États-Unis taxent l'acier (25 %) et l'aluminium (10 %) ; l'UE prépare des taxes sur les Harley-Davidson, le bourbon, des produits agricoles et sidérurgiques."],
  [6, 6, "<b>Exemple du cours</b> : en 2000, transactions courantes de la France : crédit 505 120, débit 482 457, solde + 22 663."],
];

const GM = { cats: ["Tarifaire", "Non tarifaire", "Monétaire", "Rétorsion"], items: [
  ["« Le pays X impose une taxe de 20 % sur les téléviseurs importés. »", 0, "Taxe sur le prix des importations : tarifaire."],
  ["« Les importations de chaussures sont limitées à 2 millions de paires par an. »", 1, "Limite de quantité : quota, non tarifaire."],
  ["« Tout jouet importé devra respecter une nouvelle norme de sécurité. »", 1, "Norme technique : non tarifaire, prix augmenté indirectement."],
  ["« La banque centrale laisse sa monnaie perdre 15 % de sa valeur pour doper les exportations. »", 2, "Baisser sa monnaie : protectionnisme monétaire."],
  ["« En réponse, le pays Y taxe les fromages du pays X. »", 3, "Riposte à une mesure : rétorsion (ici tarifaire)."],
  ["« Les entreprises devront obtenir une autorisation administrative pour importer de l'acier. »", 1, "Licence d'importation : non tarifaire."],
  ["« L'État verse une aide à ses producteurs de lait pour qu'ils vendent moins cher. »", 1, "Subvention : non tarifaire."],
  ["« Un prélèvement douanier s'appliquera sur chaque tonne de blé importée. »", 0, "Prélèvement douanier : tarifaire."],
] as [string, number, string][] };

const GJ = { cats: ["Emploi", "Industrie naissante (List)", "Industrie vieillissante", "Stratégique (Krugman)", "Dumping social", "Protectionnisme vert"], items: [
  ["« Une jeune filière de batteries ne peut pas encore rivaliser avec les géants étrangers. »", 1, "Pas encore la taille ni l'expérience : protection temporaire (List)."],
  ["« Des aides accompagnent la fermeture progressive des dernières mines. »", 2, "Ralentir le déclin, lisser les pertes d'emplois."],
  ["« L'État soutient son constructeur aéronautique pour qu'il reste numéro un mondial. »", 3, "Secteur à coûts fixes élevés, champion national."],
  ["« Le pays taxe les produits fabriqués dans des pays sans salaire minimum. »", 4, "Compenser l'écart de protection sociale."],
  ["« Une taxe frappe le ciment importé selon le CO2 émis pour le produire. »", 5, "Fuites de carbone, MACF."],
  ["« Les usines de la région ferment face aux importations, les salariés perdent leur travail. »", 0, "Protéger l'emploi et la rémunération."],
  ["« Les semi-conducteurs : un marché où seuls quelques producteurs peuvent survivre. »", 3, "Oligopole, rendements croissants."],
] as [string, number, string][] };

export const GAMES: Record<string, GameDef> = {
  auteurs: { title: "Jeu : qui a dit quoi ?", intro: "Associe chaque idée à son auteur ou à son courant.", cats: ["Smith", "Ricardo", "HOS", "Mercantilistes"], items: [
    ["Se spécialiser là où on est le meilleur.", 0, "Avantage absolu."],
    ["Se spécialiser là où on est le moins mauvais.", 1, "Avantage comparatif."],
    ["Se spécialiser selon le facteur de production abondant.", 2, "Dotation en facteurs."],
    ["Exporter beaucoup, importer peu, accumuler les métaux précieux.", 3, "Il faut se protéger."],
    ["La manufacture d'épingles : diviser le travail pour produire plus.", 0, "Division du travail."],
    ["Un pays meilleur dans rien a quand même intérêt à échanger.", 1, "C'est l'apport de Ricardo par rapport à Smith."],
  ] },
  libre: { title: "Jeu : avantage ou inconvénient ?", intro: "Classe chaque effet du libre-échange.", cats: ["Avantage", "Inconvénient"], items: [
    ["Les entreprises ont plus de clients partout dans le monde.", 0, "Un marché plus grand."],
    ["Les usines partent là où la main-d'œuvre est moins chère.", 1, "Les délocalisations."],
    ["Les consommateurs ont plus de choix.", 0, "La variété des produits."],
    ["Le savoir-faire du textile a disparu de la région.", 1, "La perte du métier."],
    ["L'habillement coûte beaucoup moins cher.", 0, "Des prix plus bas."],
    ["Tous les agents économiques ne profitent pas de l'ouverture.", 1, "Tout le monde n'en profite pas."],
    ["Les producteurs nationaux innovent pour résister.", 0, "La concurrence les rend plus efficaces."],
  ] },
  barrieres: { title: "Jeu : tarifaire ou non tarifaire ?", intro: "Range chaque mesure dans la bonne famille.", cats: ["Tarifaire", "Non tarifaire"], items: [
    ["Droit de douane de 25 %", 0, "Agit directement sur le prix."],
    ["Quota de 10 000 voitures", 1, "Limite les quantités."],
    ["Norme sanitaire sur la viande", 1, "Prix augmenté indirectement."],
    ["Prélèvement douanier", 0, "Une taxe sur l'importation."],
    ["Licence d'importation", 1, "Une autorisation administrative."],
    ["Taxe proportionnelle au prix", 0, "Un pourcentage sur le prix."],
    ["Subvention aux producteurs nationaux", 1, "Une aide, pas une taxe."],
    ["Restriction volontaire aux exportations", 1, "Une entente sur les quantités."],
  ] },
  justif: { title: "Jeu : trouve la justification", intro: "Le texte décrit une situation : quelle justification du cours correspond ?", ...GJ },
  omc: { title: "Jeu : quel principe de l'OMC ?", intro: "Associe chaque situation au bon principe.", cats: ["Nation la plus favorisée", "Traitement national", "Prévisibilité et transparence"], items: [
    ["Un avantage accordé au Japon doit l'être aussi au Brésil.", 0, "On étend l'avantage à tous les partenaires."],
    ["Une fois entré, un produit importé est traité comme le produit local.", 1, "Pas de discrimination contre l'importé."],
    ["Chaque membre fixe à l'avance son droit de douane pour chaque produit.", 2, "Les droits sont consolidés."],
    ["Les restrictions d'importations sont interdites, sauf les droits de douane.", 2, "Prévisibilité et transparence."],
    ["Pas de favoritisme entre partenaires commerciaux.", 0, "Nation la plus favorisée."],
  ] },
  change: { title: "Jeu : dépréciation ou appréciation ?", intro: "Chaque effet vient-il d'une monnaie qui baisse ou qui monte ?", cats: ["Dépréciation", "Appréciation"], items: [
    ["Les exportations sont favorisées.", 0, "Nos produits coûtent moins cher aux étrangers."],
    ["Le prix des produits importés baisse.", 1, "Notre monnaie achète plus."],
    ["Le coût de la dette en devises augmente.", 0, "Il faut plus de notre monnaie pour rembourser."],
    ["Les touristes étrangers sont moins nombreux.", 1, "Venir chez nous leur coûte plus cher."],
    ["EUR/USD passe de 1,10 à 1,05.", 0, "L'euro vaut moins de dollars."],
    ["EUR/USD passe de 1,10 à 1,15.", 1, "L'euro vaut plus de dollars."],
  ] },
  mesure: { title: "Jeu : caractérise la mesure", intro: "Chaque phrase pourrait venir d'un texte de partiel.", ...GM },
};

// Cartes de jeu insérées : [niveau, position d'insertion (avant la carte n°), id du jeu, aide-mémoire]
export const INSERTS: [number, number, string, string][] = [
  [0, 6, "auteurs", "Smith = le meilleur · Ricardo = le moins mauvais · HOS = facteur abondant · Mercantilistes = se protéger."],
  [2, 2, "libre", "Avantages : marché, efficacité, variété, prix, richesse. Inconvénients : pas pour tous, délocalisations, chômage, perte du métier."],
  [3, 3, "barrieres", "Tarifaire = sur le prix. Non tarifaire = sur les quantités."],
  [4, 6, "justif", "Emploi · Naissante · Vieillissante · Stratégique · Social · Vert."],
  [5, 4, "omc", "Nation la plus favorisée · Traitement national · Prévisibilité et transparence."],
  [6, 3, "change", "Monnaie faible : exports ↑, importés plus chers, dette ↑. Monnaie forte : l'inverse."],
];

export const LEVEL_NAMES = ["Le port des théories", "L'atelier Krugman", "Le grand marché", "La frontière", "Le conseil des stratèges", "Le tribunal de Genève", "La salle des changes", "L'épreuve du texte"];
export const RANKS: [number, string][] = [[0, "Apprenti douanier"], [250, "Négociateur"], [600, "Stratège"], [1000, "Expert OMC"], [1500, "Maître du commerce"]];

// Schémas ajoutés aux cartes qui n'en avaient pas : [niveau, carte d'origine, svg].
const bx = (x: number, y: number, w: number, h: number, t: string, c = "fk", sub = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="${c}"/><text x="${x + w / 2}" y="${y + h / 2 + (sub ? -3 : 5)}" text-anchor="middle" class="t w">${t}</text>${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 15}" text-anchor="middle" class="sm w">${sub}</text>` : ""}`;
export const VISUALS: [number, number, string][] = [
  [2, 1, `<svg viewBox="0 0 440 260" role="img"><circle cx="220" cy="130" r="58" class="fa"/><text x="220" y="125" text-anchor="middle" class="t w">Libre-</text><text x="220" y="145" text-anchor="middle" class="t w">échange</text>
  ${[["Marché ↑", 20, 14], ["Efficacité ↑", 290, 14], ["Variété ↑", 6, 110], ["Prix ↓", 304, 110], ["Richesse ↑", 155, 204]].map(([t, x, y]) => `<line x1="220" y1="130" x2="${+x + 65}" y2="${+y + 22}" class="sk"/>${bx(+x, +y, 130, 44, String(t))}`).join("")}</svg>`],
  [3, 2, `<svg viewBox="0 0 440 250" role="img"><rect x="200" y="10" width="40" height="230" class="fl"/><text x="220" y="246" text-anchor="middle" class="sm mu">frontière</text>
  ${[["Quota", "plafond"], ["Normes", "contraintes"], ["Licence", "autorisation"], ["Subvention", "aide nationale"], ["Restriction", "volontaire"]].map(([t, s], i) => `${bx(i % 2 ? 250 : 10, 14 + i * 44, 180, 38, t, i % 2 ? "fa" : "fk", s)}`).join("")}
  <path d="M190 30 L210 30" class="sa"/><path d="M230 74 L250 74" class="sa"/></svg>`],
  [7, 4, `<svg viewBox="0 0 440 270" role="img"><rect x="70" y="8" width="300" height="254" rx="8" class="fc" stroke="#1d1411" stroke-width="2"/><text x="220" y="34" text-anchor="middle" class="t">Copie du partiel</text>
  ${["Q1 · Rappeler (cours)", "Q2 · Préciser (cours)", "Q3 · Inconvénients (cours)", "Q4 · Identifier + caractériser", "Q5 · Autres mesures", "Q6 · Impacts", "Q7 · Rôle de l'OMC"].map((t, i) => `<rect x="90" y="${48 + i * 30}" width="12" height="12" rx="2" class="${i < 3 ? "fk" : "fa"}"/><text x="112" y="${59 + i * 30}" class="sm">${t}</text>`).join("")}
  <text x="220" y="258" text-anchor="middle" class="sm mu">noir : cours · rouge : texte + cours</text></svg>`],
];
