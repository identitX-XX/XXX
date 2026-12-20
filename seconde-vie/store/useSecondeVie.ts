// seconde-vie/store/useSecondeVie.ts
// État du module « Seconde vie ». Zustand + persist (localStorage, clé isolée).
// Tout reste sur l'appareil ; seule la demande explicite d'une lecture IA
// transmet les réponses d'une séquence au serveur.

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { LectureIA, LigneMatrice, SeqId, Valeur } from "../types";
import { CRITERES_ENV, matriceDepart } from "../content/questionnaire";
import { Donnees } from "../lib/analyse";

const memoire: Record<string, string> = {};
const stockageMemoire: Storage = {
  getItem: (k) => (k in memoire ? memoire[k] : null),
  setItem: (k, v) => { memoire[k] = String(v); },
  removeItem: (k) => { delete memoire[k]; },
  clear: () => { for (const k of Object.keys(memoire)) delete memoire[k]; },
  key: () => null,
  get length() { return Object.keys(memoire).length; },
};

interface Etat extends Donnees {
  debut: string | null;
  lectures: Partial<Record<SeqId, LectureIA>>;
  relancesIA: Record<string, string>; // `${seq}-${i}` -> réponse
}

interface Store extends Etat {
  demarrer: () => void;
  repondre: (id: string, v: Valeur) => void;
  majLigne: (id: string, patch: Partial<LigneMatrice>) => void;
  ajouterLigne: () => void;
  retirerLigne: (id: string) => void;
  deplacerCritere: (id: string, delta: -1 | 1) => void;
  validerClassement: (ok: boolean) => void;
  repondreRelance: (signalId: string, texte: string) => void;
  repondreRelanceIA: (cle: string, texte: string) => void;
  enregistrerLecture: (seq: SeqId, l: LectureIA) => void;
  reinitialiser: () => void;
}

export function etatDepart(): Etat {
  return {
    debut: null,
    reponses: {},
    matrice: matriceDepart(),
    classement: CRITERES_ENV.map((c) => c.id),
    classementValide: false,
    relances: {},
    lectures: {},
    relancesIA: {},
  };
}

export const useSecondeVie = create<Store>()(
  persist(
    (set) => ({
      ...etatDepart(),
      demarrer: () => set((s) => ({ debut: s.debut ?? new Date().toISOString() })),
      repondre: (id, v) => set((s) => ({ reponses: { ...s.reponses, [id]: v } })),
      majLigne: (id, patch) =>
        set((s) => ({ matrice: s.matrice.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
      ajouterLigne: () =>
        set((s) => ({
          matrice: [
            ...s.matrice,
            { id: `m${Date.now()}`, activite: "", aime: false, saisFaire: false, reconnu: false, monetisable: false, personnel: false, energie: 0 },
          ],
        })),
      retirerLigne: (id) => set((s) => ({ matrice: s.matrice.filter((l) => l.id !== id) })),
      deplacerCritere: (id, delta) =>
        set((s) => {
          const c = [...s.classement];
          const i = c.indexOf(id);
          const j = i + delta;
          if (i < 0 || j < 0 || j >= c.length) return {};
          [c[i], c[j]] = [c[j], c[i]];
          // Toute modification invalide le classement : il faut le reconfirmer.
          return { classement: c, classementValide: false };
        }),
      validerClassement: (ok) => set({ classementValide: ok }),
      repondreRelance: (signalId, texte) => set((s) => ({ relances: { ...s.relances, [signalId]: texte } })),
      repondreRelanceIA: (cle, texte) => set((s) => ({ relancesIA: { ...s.relancesIA, [cle]: texte } })),
      enregistrerLecture: (seq, l) => set((s) => ({ lectures: { ...s.lectures, [seq]: l } })),
      reinitialiser: () => set(etatDepart()),
    }),
    {
      name: "seconde-vie-v1",
      version: 1,
      storage: createJSONStorage(() => (typeof window !== "undefined" ? window.localStorage : stockageMemoire)),
    }
  )
);
