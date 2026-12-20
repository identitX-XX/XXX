"use client";

// Seconde vie — concevoir sa décroissance personnelle et sa seconde partie de
// vie. Trois vues : le Plan (les 8 phases et leurs verrous), le Questionnement
// (phase 1, séquences A → E avec analyse et relances), et le Diagnostic
// d'étape (synthèse, registre des contradictions, export).

import { useEffect, useMemo, useState } from "react";
import { Check, Download, Lock, RotateCcw, Sparkles } from "lucide-react";
import { Card, PageHead } from "@/components/ui";
import { track } from "@/lib/analytics";
import { useSecondeVie } from "../store/useSecondeVie";
import { PHASES, EXIGENCES } from "../content/phases";
import { SEQUENCES } from "../content/questionnaire";
import {
  Donnees,
  SEUIL_RELANCE,
  cartographie,
  completude,
  environnements,
  exportMarkdown,
  faitsSaillants,
  moteurs,
  phase1Terminee,
  sequenceComplete,
  sequenceMarkdown,
  signalTraite,
  signaux,
} from "../lib/analyse";
import { LectureIA, SeqId, Signal } from "../types";
import { Champ, Classement, Matrice, chip, zone } from "./Champs";

type Vue = "plan" | "questionnement" | "diagnostic";

const TYPE_LABEL: Record<Signal["type"], string> = {
  contradiction: "Contradiction",
  "angle-mort": "Angle mort",
  "a-documenter": "À documenter",
};

export function SecondeVieApp() {
  const s = useSecondeVie();
  const [mounted, setMounted] = useState(false);
  const [vue, setVue] = useState<Vue>("plan");
  const [seq, setSeq] = useState<SeqId>("A");

  useEffect(() => setMounted(true), []);

  const d: Donnees = {
    reponses: s.reponses,
    matrice: s.matrice,
    classement: s.classement,
    classementValide: s.classementValide,
    relances: s.relances,
  };
  const tousSignaux = useMemo(() => signaux(d), [s.reponses, s.matrice, s.classement, s.classementValide]); // eslint-disable-line react-hooks/exhaustive-deps
  const p1 = phase1Terminee(d);

  if (!mounted) return null;

  const aller = (v: Vue) => {
    setVue(v);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-3xl pb-24">
      <PageHead
        eyebrow="Seconde vie"
        title="Concevoir ma décroissance choisie"
        sub="Une transformation de votre rapport au travail, au statut, à l'argent, au temps, aux relations et aux territoires — pas une simple reconversion. On commence par vous comprendre ; les solutions viendront après."
        esprit={false}
      />

      <div className="mb-8 flex flex-wrap gap-2">
        {(
          [
            ["plan", "Le plan"],
            ["questionnement", "Phase 1 · Questionnement"],
            ["diagnostic", "Diagnostic d'étape"],
          ] as [Vue, string][]
        ).map(([v, l]) => (
          <button key={v} type="button" className={chip(vue === v)} onClick={() => aller(v)}>
            {l}
          </button>
        ))}
      </div>

      {vue === "plan" && (
        <VuePlan
          p1={p1}
          demarre={Boolean(s.debut)}
          onCommencer={() => {
            s.demarrer();
            track("seconde_vie_demarre");
            aller("questionnement");
          }}
        />
      )}

      {vue === "questionnement" && (
        <VueQuestionnement d={d} seq={seq} setSeq={setSeq} signaux={tousSignaux} onDiagnostic={() => aller("diagnostic")} />
      )}

      {vue === "diagnostic" && <VueDiagnostic d={d} signaux={tousSignaux} p1={p1} onRetour={() => aller("questionnement")} />}
    </div>
  );
}

// ——— Le plan ———

