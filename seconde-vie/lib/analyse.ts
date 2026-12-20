// seconde-vie/lib/analyse.ts
// Analyse locale, déterministe et testable, des réponses de la phase 1.
// Elle ne produit AUCUN diagnostic : elle repère des complétudes, des tensions
// entre réponses, des auto-évaluations non étayées, et formule pour chacune une
// question de relance. C'est l'exigence « identifier les contradictions et
// approfondir les points insuffisamment documentés ».

import {
  CompetenceVal,
  LigneMatrice,
  Question,
  SeqId,
  Sequence,
  Signal,
  Valeur,
} from "../types";
import { CRITERES_ENV, SEQUENCES } from "../content/questionnaire";

export interface Donnees {
  reponses: Record<string, Valeur>;
  matrice: LigneMatrice[];
  classement: string[]; // ids de CRITERES_ENV, du plus au moins important
  classementValide: boolean;
  relances: Record<string, string>; // id de signal -> réponse
}

export const SEUIL_RELANCE = 30; // caractères minimum pour une réponse de relance

const isComp = (v: Valeur | undefined): v is CompetenceVal =>
  typeof v === "object" && v !== null && "niveau" in v;

export function estRepondue(q: Question, v: Valeur | undefined): boolean {
  if (v === undefined || v === null) return false;
  switch (q.type) {
    case "texte":
    case "choix":
      return typeof v === "string" && v.trim().length > 0;
    case "echelle":
      return typeof v === "number" && v >= 1 && v <= 5;
    case "competence":
      return isComp(v) && v.niveau >= 1 && v.origine !== null && v.pro !== null;
  }
}

// Une ligne de la matrice est « évaluée » dès qu'une dimension est cochée ou
// qu'une énergie non neutre est indiquée.
export const ligneEvaluee = (l: LigneMatrice) =>
  l.activite.trim().length > 0 &&
  (l.aime || l.saisFaire || l.reconnu || l.monetisable || l.personnel || l.energie !== 0);

export const MIN_LIGNES_MATRICE = 6;

export interface Completude {
  faites: number;
  total: number;
  manquantes: string[]; // libellés
}

export function completude(seq: Sequence, d: Donnees): Completude {
  const oblig = seq.questions.filter((q) => !q.facultatif);
  const manquantes = oblig.filter((q) => !estRepondue(q, d.reponses[q.id])).map((q) => q.label);
  let total = oblig.length;
  if (seq.matrice) {
    total += 1;
    if (d.matrice.filter(ligneEvaluee).length < MIN_LIGNES_MATRICE)
      manquantes.push(`Matrice des moteurs : au moins ${MIN_LIGNES_MATRICE} activités évaluées`);
  }
  if (seq.classement) {
    total += 1;
    if (!d.classementValide) manquantes.push("Classement des environnements à valider");
  }
  return { faites: total - manquantes.length, total, manquantes };
}

export const sequenceComplete = (seq: Sequence, d: Donnees) =>
  completude(seq, d).manquantes.length === 0;

const num = (d: Donnees, id: string): number => {
  const v = d.reponses[id];
  return typeof v === "number" ? v : 0;
};
const txt = (d: Donnees, id: string): string => {
  const v = d.reponses[id];
  return typeof v === "string" ? v.trim() : "";
};
const rang = (d: Donnees, id: string): number => {
  const i = d.classement.indexOf(id);
  return i === -1 ? 99 : i + 1;
};

// ——— Les règles. Chacune est une hypothèse à vérifier, jamais un verdict. ———

