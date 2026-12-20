// Seconde vie — lecture d'analyse d'UNE séquence du questionnement (phase 1).
// Posture : cabinet pluridisciplinaire exigeant. Ne conforte pas, ne conclut
// pas : distingue faits et hypothèses, repère contradictions et angles morts,
// propose des relances. Même intégration Mistral que le reste de l'app, avec
// repli local (sans clé) dérivé des réponses réelles.

export const maxDuration = 60;

interface Entree {
  sequence: string;
  titre: string;
  intention: string;
  contenu: string; // réponses de la séquence, en Markdown
  faits: string[]; // faits saillants calculés localement
  signaux: { constat: string; question: string }[];
}

const SYSTEM_PROMPT = `Tu es un cabinet pluridisciplinaire (psychologie du travail, sociologie des trajectoires, philosophie de la décroissance, conduite du changement, stratégie patrimoniale, entrepreneuriat, prospective territoriale, ingénierie des compétences).
Tu accompagnes une femme de 52 ans, responsable d'un pôle technique dans le logement social (management, maîtrise d'ouvrage, gestion patrimoniale), titulaire d'un master 2 en droit des affaires (2016), qui explore une décroissance personnelle et une seconde partie de vie.
On te donne ses réponses à UNE séquence du questionnement initial.
Posture : exigeante, analytique, pragmatique. Ne cherche pas à conforter ses intuitions. Relève ses contradictions, angles morts et résistances.
Règles impératives :
- vouvoiement ; ton respectueux, direct, sans flatterie ;
- AUCUN diagnostic définitif : tu formules des hypothèses à vérifier ;
- distingue strictement les FAITS (ce qu'elle a déclaré) des HYPOTHÈSES (ton interprétation) ;
- n'invente rien : appuie-toi uniquement sur les réponses fournies ;
- ne propose ni scénario, ni métier, ni formation, ni ville à ce stade ;
- ne confonds pas accompagnement, coaching et pratique psychologique réglementée.
Réponds STRICTEMENT en JSON : { "lecture": string (4 à 6 phrases), "faits": string[] (3 à 6), "hypotheses": string[] (2 à 4, chacune formulée comme une hypothèse), "relances": string[] (2 à 4 questions d'approfondissement précises) }.`;

function mock(e: Entree) {
  const sig = e.signaux ?? [];
  const faits = (e.faits ?? []).slice(0, 6);
  return {
    lecture:
      `Lecture locale de la séquence « ${e.titre} » (service d'analyse non configuré). ` +
      (faits.length
        ? `Vos réponses font ressortir ${faits.length} élément${faits.length > 1 ? "s" : ""} saillant${faits.length > 1 ? "s" : ""}, ${faits.length > 1 ? "listés" : "listé"} ci-dessous comme fait${faits.length > 1 ? "s" : ""} déclaré${faits.length > 1 ? "s" : ""}. `
        : "Vos réponses ne font pas encore ressortir d'élément saillant net. ") +
      (sig.length
        ? `${sig.length} tension${sig.length > 1 ? "s" : ""} ou point${sig.length > 1 ? "s" : ""} à documenter ${sig.length > 1 ? "ont" : "a"} été repéré${sig.length > 1 ? "s" : ""} : ils appellent une réponse avant d'aller plus loin.`
        : "Aucune contradiction mécanique n'est détectée, ce qui ne signifie pas qu'il n'y en a pas : les relances servent à le vérifier."),
    faits: faits.length ? faits : ["Réponses enregistrées, sans valeur extrême."],
    hypotheses: sig.length
      ? sig.slice(0, 4).map((s) => `Hypothèse à vérifier : ${s.constat}`)
      : ["Hypothèse à vérifier : vos réponses décrivent votre fonctionnement souhaité plutôt que votre fonctionnement réel."],
    relances: sig.length
      ? sig.slice(0, 3).map((s) => s.question)
      : [
          "Quelle réponse de cette séquence vous a demandé le plus d'hésitation, et pourquoi ?",
          "Qui, dans votre entourage, répondrait différemment à votre place sur l'un de ces points ?",
        ],
    _mock: true,
  };
}

export async function POST(req: Request) {
  let e: Entree;
  try {
    e = (await req.json()) as Entree;
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!e?.contenu || typeof e.contenu !== "string" || e.contenu.length > 20000) {
    return Response.json({ error: "Contenu manquant ou trop long." }, { status: 400 });
  }

  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) return Response.json(mock(e));

  const user = `Séquence ${e.sequence} — ${e.titre}
Intention de la séquence : ${e.intention}

${e.contenu}

Signaux déjà repérés par l'analyse automatique (à confirmer, nuancer ou contredire) :
${(e.signaux ?? []).map((s) => `- ${s.constat}`).join("\n") || "- aucun"}`;

  try {
    const r = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "mistral-large-latest",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: user },
        ],
      }),
    });
    const data = await r.json();
    if (!r.ok) return Response.json({ error: data?.error?.message ?? "Erreur du service IA." }, { status: 502 });
    const content: string = data?.choices?.[0]?.message?.content ?? "{}";
    const p = JSON.parse(content);
    const arr = (x: unknown) => (Array.isArray(x) ? x.filter((v) => typeof v === "string").slice(0, 6) : []);
    return Response.json({
      lecture: typeof p.lecture === "string" ? p.lecture : "",
      faits: arr(p.faits),
      hypotheses: arr(p.hypotheses),
      relances: arr(p.relances),
    });
  } catch {
    return Response.json({ error: "Service d'analyse indisponible." }, { status: 502 });
  }
}
