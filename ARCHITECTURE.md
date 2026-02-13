# Architecture Projet

Ce document fixe les conventions techniques pour garder un code propre, testable et lisible.

## État vérifié
- Backend: une seule source de routes active (`back/src/routes`).
- Les anciennes routes `back/routes/*` ont été retirées (legacy non utilisé).

## Objectifs
- Séparer clairement UI, logique métier et accès données.
- Alléger les routes/controllers via DTO Zod + validateurs Sequelize.
- Ajouter des tests unitaires sur les fonctions critiques.

## Backend (`back/src`)
Architecture cible: `route -> DTO -> controller -> service -> model`.

### Structure
```text
back/src
  dto/
    comiteRequests.dto.js
  routes/
    comiteRequests.js
    admin/
      _shared.js
      stats.js
      moderation.js
      modificationRequests.js
      index.js
  controllers/
    comiteRequestsController.js
  services/
    comiteRequestsService.js
    ComiteServices.js
    youtubeSubmissionService.js
  models/
    User.js
    Film.js
    Collaborator.js
    DirectorProfil.js
```

### Règles
- `routes`: uniquement wiring Express (middlewares, mapping endpoint -> controller).
- `dto`: schémas Zod des entrées HTTP (body/query/params).
- `controllers`: orchestration HTTP (codes retour, erreurs, sérialisation).
- `services`: logique métier sans dépendance Express.
- `models`: contraintes métier de base via validateurs Sequelize.

### Validation
- HTTP entrant: Zod (`dto/*.dto.js`) + middleware `validateRequest`.
- Persistance: validateurs Sequelize dans les modèles (email, longueur, bornes, format).
- Objectif: réduire les `if` de validation dans les controllers/routes.

## Frontend (`front/src`)
Architecture recommandée: `feature-first` + `services` partagés.

### Structure
```text
front/src
  features/
    admin/
      dashboard/
        api.js
        constants.js
        utils.js
        TopList.jsx
  services/
    notificationsService.js
  hooks/
    useNotifications.js
  validation/
    schemas.js
  component/
  pages/
```

### Règles
- Les pages/composants évitent la logique métier lourde.
- Les transformations réutilisables vont dans `services/` ou `features/*/utils.js`.
- Les validations formulaire restent centralisées (`validation/schemas.js` avec Zod).

## JSDoc (standard requis)
Format à appliquer sur les fonctions clés:

```js
/*
* description d’une fonction : effet sur l’application
* @params{type} nomParam1 - description
* @return{type} description
*/
```

Les nouveaux modules critiques doivent être documentés à minima: DTO, controller, service, helpers métier.

## Tests unitaires
### Backend
- Cadre: Vitest.
- Couverture minimale:
  1. modèles (validateurs Sequelize),
  2. services (logique métier),
  3. controllers/routes (codes HTTP + erreurs).

### Frontend
- Cadre: Vitest.
- Couverture minimale:
  1. services/context (helpers métier),
  2. utilitaires de transformation critiques.

## Plan de migration recommandé
1. Continuer le découpage des gros modules (`film.js`, écrans admin volumineux).
2. Forcer le pattern DTO/controller/service pour chaque nouveau endpoint.
3. Étendre la couverture de tests sur les modules les plus sensibles (modération, attribution comité, soumission film).