export function signaux(d: Donnees): Signal[] {
  const out: Signal[] = [];

  // D — Lassitude des responsabilités vs goût de décider.
  if (num(d, "d_lassitude") >= 4 && num(d, "d_pouvoir") >= 4)
    out.push({
      id: "s_pouvoir",
      type: "contradiction",
      sequences: ["D"],
      constat:
        "Vous exprimez une forte lassitude envers votre cadre, et en même temps un goût marqué pour décider et arbitrer.",
      question:
        "Est-ce le pouvoir de décision que vous voulez quitter, ou les conditions dans lesquelles vous l'exercez (hiérarchie, reporting, urgence) ? Donnez un exemple de décision que vous aimeriez encore prendre.",
    });

  // D — Envie de rupture vs besoin de sécurité.
  if (num(d, "d_rupture") >= 4 && (num(d, "d_baisse") >= 4 || num(d, "d_visibilite") >= 4))
    out.push({
      id: "s_securite",
      type: "contradiction",
      sequences: ["D"],
      constat:
        "Vous vous dites prête à une rupture nette, tout en déclarant un fort besoin de sécurité ou de visibilité financière.",
      question:
        "Quelle condition financière précise (montant d'épargne, revenu plancher, durée) rendrait la rupture supportable ? En deçà, que choisiriez-vous ?",
    });

  // D — Capacité à renoncer au statut possiblement surestimée.
  if (num(d, "d_sans_statut") >= 4 && (num(d, "d_titre") >= 4 || num(d, "d_identite") >= 4))
    out.push({
      id: "s_statut",
      type: "contradiction",
      sequences: ["D"],
      constat:
        "Vous pensez pouvoir vivre sereinement sans titre ni équipe, mais votre fonction structure encore fortement votre manière de vous présenter.",
      question:
        "Racontez la dernière fois où vous vous êtes présentée sans mentionner votre poste. Qu'avez-vous dit, et comment cela a-t-il été reçu ?",
    });

  // D — Compétition dans un projet de décroissance.
  if (num(d, "d_competition") >= 4)
    out.push({
      id: "s_competition",
      type: "angle-mort",
      sequences: ["D"],
      constat:
        "La comparaison avec les autres vous stimule. Dans un projet de décroissance, ce moteur risque de se déplacer (audience, reconnaissance intellectuelle, réussite du lieu) plutôt que de disparaître.",
      question:
        "Sur quel terrain non professionnel vous surprenez-vous déjà à vous comparer ? Que voulez-vous faire de ce moteur : le garder, le canaliser, le désactiver ?",
    });

  // D — Utilité ET reconnaissance : qui valide ?
  if (num(d, "d_utilite") >= 4 && num(d, "d_reco") >= 4)
    out.push({
      id: "s_validation",
      type: "angle-mort",
      sequences: ["D"],
      constat:
        "Besoin d'utilité et besoin de reconnaissance sont tous deux élevés. Hors organisation, il n'y a plus d'instance qui valide automatiquement l'un et l'autre.",
      question:
        "Qui, concrètement, serait en mesure de vous dire « ce que vous faites est utile » dans votre future vie ? Et si personne ne le disait, continueriez-vous ?",
    });

  // D × E — Autonomie revendiquée mais besoin de cadre.
  if (num(d, "e_cadre") >= 4 && d.classementValide && (rang(d, "autonomie") <= 3 || rang(d, "liberte") <= 3))
    out.push({
      id: "s_cadre",
      type: "contradiction",
      sequences: ["D", "E"],
      constat:
        "Vous placez l'autonomie ou la liberté d'organisation en tête, mais reconnaissez risquer de vous disperser sans cadre extérieur.",
      question:
        "Quel cadre choisi (rythme, engagements, collectif, rendez-vous fixes) pourriez-vous vous donner pour remplacer la contrainte hiérarchique ?",
    });

  // D × E — Rejet de l'autorité mais absence de hiérarchie classée bas.
  if (num(d, "d_autorite") >= 4 && d.classementValide && rang(d, "sans_hierarchie") >= 7)
    out.push({
      id: "s_autorite",
      type: "contradiction",
      sequences: ["D", "E"],
      constat:
        "Vous supportez mal qu'on vous dise comment faire, mais l'absence de hiérarchie pesante arrive en bas de votre classement.",
      question:
        "Votre difficulté porte-t-elle sur la hiérarchie elle-même, ou sur certaines personnes et certaines formes de contrôle ? Distinguez les deux avec un exemple.",
    });

  // E — Nature vs émulation urbaine : arbitrage territorial.
  if (d.classementValide && rang(d, "nature") <= 3 && (rang(d, "emulation") <= 3 || rang(d, "urbain") <= 3))
    out.push({
      id: "s_territoire",
      type: "angle-mort",
      sequences: ["E"],
      constat:
        "Nature et émulation intellectuelle ou urbaine sont toutes deux dans votre trio de tête. Peu de territoires offrent les deux au même endroit ; cela impose un arbitrage ou une organisation (mobilité, double ancrage).",
      question:
        "Si vous deviez sacrifier l'une des deux à 70 %, laquelle ? Combien de temps de trajet seriez-vous prête à accepter chaque semaine pour retrouver l'autre ?",
    });

  // E — Solitude vs vie sociale intense.
  if (num(d, "e_solitude") >= 4 && d.classementValide && rang(d, "emulation") <= 2)
    out.push({
      id: "s_solitude",
      type: "angle-mort",
      sequences: ["E"],
      constat:
        "Vous recherchez l'émulation et la convivialité, mais avez aussi besoin de longues plages de solitude. Un lieu de rencontres ou de résidences peut devenir envahissant.",
      question:
        "Combien de soirées et de déjeuners « sociaux » par semaine vous nourrissent avant de vous épuiser ?",
    });

  // C — Matrice : ambiguïté monétisation / personnel.
  const ambigus = d.matrice.filter((l) => l.monetisable && l.personnel);
  if (ambigus.length)
    out.push({
      id: "s_monetiser",
      type: "contradiction",
      sequences: ["C"],
      constat: `Vous jugez certaines activités à la fois monétisables et à garder dans votre vie personnelle : ${ambigus
        .map((l) => `« ${l.activite} »`)
        .join(", ")}.`,
      question:
        "Pour chacune, que perdrait-elle si elle devenait une source de revenus (liberté, plaisir, gratuité du lien) ? Tranchez, ou définissez une limite.",
    });

  // C — Compétences rentables mais énergivores (dilemme du scénario 1).
  const couteuses = d.matrice.filter((l) => l.saisFaire && l.monetisable && l.energie < 0);
  if (couteuses.length)
    out.push({
      id: "s_rentable_couteux",
      type: "angle-mort",
      sequences: ["C"],
      constat: `Vos compétences les plus monétisables vous coûtent de l'énergie : ${couteuses
        .map((l) => `« ${l.activite} »`)
        .join(", ")}. Une transition qui les mobiliserait reproduirait la fatigue actuelle.`,
      question:
        "Est-ce l'activité elle-même qui vous vide, ou le contexte dans lequel vous l'exercez (volume, enjeux, hiérarchie) ? Dans quel format, à quelle dose, pourriez-vous l'exercer sans vous épuiser ?",
    });

  // C — Rien de ce qui recharge n'est monétisable.
  const rechargent = d.matrice.filter((l) => l.energie > 0 && l.activite.trim());
  if (rechargent.length >= 2 && rechargent.every((l) => !l.monetisable))
    out.push({
      id: "s_viabilite",
      type: "angle-mort",
      sequences: ["C"],
      constat:
        "Aucune des activités qui vous rechargent n'est jugée monétisable. Cela n'invalide rien, mais pose la question de la source de revenus dans les scénarios de rupture.",
      question:
        "Préférez-vous protéger ces activités du marché et financer votre vie autrement, ou êtes-vous prête à tester leur monétisation partielle ?",
    });

  // C — Ce qu'on aime, on ne pense pas savoir le faire.
  const aimees = d.matrice.filter((l) => l.aime);
  if (aimees.length >= 3 && aimees.every((l) => !l.saisFaire))
    out.push({
      id: "s_legitimite",
      type: "angle-mort",
      sequences: ["C", "B"],
      constat:
        "Vous ne vous reconnaissez de savoir-faire dans aucune des activités que vous aimez. Sous-estimation, ou écart réel de compétence ?",
      question:
        "Qui pourrait objectiver votre niveau dans l'une de ces activités ? Quelle petite expérience permettrait de le vérifier dans les trois prochains mois ?",
    });

  // C — « Rien ne me manquerait ».
  const manque = txt(d, "c_manque").toLowerCase();
  if (manque && manque.length < 25 && /\b(rien|aucun|aucune|nada)\b/.test(manque))
    out.push({
      id: "s_manque",
      type: "a-documenter",
      sequences: ["C"],
      constat:
        "Vous indiquez que rien ne vous manquerait de votre poste actuel. C'est rarement exact : la lassitude peut masquer ce qui structure encore votre semaine (collègues, rythme, sentiment de maîtrise, revenu).",
      question:
        "Reprenez une semaine type : quels moments, quelles personnes, quelles sensations de compétence ne retrouveriez-vous pas ailleurs ?",
    });

  // A / B — Auto-évaluations élevées non étayées.
  const nonEtayees = SEQUENCES.filter((s) => s.id === "A" || s.id === "B")
    .flatMap((s) => s.questions)
    .filter((q) => {
      const v = d.reponses[q.id];
      return q.type === "competence" && isComp(v) && v.niveau >= 4 && v.preuve.trim().length < 20;
    });
  if (nonEtayees.length >= 3)
    out.push({
      id: "s_preuves",
      type: "a-documenter",
      sequences: ["A", "B"],
      constat: `${nonEtayees.length} compétences notées 4 ou 5 ne sont étayées par aucune situation : ${nonEtayees
        .slice(0, 5)
        .map((q) => q.label.toLowerCase())
        .join(", ")}${nonEtayees.length > 5 ? "…" : ""}.`,
      question:
        "Choisissez les deux qui comptent le plus pour votre avenir et décrivez pour chacune une situation précise (contexte, ce que vous avez fait, résultat).",
    });

  // Textes trop minces (toutes séquences).
  const minces = SEQUENCES.flatMap((s) => s.questions.map((q) => ({ q, s: s.id }))).filter(
    ({ q }) => q.type === "texte" && q.min && txt(d, q.id).length > 0 && txt(d, q.id).length < q.min
  );
  if (minces.length >= 2)
    out.push({
      id: "s_minces",
      type: "a-documenter",
      sequences: Array.from(new Set(minces.map((m) => m.s))) as SeqId[],
      constat: `${minces.length} réponses ouvertes sont trop brèves pour être analysées sans supposition.`,
      question:
        "Revenez sur ces réponses et développez au moins l'une d'elles avec un exemple concret. Indiquez ici laquelle et ce que vous avez ajouté.",
    });

  return out;
}

