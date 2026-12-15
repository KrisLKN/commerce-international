// Mini-jeux et rangs du jeu. Le contenu des cartes est dans course.json.

export type Check = { q: string; o: string[]; e: string }; // o[0] = bonne réponse
export type GameDef = { title: string; intro: string; cats: string[]; items: [string, number, string][] };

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

export const RANKS: [number, string][] = [[0, "Apprenti douanier"], [250, "Négociateur"], [600, "Stratège"], [1000, "Expert OMC"], [1500, "Maître du commerce"]];
