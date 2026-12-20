# Seconde vie — plan de l'application

Module d'IdentitX (`/seconde-vie`) pour concevoir une décroissance personnelle et
une seconde partie de vie : rapport au travail, au statut, à l'argent, au temps,
aux relations, à la culture et aux territoires. Pas une simple reconversion.

## Principe directeur

Huit phases, strictement ordonnées. Une phase ne s'ouvre que lorsque la
précédente a produit ses livrables : **pas de scénarios avant un diagnostic
étayé**, pas de business model avant un choix de scénario. L'analyse relève les
contradictions et angles morts au lieu de conforter les intuitions, et sépare
les faits déclarés des hypothèses.

## Les huit phases

| # | Phase | Livrables | État |
|---|---|---|---|
| 1 | Questionnement et diagnostic | Cartographie des compétences, matrice des moteurs, rapport au statut, hiérarchie des environnements, registre des contradictions | **Livrée (v1)** |
| 2 | Trois scénarios de vie (progressif / décroissance pro et relationnelle / changement structurel) | 3 scénarios | À construire |
| 3 | Étude de chaque scénario | Positionnement, bibliographie, formations vérifiées, étude territoriale datée, budgets en 3 hypothèses | À construire |
| 4 | Modèles économiques | Fiches activité chiffrées, lucratif / associatif / personnel | À construire |
| 5 | Comparaison | Matrice 14 critères, compromis et renoncements | À construire |
| 6 | Business model du scénario retenu | Proposition de valeur → trésorerie 24 mois, statuts juridiques, lieu | À construire |
| 7 | Plan 36 mois | 5 étapes : objectif, actions, coûts, indicateurs, risques | À construire |
| 8 | Tableau de bord de vie | 11 dimensions + alertes « ancien modèle de réussite » | À construire |

## Phase 1 (livrée)

Cinq séquences interactives, posées une à une :

- **A. Compétences interpersonnelles** — 11 compétences : niveau, origine
  (naturelle / acquise), professionnalisable (oui / non / incertain), et une
  **preuve** vécue. Sans preuve, un niveau élevé reste une hypothèse.
- **B. Compétences intellectuelles et créatives** — 10 compétences + goût vs
  pratique réelle, le master de 2016, une œuvre qui a changé le regard.
- **C. Moteurs** — matrice d'activités (intérêts ET compétences métier) sur cinq
  dimensions + énergie (−2 à +2) ; journées qui rechargent / qui vident.
- **D. Statut et réussite** — 12 affirmations (reconnaissance, pouvoir, argent,
  sécurité, compétition, autorité, utilité, renoncement au statut) + projections
  et données patrimoniales minimales pour les futurs budgets.
- **E. Environnements de performance** — classement forcé des 9 critères,
  confronté à des situations réelles et à l'attachement au lieu de vie.

Après chaque séquence complète :

1. **Analyse locale** (`seconde-vie/lib/analyse.ts`, testée) : règles qui
   repèrent contradictions (rupture vs sécurité, lassitude vs goût du pouvoir,
   autonomie vs besoin de cadre…), angles morts (compétences rentables mais
   énergivores, arbitrage nature / émulation, compétition déplacée…) et points à
   documenter (auto-évaluations non étayées, réponses trop minces). Chaque
   signal exige une réponse argumentée : la phase 1 n'est terminée qu'à ce prix.
2. **Lecture approfondie** à la demande (`/api/seconde-vie`, Mistral si
   `MISTRAL_API_KEY`, repli local sinon) : faits / hypothèses / relances.

Le **diagnostic d'étape** agrège le tout et s'exporte en Markdown (dossier à
transmettre pour construire la phase 2).

## Données et confidentialité

Tout est stocké localement (`localStorage`, clé `seconde-vie-v1`). Seule une
lecture approfondie demandée explicitement envoie les réponses d'une séquence au
service d'analyse. Aucun texte libre dans les événements analytics.

## Suite (ordre proposé)

1. Phase 2 : génération des trois scénarios à partir du dossier de phase 1,
   avec contrôle humain avant enregistrement.
2. Phases 3–4 : la partie documentaire (formations, territoires, tarifs) doit
   être **vérifiée sur sources officielles et datée** — à alimenter par une
   recherche sourcée, pas par génération libre.
3. Phase 5 : matrice comparative interactive (pondérations choisies par
   l'utilisatrice).
4. Phases 6–8 : business model, plan 36 mois, tableau de bord de vie.
