# Design refactor

Cette archive contient une refonte visuelle et ergonomique de l'application.

## Changements principaux

- Nouvelle direction visuelle claire/sombre avec une palette plus chaleureuse et plus lisible.
- Header d'application plus marqué, avec identité visuelle compacte `RC`.
- Sidebar desktop avec navigation plus explicite.
- Navigation mobile en bas de l'écran, adaptée au tactile.
- Navigation de colonie réutilisable avec icônes et état actif.
- Panneaux d'application plus cohérents : headers, zones scrollables internes et cartes plus lisibles.
- Dashboard colonie réorganisé pour conserver les modules accessibles sans ajouter de gros blocs verticaux.
- Fenêtre de création de colon rendue plus confortable : taille, onglets, champs et footer d'action plus visibles.
- Scrollbars internes stylisées pour assumer le mode application sans scrollbar globale.

## Branche recommandée

```powershell
git switch -c refactor/app-design-system
```

## Vérifications à lancer

```powershell
npm run db:generate
npm run typegen
npm run typecheck
npm run lint
npm run test:run
npm run build
```

## Commit suggéré

```powershell
git add .
git commit -m "refactor: redesign application shell and core screens"
```
