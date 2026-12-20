// seconde-vie/types.ts
// Module « Seconde vie » — concevoir une décroissance personnelle choisie.
// Types partagés : le questionnaire (phase 1), les réponses, l'analyse.

export type SeqId = "A" | "B" | "C" | "D" | "E";

export type Origine = "naturelle" | "acquise";
export type Pro = "oui" | "non" | "incertain";

// Une compétence auto-évaluée : niveau, origine, potentiel de
// professionnalisation, et surtout une PREUVE (situation vécue) — sans preuve,
// l'auto-évaluation reste une hypothèse.
export interface CompetenceVal {
  niveau: number; // 0 = non renseigné, 1..5
  origine: Origine | null;
  pro: Pro | null;
  preuve: string;
}

export type Valeur = string | number | CompetenceVal;

interface QuestionBase {
  id: string;
  label: string;
  aide?: string; // relance méthodologique sous la question
  facultatif?: boolean;
}
export interface QTexte extends QuestionBase {
  type: "texte";
  min?: number; // nb de caractères en deçà duquel la réponse est jugée trop mince
}
export interface QEchelle extends QuestionBase {
  type: "echelle"; // accord 1..5
}
export interface QCompetence extends QuestionBase {
  type: "competence";
}
export interface QChoix extends QuestionBase {
  type: "choix";
  options: string[];
}
export type Question = QTexte | QEchelle | QCompetence | QChoix;

export interface Sequence {
  id: SeqId;
  titre: string;
  intention: string; // ce que la séquence cherche à établir
  questions: Question[];
  // Séquences à format spécial (gérées par le composant dédié).
  matrice?: boolean; // C : matrice des moteurs
  classement?: boolean; // E : hiérarchie des environnements
}

// C — une activité passée au crible des cinq distinctions demandées.
export interface LigneMatrice {
  id: string;
  activite: string;
  aime: boolean;
  saisFaire: boolean;
  reconnu: boolean;
  monetisable: boolean;
  personnel: boolean; // à garder exclusivement dans la vie personnelle
  energie: number; // -2 (vide) .. +2 (recharge), 0 = neutre
}

// Un signal produit par l'analyse locale : contradiction, angle mort, ou point
// insuffisamment documenté. Toujours formulé comme hypothèse + question.
export type TypeSignal = "contradiction" | "angle-mort" | "a-documenter";
export interface Signal {
  id: string;
  type: TypeSignal;
  sequences: SeqId[];
  constat: string;
  question: string; // relance à laquelle il faut répondre pour avancer
}

// Lecture produite par le service IA (ou repli local) pour une séquence.
export interface LectureIA {
  lecture: string;
  faits: string[];
  hypotheses: string[];
  relances: string[];
  _mock?: boolean;
  date: string;
}

export type PhaseStatut = "verrouillee" | "ouverte" | "terminee";

export interface Phase {
  n: number;
  titre: string;
  objectif: string;
  prerequis: string;
  livrables: string[];
  garde_fous: string[];
}