function VuePlan({ p1, demarre, onCommencer }: { p1: boolean; demarre: boolean; onCommencer: () => void }) {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="font-display text-2xl text-ink">La méthode</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Huit phases, dans l'ordre. Chacune ne s'ouvre que lorsque la précédente a produit ses livrables. L'analyse est
          exigeante : elle relève vos contradictions et vos angles morts, distingue ce que vous déclarez de ce qu'elle en
          déduit, et ne pose aucun diagnostic sur des suppositions.
        </p>
        <button type="button" onClick={onCommencer} className="brand-gradient mt-5 rounded-full px-5 py-2.5 text-[14px] font-medium text-[color:var(--on-brand)]">
          {demarre ? "Reprendre le questionnement" : "Commencer la phase 1"}
        </button>
      </Card>

      <ol className="space-y-3">
        {PHASES.map((ph) => {
          const statut = ph.n === 1 ? (p1 ? "terminee" : "ouverte") : ph.n === 2 && p1 ? "prete" : "verrouillee";
          return (
            <li key={ph.n}>
              <Card className={`p-5 ${statut === "verrouillee" ? "opacity-60" : ""}`}>
                <div className="flex items-start gap-4">
                  <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-line font-display text-[16px] text-ink">
                    {statut === "terminee" ? <Check size={16} /> : statut === "verrouillee" ? <Lock size={14} /> : ph.n}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <h3 className="font-display text-[19px] text-ink">{ph.titre}</h3>
                      <span className="text-[12px] uppercase tracking-[0.14em] text-muted">
                        {statut === "terminee" ? "Terminée" : statut === "ouverte" ? "En cours" : statut === "prete" ? "Prête à ouvrir" : "Verrouillée"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{ph.objectif}</p>
                    <details className="mt-2">
                      <summary className="cursor-pointer text-[13px] text-muted hover:text-ink">Livrables et garde-fous</summary>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] text-ink/90">
                        {ph.livrables.map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ul>
                      <ul className="mt-2 space-y-1 text-[13px] text-muted">
                        {ph.garde_fous.map((g) => (
                          <li key={g}>— {g}</li>
                        ))}
                      </ul>
                      <p className="mt-2 text-[12px] text-muted">Prérequis : {ph.prerequis}</p>
                    </details>
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <Card className="p-6">
        <h2 className="font-display text-xl text-ink">Exigences méthodologiques</h2>
        <ul className="mt-3 space-y-1.5 text-[14px] text-muted">
          {EXIGENCES.map((e) => (
            <li key={e}>— {e}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

// ——— Phase 1 : le questionnement ———

function VueQuestionnement({
  d,
  seq,
  setSeq,
  signaux: tous,
  onDiagnostic,
}: {
  d: Donnees;
  seq: SeqId;
  setSeq: (s: SeqId) => void;
  signaux: Signal[];
  onDiagnostic: () => void;
}) {
  const s = useSecondeVie();
  const sequence = SEQUENCES.find((x) => x.id === seq)!;
  const comp = completude(sequence, d);
  const complete = comp.manquantes.length === 0;
  const sigSeq = tous.filter((x) => x.sequences.includes(seq));
  const idx = SEQUENCES.findIndex((x) => x.id === seq);
  const suivante = SEQUENCES[idx + 1];

  const changer = (id: SeqId) => {
    setSeq(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <div className="mb-6 grid grid-cols-5 gap-1.5">
        {SEQUENCES.map((x) => {
          const c = completude(x, d);
          const ok = c.manquantes.length === 0;
          return (
            <button
              key={x.id}
              type="button"
              onClick={() => changer(x.id)}
              className={`rounded-xl border px-2 py-2 text-left transition-colors ${x.id === seq ? "border-[color:var(--prune)] bg-raised" : "border-line hover:bg-raised"}`}
            >
              <div className="flex items-center justify-between font-display text-[17px] text-ink">
                {x.id}
                {ok && <Check size={13} />}
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-line">
                <div className="h-full bg-ink/70" style={{ width: `${(c.faites / c.total) * 100}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      <Card className="mb-6 p-6">
        <div className="text-[12px] uppercase tracking-[0.16em] text-muted">Séquence {sequence.id} · {comp.faites}/{comp.total}</div>
        <h2 className="mt-1 font-display text-[28px] leading-tight text-ink">{sequence.titre}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">{sequence.intention}</p>
      </Card>

      {sequence.matrice && (
        <Card className="mb-4 p-5">
          <h3 className="text-[15px] font-medium text-ink">Matrice des moteurs</h3>
          <p className="mb-4 mt-1 text-[13px] text-muted">
            Pour chaque activité, cochez ce qui est vrai — pas ce qui serait souhaitable. Modifiez la liste librement ; au
            moins six activités évaluées.
          </p>
          <Matrice lignes={s.matrice} maj={s.majLigne} ajouter={s.ajouterLigne} retirer={s.retirerLigne} />
        </Card>
      )}

      {sequence.classement && (
        <Card className="mb-4 p-5">
          <h3 className="text-[15px] font-medium text-ink">Hiérarchie de vos environnements de performance</h3>
          <p className="mb-4 mt-1 text-[13px] text-muted">Du plus déterminant au moins déterminant. Un ex aequo n'est pas permis : c'est l'arbitrage qui renseigne.</p>
          <Classement ordre={s.classement} valide={s.classementValide} deplacer={s.deplacerCritere} valider={s.validerClassement} />
        </Card>
      )}

      <div className="space-y-4">
        {sequence.questions.map((q, i) => (
          <Card key={q.id} className="p-5">
            <div className="mb-3 flex gap-3">
              <span className="font-display text-[15px] text-muted">{i + 1}.</span>
              <div>
                <div className="text-[15px] leading-snug text-ink">{q.label}</div>
                {q.aide && <div className="mt-1 text-[13px] italic text-muted">{q.aide}</div>}
              </div>
            </div>
            <Champ q={q} v={s.reponses[q.id]} onChange={(v) => s.repondre(q.id, v)} />
          </Card>
        ))}
      </div>

      {!complete && (
        <Card className="mt-6 p-5">
          <div className="text-[13px] text-muted">Pour compléter la séquence, il reste :</div>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[13px] text-ink/80">
            {comp.manquantes.slice(0, 8).map((m) => (
              <li key={m}>{m}</li>
            ))}
            {comp.manquantes.length > 8 && <li>… et {comp.manquantes.length - 8} autres</li>}
          </ul>
        </Card>
      )}

      {complete && (
        <div className="mt-8 space-y-4">
          <h3 className="font-display text-2xl text-ink">Analyse de la séquence {seq}</h3>
          {sigSeq.length === 0 ? (
            <p className="text-[14px] text-muted">
              Aucune tension mécanique repérée. Cela ne prouve pas l'absence de contradiction : demandez une lecture
              approfondie pour la vérifier.
            </p>
          ) : (
            sigSeq.map((x) => <CarteSignal key={x.id} sig={x} />)
          )}
          <PanneauLecture seq={seq} d={d} signaux={sigSeq} />
          <div className="flex flex-wrap gap-2 pt-2">
            {suivante ? (
              <button type="button" className="brand-gradient rounded-full px-5 py-2.5 text-[14px] font-medium text-[color:var(--on-brand)]" onClick={() => changer(suivante.id)}>
                Séquence {suivante.id} · {suivante.titre}
              </button>
            ) : (
              <button type="button" className="brand-gradient rounded-full px-5 py-2.5 text-[14px] font-medium text-[color:var(--on-brand)]" onClick={onDiagnostic}>
                Voir le diagnostic d'étape
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CarteSignal({ sig }: { sig: Signal }) {
  const s = useSecondeVie();
  const rep = s.relances[sig.id] ?? "";
  const ok = rep.trim().length >= SEUIL_RELANCE;
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 text-[12px] uppercase tracking-[0.14em]" style={{ color: "var(--prune)" }}>
        {TYPE_LABEL[sig.type]} · {sig.sequences.join(" × ")}
        {ok && <Check size={13} className="text-ink" />}
      </div>
      <p className="mt-2 text-[14px] leading-relaxed text-ink">{sig.constat}</p>
      <p className="mt-2 text-[14px] font-medium leading-relaxed text-ink">{sig.question}</p>
      <textarea className={`${zone} mt-3`} rows={3} value={rep} onChange={(e) => s.repondreRelance(sig.id, e.target.value)} placeholder="Votre réponse argumentée…" />
      {!ok && rep.trim().length > 0 && <p className="mt-1 text-[12px] text-muted">Développez un peu : une phrase argumentée au minimum.</p>}
    </Card>
  );
}

function PanneauLecture({ seq, d, signaux: sig }: { seq: SeqId; d: Donnees; signaux: Signal[] }) {
  const s = useSecondeVie();
  const lec = s.lectures[seq];
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const sequence = SEQUENCES.find((x) => x.id === seq)!;

  const demander = async () => {
    setCharge(true);
    setErreur(null);
    try {
      const r = await fetch("/api/seconde-vie", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sequence: seq,
          titre: sequence.titre,
          intention: sequence.intention,
          contenu: sequenceMarkdown(sequence, d),
          faits: faitsSaillants(sequence, d),
          signaux: sig.map((x) => ({ constat: x.constat, question: x.question })),
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j?.error ?? "Erreur");
      const l: LectureIA = { lecture: j.lecture ?? "", faits: j.faits ?? [], hypotheses: j.hypotheses ?? [], relances: j.relances ?? [], _mock: j._mock, date: new Date().toISOString() };
      s.enregistrerLecture(seq, l);
      track("seconde_vie_lecture", { sequence: seq });
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Service indisponible.");
    } finally {
      setCharge(false);
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-[15px] font-medium text-ink">Lecture approfondie</h4>
          <p className="text-[12px] text-muted">Les réponses de cette séquence sont envoyées au service d'analyse, uniquement à votre demande.</p>
        </div>
        <button type="button" disabled={charge} onClick={demander} className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] text-ink hover:bg-raised disabled:opacity-50">
          <Sparkles size={14} /> {charge ? "Analyse…" : lec ? "Relire" : "Demander une lecture"}
        </button>
      </div>
      {erreur && <p className="mt-3 text-[13px] text-[color:var(--danger)]">{erreur}</p>}
      {lec && (
        <div className="mt-4 space-y-4 text-[14px] leading-relaxed">
          {lec._mock && <p className="text-[12px] text-muted">Lecture locale (service d'analyse non configuré).</p>}
          <p className="text-ink">{lec.lecture}</p>
          <Liste titre="Faits déclarés" items={lec.faits} />
          <Liste titre="Hypothèses à vérifier" items={lec.hypotheses} />
          {lec.relances.length > 0 && (
            <div>
              <div className="text-[12px] uppercase tracking-[0.14em] text-muted">Relances</div>
              <div className="mt-2 space-y-3">
                {lec.relances.map((r, i) => {
                  const cle = `${seq}-${i}`;
                  return (
                    <div key={cle}>
                      <p className="text-ink">{r}</p>
                      <textarea className={`${zone} mt-1.5`} rows={2} value={s.relancesIA[cle] ?? ""} onChange={(e) => s.repondreRelanceIA(cle, e.target.value)} placeholder="Votre réponse (facultative, versée au dossier)…" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function Liste({ titre, items }: { titre: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <div className="text-[12px] uppercase tracking-[0.14em] text-muted">{titre}</div>
      <ul className="mt-1.5 space-y-1 text-ink/90">
        {items.map((x, i) => (
          <li key={i}>— {x}</li>
        ))}
      </ul>
    </div>
  );
}

// ——— Diagnostic d'étape ———

const ORIG_LABEL = { naturelle: "naturelle", acquise: "acquise" } as const;
const PRO_LABEL = { oui: "professionnalisable", non: "hors métier", incertain: "incertain" } as const;

function VueDiagnostic({ d, signaux: sig, p1, onRetour }: { d: Donnees; signaux: Signal[]; p1: boolean; onRetour: () => void }) {
  const s = useSecondeVie();
  const carto = cartographie(d);
  const m = moteurs(d);
  const env = environnements(d);
  const restantes = SEQUENCES.filter((x) => !sequenceComplete(x, d));
  const nonTraites = sig.filter((x) => !signalTraite(x, d));
  const [armer, setArmer] = useState(false);

  const telecharger = () => {
    const lectures: Partial<Record<SeqId, { lecture: string; relances: string[] }>> = {};
    for (const [k, v] of Object.entries(s.lectures)) if (v) lectures[k as SeqId] = v;
    let md = exportMarkdown(d, lectures);
    const rel = Object.entries(s.relancesIA).filter(([, v]) => v.trim());
    if (rel.length) {
      md += "\n\n## Réponses aux relances de lecture\n";
      for (const [k, v] of rel) {
        const [sq, i] = k.split("-");
        const q = s.lectures[sq as SeqId]?.relances[Number(i)];
        md += `\n- **${sq} — ${q ?? "relance"}**\n  ${v.trim()}`;
      }
    }
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `seconde-vie-phase1-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("seconde_vie_export");
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h2 className="font-display text-2xl text-ink">{p1 ? "Phase 1 terminée" : "Diagnostic en cours"}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          {p1
            ? "Toutes les séquences sont complètes et chaque contradiction a reçu une réponse. Le diagnostic peut servir de base aux trois scénarios (phase 2). Ce qui suit est une synthèse de vos déclarations, pas un verdict."
            : "Ce qui suit est provisoire. Les scénarios ne seront construits qu'une fois toutes les séquences complètes et chaque contradiction traitée."}
        </p>
        {!p1 && (
          <ul className="mt-3 space-y-1 text-[13px] text-ink/80">
            {restantes.length > 0 && <li>— Séquences à compléter : {restantes.map((x) => x.id).join(", ")}</li>}
            {nonTraites.length > 0 && <li>— Signaux sans réponse : {nonTraites.length}</li>}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={telecharger} className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[13px] text-ink hover:bg-raised">
            <Download size={14} /> Exporter le dossier (.md)
          </button>
          {!p1 && (
            <button type="button" onClick={onRetour} className="rounded-full border border-line px-4 py-2 text-[13px] text-muted hover:text-ink">
              Reprendre le questionnement
            </button>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-xl text-ink">Cartographie des compétences</h3>
        <p className="mt-1 text-[13px] text-muted">Classée par niveau déclaré ; les compétences non étayées restent des hypothèses.</p>
        {carto.length === 0 ? (
          <p className="mt-3 text-[14px] text-muted">Pas encore de données.</p>
        ) : (
          <div className="mt-4 space-y-1.5">
            {carto.map((l) => (
              <div key={l.id} className="flex items-center gap-3 text-[14px]">
                <span className="w-8 flex-none font-display text-ink">{l.niveau}/5</span>
                <span className="flex-1 text-ink">{l.label}</span>
                <span className="hidden text-[12px] text-muted sm:inline">
                  {l.origine ? ORIG_LABEL[l.origine] : "—"} · {l.pro ? PRO_LABEL[l.pro] : "—"}
                </span>
                <span className={`text-[12px] ${l.etayee ? "text-ink" : "text-muted"}`}>{l.etayee ? "étayée" : "à étayer"}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-xl text-ink">Moteurs</h3>
        <Groupe titre="Aimé et rechargeant" items={m.coeur.map((l) => l.activite)} />
        <Groupe titre="Aimé, maîtrisé et monétisable (hors jardin personnel)" items={m.alignees.map((l) => l.activite)} />
        <Groupe titre="Maîtrisé et monétisable, mais énergivore" items={m.couteuses.map((l) => l.activite)} />
        <Groupe titre="Reconnu par les autres" items={m.reconnues.map((l) => l.activite)} />
        <Groupe titre="À garder dans la vie personnelle" items={m.jardin.map((l) => l.activite)} />
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-xl text-ink">Environnements de performance</h3>
        {d.classementValide ? (
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-[14px] text-ink">
            {env.map((c) => (
              <li key={c.id}>{c.label}</li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-[14px] text-muted">Classement non validé (séquence E).</p>
        )}
      </Card>

      <Card className="p-6">
        <h3 className="font-display text-xl text-ink">Registre des contradictions et angles morts</h3>
        {sig.length === 0 ? (
          <p className="mt-2 text-[14px] text-muted">Aucun signal pour l'instant.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {sig.map((x) => (
              <li key={x.id} className="text-[14px]">
                <div className="text-[12px] uppercase tracking-[0.14em]" style={{ color: "var(--prune)" }}>
                  {TYPE_LABEL[x.type]} {signalTraite(x, d) ? "· traité" : "· en attente"}
                </div>
                <p className="mt-1 text-ink">{x.constat}</p>
                {signalTraite(x, d) && <p className="mt-1 italic text-muted">« {d.relances[x.id].trim()} »</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="pt-4">
        {armer ? (
          <div className="flex flex-wrap items-center gap-2 text-[13px]">
            <span className="text-muted">Effacer toutes vos réponses de cet appareil ?</span>
            <button type="button" className="rounded-full border border-line px-3 py-1.5 text-[color:var(--danger)]" onClick={() => { s.reinitialiser(); setArmer(false); }}>
              Oui, tout effacer
            </button>
            <button type="button" className="rounded-full border border-line px-3 py-1.5 text-muted" onClick={() => setArmer(false)}>
              Annuler
            </button>
          </div>
        ) : (
          <button type="button" className="flex items-center gap-2 text-[13px] text-muted hover:text-ink" onClick={() => setArmer(true)}>
            <RotateCcw size={13} /> Réinitialiser
          </button>
        )}
      </div>
    </div>
  );
}

function Groupe({ titre, items }: { titre: string; items: string[] }) {
  return (
    <div className="mt-3">
      <div className="text-[12px] uppercase tracking-[0.14em] text-muted">{titre}</div>
      <p className="mt-1 text-[14px] text-ink">{items.length ? items.join(" · ") : "—"}</p>
    </div>
  );
}
