// seconde-vie/content/questionnaire.ts
// Phase 1 — questionnement et diagnostic personnel. Cinq séquences (A → E),
// posées une à une. Principe : chaque auto-évaluation appelle une preuve, et les
// questions sont formulées pour faire apparaître les tensions, pas pour
// conforter l'intuition de départ.

import { LigneMatrice, Question, Sequence } from "../types";

const comp = (id: string, label: string, aide?: string): Question => ({
  id,
  type: "competence",
  label,
  aide,
});

export const SEQUENCES: Sequence[] = [
  {
    id: "A",
    titre: "Compétences interpersonnelles",
    intention:
      "Distinguer ce qui relève d'un talent naturel, d'une compétence acquise par le métier, et de ce qui pourrait être professionnalisé, en s'appuyant sur des situations vécues plutôt que sur une image de soi.",
    questions: [
      comp("a_lien", "Créer du lien", "Une rencontre récente devenue une relation suivie : comment est-ce arrivé ?"),
      comp("a_diversite", "Aisance avec des profils sociaux et culturels différents", "Citez un milieu très éloigné du vôtre où vous vous êtes sentie à l'aise, et un où vous ne l'avez pas été."),
      comp("a_ecoute", "Écoute", "Quand avez-vous changé d'avis après avoir écouté quelqu'un ?"),
      comp("a_comportements", "Compréhension des comportements", "Une situation où vous avez anticipé une réaction que personne n'avait vue venir."),
      comp("a_animer", "Animation d'échanges"),
      comp("a_debattre", "Débat", "Un désaccord argumenté que vous avez tenu jusqu'au bout — et comment il s'est terminé."),
      comp("a_transmettre", "Transmission", "Qu'avez-vous appris à quelqu'un qui le pratique encore aujourd'hui ?"),
      comp("a_federer", "Fédérer"),
      comp("a_collectifs", "Créer des collectifs", "Un groupe qui existe parce que vous l'avez initié — au travail ou en dehors."),
      comp("a_idees", "Faire émerger des idées chez les autres"),
      comp("a_accompagner", "Accompagner des personnes dans leur réflexion", "Attention : accompagner n'est pas soigner. Décrivez ce que vous faites réellement dans ces moments."),
      {
        id: "a_reconnu",
        type: "texte",
        label: "Quelles qualités relationnelles vous a-t-on explicitement reconnues ? Par qui, et à quelle occasion ?",
        aide: "Des citations précises valent mieux qu'une impression générale. Distinguez les retours professionnels et personnels.",
        min: 80,
      },
      {
        id: "a_limite",
        type: "texte",
        label: "Dans quelles situations relationnelles êtes-vous en difficulté, ou vous épuisez-vous ?",
        aide: "Un diagnostic sans limites identifiées n'est pas un diagnostic.",
        min: 60,
      },
    ],
  },
  {
    id: "B",
    titre: "Compétences intellectuelles et créatives",
    intention:
      "Mesurer vos capacités intellectuelles hors du cadre professionnel qui les a structurées, et vérifier ce qui est pratiqué réellement — pas seulement apprécié.",
    questions: [
      comp("b_analyse", "Analyse"),
      comp("b_synthese", "Synthèse"),
      comp("b_ecriture", "Écriture", "Qu'avez-vous écrit ces trois dernières années, hors obligations professionnelles ?"),
      comp("b_argumentation", "Argumentation"),
      comp("b_observation", "Observation"),
      comp("b_prospective", "Prospective", "Une évolution que vous aviez anticipée avant qu'elle ne soit visible."),
      comp("b_transmission", "Transmission de savoirs (formation, exposé, vulgarisation)"),
      comp("b_creativite", "Créativité"),
      comp("b_critique", "Pensée critique", "Une idée à laquelle vous teniez et que vous avez abandonnée : pourquoi ?"),
      comp("b_mutations", "Compréhension des mutations sociales"),
      {
        id: "b_master",
        type: "texte",
        label: "Vous avez obtenu un master 2 en droit des affaires en 2016, en pleine carrière. Qu'est-ce qui vous y a poussée, et qu'en avez-vous fait ?",
        aide: "Cette décision dit quelque chose de votre rapport à la légitimité, à l'effort et à la reconnaissance.",
        min: 80,
      },
      {
        id: "b_pratique",
        type: "texte",
        label: "Parmi la littérature, la philosophie, la danse, l'art : qu'est-ce que vous PRATIQUEZ (fréquence, cadre) et qu'est-ce que vous consommez ou admirez ?",
        aide: "La différence entre goût et pratique est décisive pour la suite.",
        min: 80,
      },
      {
        id: "b_ouvrage",
        type: "texte",
        label: "Un livre, une œuvre ou une rencontre qui a modifié votre façon de voir ces cinq dernières années. Qu'a-t-il changé concrètement ?",
        min: 60,
      },
    ],
  },
  {
    id: "C",
    titre: "Moteurs personnels",
    intention:
      "Identifier ce qui vous donne réellement de l'énergie, en séparant cinq dimensions souvent confondues : aimer, savoir faire, être reconnue, pouvoir monétiser, vouloir garder pour soi.",
    matrice: true,
    questions: [
      {
        id: "c_plus",
        type: "texte",
        label: "Décrivez la dernière journée dont vous êtes sortie avec plus d'énergie qu'en y entrant. Que s'est-il passé, avec qui, où ?",
        min: 100,
      },
      {
        id: "c_moins",
        type: "texte",
        label: "Et la dernière journée qui vous a vidée. Qu'est-ce qui, précisément, a pesé : la tâche, les personnes, le cadre, l'enjeu ?",
        min: 100,
      },
      {
        id: "c_manque",
        type: "texte",
        label: "Qu'est-ce qui, dans votre poste actuel, vous manquerait réellement si vous le quittiez demain ?",
        aide: "Si la réponse est « rien », interrogez-la : c'est rarement exact.",
        min: 60,
      },
      {
        id: "c_gratuit",
        type: "texte",
        label: "Que faites-vous sans y être obligée, sans être payée, et sans que personne ne le voie ?",
        min: 60,
      },
    ],
  },
  {
    id: "D",
    titre: "Rapport au statut et à la réussite",
    intention:
      "Mettre au jour ce que le modèle de réussite actuel vous apporte encore, pour éviter de le reproduire ailleurs sous une autre forme. Répondez sur votre fonctionnement réel, pas sur celui que vous souhaiteriez avoir.",
    questions: [
      { id: "d_reco", type: "echelle", label: "J'ai besoin que mon travail soit reconnu par des personnes que j'estime." },
      { id: "d_titre", type: "echelle", label: "Mon titre ou ma fonction comptent quand je me présente." },
      { id: "d_identite", type: "echelle", label: "Si l'on me demande « que faites-vous ? », je réponds d'abord par mon métier." },
      { id: "d_pouvoir", type: "echelle", label: "J'apprécie de pouvoir décider et arbitrer." },
      { id: "d_autorite", type: "echelle", label: "Je supporte difficilement qu'on me dise comment faire." },
      { id: "d_competition", type: "echelle", label: "La comparaison avec les autres me stimule." },
      { id: "d_utilite", type: "echelle", label: "J'ai besoin de me sentir utile à une collectivité." },
      { id: "d_baisse", type: "echelle", label: "Une baisse de 30 % de mes revenus m'inquiéterait sérieusement." },
      { id: "d_visibilite", type: "echelle", label: "J'ai besoin d'une visibilité financière à deux ou trois ans pour être sereine." },
      { id: "d_lassitude", type: "echelle", label: "Je ressens une lassitude forte vis-à-vis de mon cadre professionnel actuel." },
      { id: "d_rupture", type: "echelle", label: "Je suis prête à une rupture nette dans les deux ans." },
      { id: "d_sans_statut", type: "echelle", label: "Je pourrais vivre sereinement sans titre, sans équipe et sans budget à piloter." },
      {
        id: "d_diner",
        type: "texte",
        label: "Dans trois ans, lors d'un dîner, vous n'êtes plus responsable de pôle. Comment vous présentez-vous ? Qu'éprouvez-vous en le disant ?",
        min: 80,
      },
      {
        id: "d_regard",
        type: "texte",
        label: "Quel regard sur votre changement redoutez-vous le plus, et de qui ?",
        min: 40,
      },
      {
        id: "d_argent",
        type: "texte",
        label: "Votre rapport à l'argent : d'où vient-il ? Quel revenu mensuel net vous paraît le « minimum digne », et lequel le « confortable » ?",
        aide: "Donnez des montants, même approximatifs : ils serviront aux budgets des scénarios.",
        min: 60,
      },
      {
        id: "d_logement",
        type: "choix",
        label: "Situation de logement actuelle",
        options: ["Propriétaire sans crédit", "Propriétaire avec crédit", "Locataire", "Logée autrement"],
      },
      {
        id: "d_charges",
        type: "choix",
        label: "Personnes financièrement à votre charge",
        options: ["Aucune", "Une", "Deux ou plus", "Variable / partagé"],
      },
      {
        id: "d_epargne",
        type: "choix",
        label: "Épargne mobilisable sans toucher à la résidence principale",
        options: ["Moins de 6 mois de dépenses", "6 à 12 mois", "12 à 24 mois", "Plus de 24 mois", "Je préfère ne pas répondre"],
      },
    ],
  },
  {
    id: "E",
    titre: "Environnements de performance",
    intention:
      "Hiérarchiser les conditions dans lesquelles vous êtes naturellement performante, puis confronter ce classement à des situations réelles.",
    classement: true,
    questions: [
      {
        id: "e_meilleur",
        type: "texte",
        label: "Décrivez la période (professionnelle ou non) où vous avez été la plus performante et la plus vivante. Quel était le cadre ?",
        min: 100,
      },
      {
        id: "e_ville",
        type: "texte",
        label: "Ce qui vous attache à votre lieu de vie actuel (personnes, habitudes, réseau), et ce qui vous en éloigne.",
        aide: "Le changement de ville n'est pas une obligation : cette question sert à en mesurer le coût réel.",
        min: 80,
      },
      {
        id: "e_solitude",
        type: "echelle",
        label: "J'ai besoin de longues plages de solitude pour me ressourcer.",
      },
      {
        id: "e_cadre",
        type: "echelle",
        label: "Sans cadre extérieur (horaires, échéances, interlocuteurs), je risque de me disperser.",
      },
    ],
  },
];

