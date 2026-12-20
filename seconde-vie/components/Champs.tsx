"use client";

// Champs de saisie du questionnement « Seconde vie » : texte, échelle,
// compétence (niveau + origine + professionnalisation + preuve), choix,
// matrice des moteurs (C) et classement des environnements (E).

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { CompetenceVal, LigneMatrice, Question, Valeur } from "../types";
import { CRITERES_ENV } from "../content/questionnaire";

const chip = (actif: boolean) =>
  `rounded-full border px-3 py-1.5 text-[13px] transition-colors ${
    actif ? "border-transparent bg-ink text-noir" : "border-line text-muted hover:text-ink"
  }`;

const zone =
  "w-full rounded-xl border border-line bg-raised px-3.5 py-2.5 text-[15px] leading-relaxed text-ink placeholder:text-muted/50 focus:outline-none focus:ring-1 focus:ring-[color:var(--prune)]";

const COMP_VIDE: CompetenceVal = { niveau: 0, origine: null, pro: null, preuve: "" };

export function Champ({
  q,
  v,
  onChange,
}: {
  q: Question;
  v: Valeur | undefined;
  onChange: (v: Valeur) => void;
}) {
  if (q.type === "texte") {
    const t = typeof v === "string" ? v : "";
    const mince = q.min && t.trim().length > 0 && t.trim().length < q.min;
    return (
      <div>
        <textarea className={zone} rows={4} value={t} onChange={(e) => onChange(e.target.value)} placeholder="Votre réponse, avec des exemples concrets…" />
        {mince && (
          <p className="mt-1 text-[12px] text-muted">
            Réponse encore brève : un exemple précis rendra l'analyse possible sans supposition.
          </p>
        )}
      </div>
    );
  }

  if (q.type === "echelle") {
    const n = typeof v === "number" ? v : 0;
    return (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] text-muted">Pas du tout</span>
        {[1, 2, 3, 4, 5].map((k) => (
          <button key={k} type="button" className={`${chip(n === k)} w-10`} onClick={() => onChange(k)} aria-pressed={n === k}>
            {k}
          </button>
        ))}
        <span className="text-[12px] text-muted">Tout à fait</span>
      </div>
    );
  }

  if (q.type === "choix") {
    const t = typeof v === "string" ? v : "";
    return (
      <div className="flex flex-wrap gap-2">
        {q.options.map((o) => (
          <button key={o} type="button" className={chip(t === o)} onClick={() => onChange(o)} aria-pressed={t === o}>
            {o}
          </button>
        ))}
      </div>
    );
  }

  // Compétence
  const c: CompetenceVal = typeof v === "object" && v !== null ? v : COMP_VIDE;
  const maj = (p: Partial<CompetenceVal>) => onChange({ ...c, ...p });
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-24 text-[12px] text-muted">Niveau</span>
        {[1, 2, 3, 4, 5].map((k) => (
          <button key={k} type="button" className={`${chip(c.niveau === k)} w-10`} onClick={() => maj({ niveau: k })} aria-pressed={c.niveau === k}>
            {k}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-24 text-[12px] text-muted">Origine</span>
        <button type="button" className={chip(c.origine === "naturelle")} onClick={() => maj({ origine: "naturelle" })}>Naturelle</button>
        <button type="button" className={chip(c.origine === "acquise")} onClick={() => maj({ origine: "acquise" })}>Acquise</button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-24 text-[12px] text-muted">Professionnalisable</span>
        <button type="button" className={chip(c.pro === "oui")} onClick={() => maj({ pro: "oui" })}>Oui</button>
        <button type="button" className={chip(c.pro === "non")} onClick={() => maj({ pro: "non" })}>Non, à garder pour moi</button>
        <button type="button" className={chip(c.pro === "incertain")} onClick={() => maj({ pro: "incertain" })}>Je ne sais pas</button>
      </div>
      <textarea
        className={zone}
        rows={2}
        value={c.preuve}
        onChange={(e) => maj({ preuve: e.target.value })}
        placeholder="Preuve : une situation vécue (contexte, ce que vous avez fait, résultat)"
      />
      {c.niveau >= 4 && c.preuve.trim().length < 20 && (
        <p className="text-[12px] text-muted">Niveau élevé sans situation pour l'étayer : il restera une hypothèse.</p>
      )}
    </div>
  );
}

const COLS: { k: keyof LigneMatrice; label: string }[] = [
  { k: "aime", label: "J'aime" },
  { k: "saisFaire", label: "Je sais bien faire" },
  { k: "reconnu", label: "Reconnu par les autres" },
  { k: "monetisable", label: "Monétisable" },
  { k: "personnel", label: "À garder pour moi" },
];

export function Matrice({
  lignes,
  maj,
  ajouter,
  retirer,
}: {
  lignes: LigneMatrice[];
  maj: (id: string, p: Partial<LigneMatrice>) => void;
  ajouter: () => void;
  retirer: (id: string) => void;
}) {
  return (
    <div className="space-y-3">
      {lignes.map((l) => (
        <div key={l.id} className="rounded-xl border border-line bg-raised p-3">
          <div className="flex items-center gap-2">
            <input
              className="flex-1 bg-transparent text-[15px] text-ink focus:outline-none"
              value={l.activite}
              placeholder="Activité…"
              onChange={(e) => maj(l.id, { activite: e.target.value })}
            />
            <button type="button" onClick={() => retirer(l.id)} className="text-muted hover:text-ink" aria-label="Retirer">
              <Trash2 size={15} />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {COLS.map(({ k, label }) => (
              <button key={k} type="button" className={chip(Boolean(l[k]))} onClick={() => maj(l.id, { [k]: !l[k] })} aria-pressed={Boolean(l[k])}>
                {label}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[12px] text-muted">Énergie</span>
            {[-2, -1, 0, 1, 2].map((e) => (
              <button key={e} type="button" className={`${chip(l.energie === e)} w-11`} onClick={() => maj(l.id, { energie: e })}>
                {e > 0 ? `+${e}` : e}
              </button>
            ))}
            <span className="ml-1 text-[12px] text-muted">vide ← → recharge</span>
          </div>
        </div>
      ))}
      <button type="button" onClick={ajouter} className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] text-muted hover:text-ink">
        <Plus size={14} /> Ajouter une activité
      </button>
    </div>
  );
}

export function Classement({
  ordre,
  valide,
  deplacer,
  valider,
}: {
  ordre: string[];
  valide: boolean;
  deplacer: (id: string, d: -1 | 1) => void;
  valider: (ok: boolean) => void;
}) {
  return (
    <div>
      <ol className="space-y-1.5">
        {ordre.map((id, i) => {
          const c = CRITERES_ENV.find((x) => x.id === id);
          if (!c) return null;
          return (
            <li key={id} className="flex items-center gap-3 rounded-xl border border-line bg-raised px-3 py-2">
              <span className="w-5 text-right font-display text-[15px] text-muted">{i + 1}</span>
              <span className="flex-1 text-[14px] text-ink">{c.label}</span>
              <button type="button" disabled={i === 0} onClick={() => deplacer(id, -1)} className="text-muted hover:text-ink disabled:opacity-20" aria-label="Monter">
                <ArrowUp size={15} />
              </button>
              <button type="button" disabled={i === ordre.length - 1} onClick={() => deplacer(id, 1)} className="text-muted hover:text-ink disabled:opacity-20" aria-label="Descendre">
                <ArrowDown size={15} />
              </button>
            </li>
          );
        })}
      </ol>
      <button type="button" onClick={() => valider(!valide)} className={`mt-3 ${chip(valide)}`}>
        {valide ? "Classement validé ✓" : "Je valide ce classement"}
      </button>
    </div>
  );
}

export { zone, chip };
