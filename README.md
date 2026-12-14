# RimColony Manager

Un tableau de bord pour planifier et suivre ses parties de RimWorld : les colons, les stocks, les recherches, les objectifs et les événements de chaque colonie. Application compagnon non officielle.

![Vue d’ensemble d’une colonie de démonstration](docs/overview.webp)

**État :** prototype fonctionnel, en pause. Projet personnel.

## Fonctionnalités

- **Colonies** : plusieurs parties par compte, chacune avec sa vue d’ensemble.
- **Colons** : compétences, passions et traits.
- **Priorités de travail** : une grille par colon et par tâche, avec des alertes et des suggestions.
- **Ressources** : quantités et seuils, pour repérer les stocks critiques.
- **Recherches, objectifs et événements** : suivi de l’avancement et chronologie filtrable.

Les suggestions de priorités comparent le niveau et la passion de chaque colon à la tâche. Elles signalent par exemple un cuisinier débutant placé en priorité haute, ou une bonne compétence laissée inutilisée. Les règles sont dans [`suggestions.ts`](features/work-priorities/suggestions.ts).

## Technologies

Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL, Auth.js, Zod, Vitest et Playwright.

## Installation

Prérequis : Node.js 20.9 ou plus récent, npm et Docker.

```bash
npm ci
cp .env.example .env        # puis renseigner AUTH_SECRET
docker compose up -d        # PostgreSQL
npm run db:generate
npx prisma migrate deploy
npm run db:seed             # affiche les identifiants du compte de démonstration
npm run dev
```

L’application est servie sur http://localhost:3000.

## Organisation du code

| Dossier          | Contenu                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| `app/`           | Routes et mises en page                                                 |
| `features/`      | Un dossier par domaine : actions serveur, requêtes, schémas, composants |
| `components/`    | Composants partagés                                                     |
| `prisma/`        | Schéma, migrations et données de démonstration                          |
| `tests/`, `e2e/` | Tests unitaires et de bout en bout                                      |

## Vérifications

```bash
npm run typecheck
npm run lint
npm run test:run
npm run build
npm run test:e2e
```
