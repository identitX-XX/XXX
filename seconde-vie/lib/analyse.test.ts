import { test } from "node:test";
import assert from "node:assert/strict";
import { SEQUENCES, CRITERES_ENV, matriceDepart } from "../content/questionnaire";
import { Donnees, completude, signaux, phase1Terminee, cartographie, moteurs, exportMarkdown, sequenceComplete } from "./analyse";
import { Valeur } from "../types";

function vide(): Donnees {
  return { reponses: {}, matrice: matriceDepart(), classement: CRITERES_ENV.map((c) => c.id), classementValide: false, relances: {} };
}

// Remplit toutes les questions avec des valeurs neutres et étayées.
function plein(): Donnees {
  const d = vide();
  const r: Record<string, Valeur> = {};
  for (const s of SEQUENCES)
    for (const q of s.questions) {
      if (q.type === "texte") r[q.id] = "x".repeat((q.min ?? 0) + 5);
      if (q.type === "echelle") r[q.id] = 3;
      if (q.type === "choix") r[q.id] = q.options[0];
      if (q.type === "competence") r[q.id] = { niveau: 3, origine: "acquise", pro: "oui", preuve: "Une situation vécue précise et datée." };
    }
  d.reponses = r;
  d.matrice = d.matrice.map((l, i) => ({ ...l, aime: i < 6, saisFaire: i < 6, monetisable: i < 2, energie: i < 6 ? 1 : 0 }));
  d.classementValide = true;
  return d;
}

test("départ : aucune séquence complète, phase 1 non terminée", () => {
  const d = vide();
  assert.ok(SEQUENCES.every((s) => !sequenceComplete(s, d)));
  assert.equal(phase1Terminee(d), false);
});

test("C exige six activités évaluées, E un classement validé", () => {
  const d = plein();
  const C = SEQUENCES.find((s) => s.id === "C")!;
  const E = SEQUENCES.find((s) => s.id === "E")!;
  assert.equal(completude(C, d).manquantes.length, 0);
  d.matrice = d.matrice.map((l, i) => (i >= 3 ? { ...l, aime: false, saisFaire: false, energie: 0 } : l));
  assert.ok(completude(C, d).manquantes.length > 0);
  d.classementValide = false;
  assert.ok(completude(E, d).manquantes.some((m) => m.includes("Classement")));
});

test("réponses neutres et étayées : pas de signal, phase 1 terminée", () => {
  const d = plein();
  assert.deepEqual(signaux(d), []);
  assert.equal(phase1Terminee(d), true);
});

test("rupture + besoin de sécurité : contradiction, qui bloque la phase 1 tant qu'elle n'est pas traitée", () => {
  const d = plein();
  d.reponses.d_rupture = 5;
  d.reponses.d_visibilite = 5;
  const s = signaux(d);
  assert.ok(s.some((x) => x.id === "s_securite" && x.type === "contradiction"));
  assert.equal(phase1Terminee(d), false);
  d.relances.s_securite = "court";
  assert.equal(phase1Terminee(d), false);
  d.relances.s_securite = "Il me faudrait 18 mois d'épargne et un revenu plancher de 2 000 € net.";
  assert.equal(phase1Terminee(d), true);
});

test("compétences élevées sans preuve : point à documenter", () => {
  const d = plein();
  for (const id of ["a_lien", "a_ecoute", "b_analyse"]) d.reponses[id] = { niveau: 5, origine: "naturelle", pro: "oui", preuve: "" };
  assert.ok(signaux(d).some((x) => x.id === "s_preuves"));
});

test("matrice : monétisable ET personnel, et compétence rentable mais énergivore", () => {
  const d = plein();
  d.matrice[0] = { ...d.matrice[0], monetisable: true, personnel: true };
  d.matrice[8] = { ...d.matrice[8], saisFaire: true, monetisable: true, energie: -2 };
  const ids = signaux(d).map((x) => x.id);
  assert.ok(ids.includes("s_monetiser"));
  assert.ok(ids.includes("s_rentable_couteux"));
  assert.deepEqual(moteurs(d).couteuses.map((l) => l.activite), [d.matrice[8].activite]);
});

test("nature et émulation dans le trio de tête : arbitrage territorial", () => {
  const d = plein();
  d.classement = ["nature", "emulation", ...CRITERES_ENV.map((c) => c.id).filter((x) => x !== "nature" && x !== "emulation")];
  assert.ok(signaux(d).some((x) => x.id === "s_territoire"));
  d.classementValide = false; // non validé : on ne conclut rien
  assert.ok(!signaux(d).some((x) => x.id === "s_territoire"));
});

test("« rien ne me manquerait » : à documenter", () => {
  const d = plein();
  d.reponses.c_manque = "Rien.";
  assert.ok(signaux(d).some((x) => x.id === "s_manque"));
});

test("cartographie triée par niveau, export lisible", () => {
  const d = plein();
  d.reponses.b_synthese = { niveau: 5, origine: "acquise", pro: "oui", preuve: "Note de synthèse au comité de direction." };
  const c = cartographie(d);
  assert.equal(c[0].id, "b_synthese");
  const md = exportMarkdown(d);
  assert.match(md, /# Seconde vie/);
  assert.match(md, /\| Activité \|/);
  assert.match(md, /Hiérarchie des environnements/);
});
