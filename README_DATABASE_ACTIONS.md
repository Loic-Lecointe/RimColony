# Correctifs server actions - gestion DB indisponible

Fichiers modifiés :
- features/auth/actions.ts
- features/colonies/actions.ts
- features/colonists/actions.ts
- features/work-priorities/actions.ts

Fichier ajouté :
- lib/database-errors.ts

Objectif :
- Retourner un message propre dans les formulaires quand PostgreSQL est indisponible.
- Eviter les crashs Prisma visibles sur les server actions avec useActionState.
- Conserver les redirections et notFound() pour les cas fonctionnels normaux.
- Garder les actions directes destructives en Promise<void>, avec erreur lisible via app/error.tsx si la DB tombe.

Après copie :
npm run typegen
npm run typecheck
npm run lint
npm run test:run
npm run build