export const signalTraite = (s: Signal, d: Donnees) =>
  (d.relances[s.id] ?? "").trim().length >= SEUIL_RELANCE;

// La phase 1 est terminée quand toutes les séquences sont complètes ET que
// chaque signal a reçu une réponse argumentée. Pas de scénarios avant.
export function phase1Terminee(d: Donnees): boolean {
  return SEQUENCES.every((s) => sequenceComplete(s, d)) && signaux(d).every((s) => signalTraite(s, d));
}

// ——— Synthèses (cartographie, moteurs, environnements) ———

export interface LigneCarto {
  id: string;
  label: string;
  sequence: SeqId;
  niveau: number;
  origine: CompetenceVal["origine"];
  pro: CompetenceVal["pro"];
  etayee: boolean;
}

export function cartographie(d: Donnees): LigneCarto[] {
  return SEQUENCES.filter((s) => s.id === "A" || s.id === "B")
    .flatMap((s) => s.questions.map((q) => ({ q, s: s.id })))
    .filter(({ q }) => q.type === "competence")
    .map(({ q, s }) => {
      const v = d.reponses[q.id];
      const c = isComp(v) ? v : { niveau: 0, origine: null, pro: null, preuve: "" };
      return {
        id: q.id,
        label: q.label,
        sequence: s,
        niveau: c.niveau,
        origine: c.origine,
        pro: c.pro,
        etayee: c.preuve.trim().length >= 20,
      };
    })
    .filter((l) => l.niveau > 0)
    .sort((a, b) => b.niveau - a.niveau || Number(b.etayee) - Number(a.etayee));
}