// E — les neuf critères à hiérarchiser (ordre initial = ordre de l'énoncé).
export const CRITERES_ENV: { id: string; label: string }[] = [
  { id: "emulation", label: "Émulation intellectuelle et convivialité" },
  { id: "art", label: "Rencontre avec l'art" },
  { id: "diversite", label: "Diversité sociale et culturelle" },
  { id: "urbain", label: "Environnement urbain à taille humaine" },
  { id: "interdisciplinaire", label: "Collectifs interdisciplinaires" },
  { id: "nature", label: "Nature et environnement calme" },
  { id: "liberte", label: "Liberté d'organisation" },
  { id: "autonomie", label: "Autonomie" },
  { id: "sans_hierarchie", label: "Absence de hiérarchie pesante" },
];

// C — activités proposées au départ (modifiables, supprimables) : vos centres
// d'intérêt déclarés ET vos compétences professionnelles, pour les confronter.
const SEED_ACTIVITES = [
  "Lire, analyser la littérature",
  "Comprendre les comportements humains",
  "Débattre d'idées",
  "Danser",
  "Déjeuners et rencontres",
  "Animer un projet collectif",
  "Être dans la nature",
  "Fréquenter l'art, la création",
  "Manager une équipe",
  "Programmer et piloter des travaux",
  "Résoudre une situation complexe",
  "Transformer une organisation",
];

export function matriceDepart(): LigneMatrice[] {
  return SEED_ACTIVITES.map((activite, i) => ({
    id: `m${i}`,
    activite,
    aime: false,
    saisFaire: false,
    reconnu: false,
    monetisable: false,
    personnel: false,
    energie: 0,
  }));
}

export const sequenceById = (id: string) => SEQUENCES.find((s) => s.id === id);
