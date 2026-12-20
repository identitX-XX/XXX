// seconde-vie/content/phases.ts
// Le plan d'ensemble : huit phases, dans l'ordre. Chaque phase ne s'ouvre que
// lorsque la précédente a produit ses livrables — c'est l'exigence centrale :
// pas de scénarios avant un diagnostic étayé, pas de business model avant un
// choix de scénario.

import { Phase } from "../types";

export const PHASES: Phase[] = [
  {
    n: 1,
    titre: "Questionnement et diagnostic personnel",
    objectif:
      "Établir, par séquences interactives, vos compétences, vos moteurs, votre rapport au statut et vos environnements de performance — en relevant contradictions et angles morts.",
    prerequis: "Aucun : c'est le point de départ.",
    livrables: [
      "Cartographie hiérarchisée des compétences (naturelles / acquises / professionnalisables)",
      "Matrice des moteurs (aimer, savoir faire, reconnu, monétisable, personnel)",
      "Lecture du rapport au statut, à l'argent et à la sécurité",
      "Hiérarchie argumentée des environnements de performance",
      "Registre des contradictions et des réponses apportées",
    ],
    garde_fous: [
      "Aucun diagnostic définitif sur la base de suppositions",
      "Toute auto-évaluation élevée doit être étayée par une situation vécue",
    ],
  },
  {
    n: 2,
    titre: "Trois scénarios de vie",
    objectif:
      "Construire exactement trois scénarios, à trois degrés de rupture : transformation progressive, décroissance professionnelle et relationnelle, changement structurel de mode de vie.",
    prerequis: "Phase 1 terminée : séquences complètes et contradictions traitées.",
    livrables: ["Scénario 1 — Transformation progressive", "Scénario 2 — Décroissance professionnelle et relationnelle", "Scénario 3 — Changement structurel de mode de vie"],
    garde_fous: [
      "Ne pas présupposer que le scénario 3 est le meilleur",
      "Le changement de ville et le lieu culturel restent des options, pas des finalités",
    ],
  },
  {
    n: 3,
    titre: "Étude complète de chaque scénario",
    objectif:
      "Pour chaque scénario : positionnement, ressources documentaires, formations, étude territoriale, étude financière en trois hypothèses.",
    prerequis: "Les trois scénarios sont rédigés.",
    livrables: [
      "Positionnement personnel et professionnel",
      "Bibliographie et sitographie commentées (sources francophones, universitaires, institutionnelles)",
      "Catalogue de formations vérifiées (établissement, durée, coût, financement, calendrier)",
      "Étude territoriale comparative de villes moyennes (données datées et sourcées)",
      "Budgets prudent / intermédiaire / ambitieux",
    ],
    garde_fous: [
      "Ne pas inventer de formations, de tarifs ou de dispositifs : vérifier sur les sites officiels",
      "Dater toute donnée financière ou territoriale",
      "Ne pas confondre accompagnement, coaching et pratique psychologique réglementée (titre de psychologue protégé)",
    ],
  },
  {
    n: 4,
    titre: "Modèles économiques",
    objectif:
      "Pour chaque scénario, plusieurs modèles économiques chiffrés : clientèle, besoin, offre, prix, coûts, marge, volume nécessaire, temps de travail, risques de saturation.",
    prerequis: "Études des scénarios disponibles.",
    livrables: ["Fiches activité chiffrées", "Séparation lucratif / associatif / personnel"],
    garde_fous: ["Aucun modèle reposant uniquement sur des subventions hypothétiques"],
  },
  {
    n: 5,
    titre: "Comparaison des trois scénarios",
    objectif:
      "Matrice comparative sur quatorze critères (aspirations, compétences, liberté, stimulation, relations, nature, revenus, sécurité, investissement, risque, temps, charge mentale, faisabilité, réversibilité).",
    prerequis: "Modèles économiques établis.",
    livrables: ["Matrice d'aide à la décision", "Compromis et renoncements propres à chaque scénario", "Choix du scénario à approfondir — par vous"],
    garde_fous: ["Ne pas décider à votre place"],
  },
  {
    n: 6,
    titre: "Modèle économique approfondi du scénario retenu",
    objectif:
      "Étude de faisabilité : proposition de valeur, segmentation, offre, commercialisation, tarifs, prévisionnel, compte de résultat, trésorerie 24 mois, seuil de rentabilité, financement, risques, scénarios dégradé et de développement.",
    prerequis: "Un scénario choisi.",
    livrables: ["Business model détaillé", "Comparatif des statuts juridiques (micro-entreprise, EI, SASU, association, SCIC, SCOP, hybrides)", "Comparatif location / achat / tiers-lieu / mutualisation si un lieu est requis"],
    garde_fous: ["Aucun statut recommandé sans analyse fiscale, sociale et économique"],
  },
  {
    n: 7,
    titre: "Plan de mise en œuvre sur 36 mois",
    objectif:
      "Exploration (M1–3), expérimentation (M4–6), préparation (M7–12), transition (M13–24), stabilisation (M25–36), adaptés au scénario retenu.",
    prerequis: "Business model validé.",
    livrables: ["Pour chaque étape : objectif, actions, ressources, coûts, livrables, indicateurs, risques, alternatives"],
    garde_fous: ["Ne pas confondre décroissance personnelle et précarisation"],
  },
  {
    n: 8,
    titre: "Tableau de bord de la nouvelle vie",
    objectif:
      "Suivre onze dimensions (temps libre, relations, culture, stimulation, autonomie financière, rapport au travail, nature, créativité, utilité, qualité de vie, charge mentale) et détecter la reproduction de l'ancien modèle de réussite.",
    prerequis: "Plan de mise en œuvre engagé.",
    livrables: ["Tableau de bord personnel", "Indicateurs d'alerte « ancien modèle »"],
    garde_fous: ["La réussite ne se réduit pas à la rentabilité financière"],
  },
];

// Exigences méthodologiques transverses, affichées dans l'app.
export const EXIGENCES = [
  "Ne pas inventer de formations, de diplômes, de tarifs ou de dispositifs.",
  "Vérifier les informations sur les sites officiels, dater les données.",
  "Distinguer les faits, les hypothèses et les recommandations.",
  "Citer les sources ; privilégier l'universitaire et l'institutionnel.",
  "Identifier les contraintes réglementaires des métiers envisagés.",
  "Ne pas assimiler accompagnement, coaching et pratique psychologique réglementée.",
  "Ne pas supposer un projet entrepreneurial, un changement de ville ou un lieu culturel.",
  "Ne pas confondre décroissance personnelle et précarisation.",
];