export interface SyntheseMoteurs {
  coeur: LigneMatrice[]; // aimé et rechargeant
  alignees: LigneMatrice[]; // aimé + savoir-faire + monétisable, hors jardin personnel
  couteuses: LigneMatrice[]; // savoir-faire monétisable mais énergivore
  jardin: LigneMatrice[]; // à garder pour soi
  reconnues: LigneMatrice[]; // reconnues par les autres
}

export function moteurs(d: Donnees): SyntheseMoteurs {
  const m = d.matrice.filter((l) => l.activite.trim());
  return {
    coeur: m.filter((l) => l.aime && l.energie > 0),
    alignees: m.filter((l) => l.aime && l.saisFaire && l.monetisable && !l.personnel),
    couteuses: m.filter((l) => l.saisFaire && l.monetisable && l.energie < 0),
    jardin: m.filter((l) => l.personnel),
    reconnues: m.filter((l) => l.reconnu),
  };
}

export function environnements(d: Donnees) {
  return d.classement
    .map((id) => CRITERES_ENV.find((c) => c.id === id))
    .filter((c): c is { id: string; label: string } => Boolean(c));
}

// ——— Export : le dossier de la phase 1, en Markdown ———

const ORIG: Record<string, string> = { naturelle: "naturelle", acquise: "acquise" };
const PRO: Record<string, string> = { oui: "professionnalisable", non: "à garder hors métier", incertain: "professionnalisation incertaine" };

function blocSequence(s: Sequence, d: Donnees): string[] {
  const L: string[] = [];
  for (const q of s.questions) {
    const v = d.reponses[q.id];
    if (q.type === "competence") {
      const c = isComp(v) ? v : null;
      L.push(
        `- **${q.label}** : ${c && c.niveau ? `${c.niveau}/5` : "—"}${c?.origine ? `, ${ORIG[c.origine]}` : ""}${c?.pro ? `, ${PRO[c.pro]}` : ""}${c?.preuve.trim() ? `\n  - Preuve : ${c.preuve.trim()}` : ""}`
      );
    } else if (q.type === "echelle") {
      L.push(`- **${q.label}** : ${typeof v === "number" ? `${v}/5` : "—"}`);
    } else {
      L.push(`- **${q.label}**\n  ${typeof v === "string" && v.trim() ? v.trim() : "—"}`);
    }
  }
  if (s.matrice) {
    L.push("\n| Activité | Aime | Sait faire | Reconnu | Monétisable | Personnel | Énergie |");
    L.push("|---|---|---|---|---|---|---|");
    for (const l of d.matrice.filter((x) => x.activite.trim()))
      L.push(`| ${l.activite} | ${l.aime ? "✓" : ""} | ${l.saisFaire ? "✓" : ""} | ${l.reconnu ? "✓" : ""} | ${l.monetisable ? "✓" : ""} | ${l.personnel ? "✓" : ""} | ${l.energie > 0 ? "+" : ""}${l.energie} |`);
  }
  if (s.classement) {
    L.push("\n**Hiérarchie des environnements :**");
    environnements(d).forEach((c, i) => L.push(`${i + 1}. ${c.label}`));
  }
  return L;
}

// Le contenu d'une seule séquence (envoyé au service d'analyse à la demande).
export const sequenceMarkdown = (s: Sequence, d: Donnees) =>
  [`## ${s.id}. ${s.titre}`, ...blocSequence(s, d)].join("\n");

// Faits saillants, sans interprétation : ce que la personne a dit le plus fort.
export function faitsSaillants(s: Sequence, d: Donnees): string[] {
  const out: string[] = [];
  for (const q of s.questions) {
    const v = d.reponses[q.id];
    if (q.type === "competence" && isComp(v) && v.niveau >= 4)
      out.push(`${q.label} : ${v.niveau}/5${v.preuve.trim().length >= 20 ? " (étayé)" : " (non étayé)"}`);
    if (q.type === "echelle" && typeof v === "number" && (v >= 5 || v <= 1))
      out.push(`« ${q.label} » : ${v}/5`);
  }
  if (s.matrice) {
    const m = moteurs(d);
    if (m.coeur.length) out.push(`Activités aimées et rechargeantes : ${m.coeur.map((l) => l.activite).join(", ")}`);
    if (m.jardin.length) out.push(`À garder pour soi : ${m.jardin.map((l) => l.activite).join(", ")}`);
  }
  if (s.classement && d.classementValide)
    out.push(`Trio de tête : ${environnements(d).slice(0, 3).map((c) => c.label).join(", ")}`);
  return out;
}

export function exportMarkdown(d: Donnees, lectures: Partial<Record<SeqId, { lecture: string; relances: string[] }>> = {}): string {
  const L: string[] = [];
  L.push("# Seconde vie — Dossier de la phase 1 (questionnement)");
  L.push(`_Exporté le ${new Date().toLocaleDateString("fr-FR")}. Réponses brutes, signaux d'analyse et relances. Aucun diagnostic définitif._`);
  for (const s of SEQUENCES) {
    L.push(`\n## ${s.id}. ${s.titre}`);
    L.push(...blocSequence(s, d));
    const lec = lectures[s.id];
    if (lec?.lecture) L.push(`\n> **Lecture d'analyse** — ${lec.lecture}`);
  }
  const sig = signaux(d);
  if (sig.length) {
    L.push("\n## Contradictions, angles morts, points à documenter");
    for (const s of sig) {
      L.push(`\n### [${s.type}] ${s.constat}`);
      L.push(`_Question :_ ${s.question}`);
      L.push(`_Réponse :_ ${(d.relances[s.id] ?? "").trim() || "—"}`);
    }
  }
  return L.join("\n");
}
