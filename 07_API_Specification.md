# 07 — API Specification
## Journal numérique GSM — Groupe Safen Médias

| Information | Valeur |
|---|---|
| Projet | Journal numérique GSM |
| Document | API Specification |
| Fichier | `07_API_Specification.md` |
| Version | 1.0 |
| Statut | Spécification technique |
| Architecture | Monolithe modulaire |
| Backend | Next.js App Router |
| Base de données | PostgreSQL |
| ORM | Prisma |
| Authentification | Better Auth |
| Format | JSON |
| Préfixe API | `/api/v1` |

---

# 1. Objectif

Ce document définit le contrat API du journal numérique GSM.

Il décrit :

- Les endpoints HTTP.
- Les méthodes utilisées.
- Les paramètres et données attendues.
- Les formats de réponse.
- Les règles de validation.
- Les permissions nécessaires.
- Les codes d'erreur.
- Les comportements des modules métier.

L'objectif est de garantir une communication cohérente entre le frontend, le backend et les éventuelles intégrations externes.

# 2. Principes API

## 2.1 Architecture

L'API est intégrée à l'application Next.js.

Elle utilise les Route Handlers pour les endpoints HTTP explicites.

Les Server Actions peuvent être utilisées pour les opérations internes du back-office qui ne nécessitent pas un contrat HTTP public.

Les règles métier doivent rester centralisées dans les services métier.

## 2.2 Préfixe

Tous les endpoints versionnés utilisent :

```text
/api/v1
```

Exemple :

```text
GET /api/v1/articles
```

Les endpoints d'authentification Better Auth conservent leur chemin configuré dans l'application et ne doivent pas être redéfinis inutilement.

## 2.3 Format

Format par défaut :

`application/json`

Les fichiers sont transmis via les mécanismes d'upload prévus à cet effet.

## 2.4 Conventions HTTP

| Méthode | Usage |
|---|---|
| GET | Consultation |
| POST | Création ou action |
| PATCH | Modification partielle |
| PUT | Remplacement complet |
| DELETE | Suppression |

Les méthodes doivent respecter les conventions HTTP et ne pas produire d'effets de bord inattendus.

# 3. Authentification et autorisation

## 3.1 Authentification

L'authentification est assurée par Better Auth.

Les endpoints administratifs nécessitent une session valide.

Les endpoints publics peuvent être consultés sans connexion lorsque leur fonction le permet.

## 3.2 Rôles

| Rôle | Description |
|---|---|
| `ADMIN` | Administration globale |
| `EDITOR_IN_CHIEF` | Supervision éditoriale |
| `JOURNALIST` | Rédaction et gestion des articles autorisés |

## 3.3 Permissions

Les permissions sont vérifiées côté serveur.

Exemples :

| Permission | ADMIN | EDITOR_IN_CHIEF | JOURNALIST |
|---|---:|---:|---:|
| `articles.read` | Oui | Oui | Oui |
| `articles.create` | Oui | Oui | Oui |
| `articles.update.own` | Oui | Oui | Oui |
| `articles.update.any` | Oui | Oui | Non |
| `articles.submit` | Oui | Oui | Oui |
| `articles.approve` | Oui | Oui | Non |
| `articles.publish` | Oui | Oui | Non |
| `comments.moderate` | Oui | Selon attribution | Non |
| `users.manage` | Oui | Non | Non |
| `advertising.manage` | Oui | Selon attribution | Non |
| `settings.manage` | Oui | Non | Non |

Cette matrice constitue une base. Les permissions définitives doivent correspondre au système de rôles validé dans le PRD.

## 3.4 Contrôles obligatoires

Chaque endpoint protégé doit vérifier :

1. La présence d'une session.
2. L'identité de l'utilisateur.
3. Son rôle et ses permissions.
4. L'accès à la ressource concernée.
5. La validité de l'opération demandée.

Masquer une action dans le frontend ne constitue pas une protection suffisante.

# 4. Format standard des réponses

## 4.1 Succès

```json
{
  "success": true,
  "data": {},
  "message": "Opération effectuée"
}
```

## 4.2 Liste paginée

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## 4.3 Erreur

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides",
    "details": []
  }
}
```

Les détails doivent être adaptés au contexte et ne jamais exposer d'informations internes.

# 5. Codes HTTP

| Code | Signification |
|---|---|
| 200 | Succès |
| 201 | Ressource créée |
| 204 | Succès sans contenu |
| 400 | Requête invalide |
| 401 | Non authentifié |
| 403 | Accès interdit |
| 404 | Ressource introuvable |
| 409 | Conflit métier |
| 413 | Fichier trop volumineux |
| 415 | Type de fichier non supporté |
| 422 | Validation échouée |
| 429 | Trop de requêtes |
| 500 | Erreur interne |
| 503 | Service temporairement indisponible |

# 6. Pagination, recherche et filtres

## 6.1 Pagination

Paramètres standards :

```text
?page=1&limit=20
```

Règles :

- `page` commence à 1.
- `limit` est limité à 100 maximum.
- La valeur par défaut est 20.
- Les valeurs invalides sont rejetées ou normalisées selon une règle commune documentée.

## 6.2 Recherche

Paramètre :

```text
?q=actualité
```

La recherche doit être limitée aux champs autorisés pour le module concerné.

## 6.3 Tri

Exemple :

```text
?sortBy=publishedAt&order=desc
```

Les champs de tri doivent appartenir à une liste blanche.

## 6.4 Filtres

Exemples :

```text
?status=PUBLISHED
&categoryId=uuid
&authorId=uuid
&from=2026-01-01
&to=2026-12-31
```

Les filtres doivent être validés côté serveur.

# 7. Module Articles

## 7.1 Liste publique

`GET /api/v1/articles`

Description : retourne les articles publiés et accessibles au public.

Paramètres :

| Paramètre | Type | Obligatoire |
|---|---|---|
| `page` | number | Non |
| `limit` | number | Non |
| `category` | string | Non |
| `tag` | string | Non |
| `q` | string | Non |
| `sortBy` | string | Non |
| `order` | string | Non |

Réponse :

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Titre de l'article",
      "slug": "titre-de-larticle",
      "excerpt": "Résumé de l'article",
      "featuredImage": {
        "url": "https://cdn.example.com/image.webp",
        "alt": "Description de l'image"
      },
      "category": {
        "name": "Politique",
        "slug": "politique"
      },
      "author": {
        "name": "Nom du journaliste",
        "slug": "nom-journaliste"
      },
      "publishedAt": "2026-12-25T10:00:00.000Z"
    }
  ]
}
```

Règles :

- Seuls les articles publiés sont retournés.
- Les articles programmés ne sont pas visibles avant publication.
- Les articles archivés ne sont pas retournés dans les listes publiques.
- Les champs internes ne sont jamais exposés.

## 7.2 Détail public

`GET /api/v1/articles/:slug`

Description : récupère un article publié par son slug.

Réponse :

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "Titre de l'article",
    "slug": "titre-de-larticle",
    "excerpt": "Introduction",
    "content": [],
    "featuredImage": {},
    "category": {},
    "tags": [],
    "author": {},
    "publishedAt": "2026-12-25T10:00:00.000Z",
    "updatedAt": "2026-12-25T10:30:00.000Z"
  }
}
```

Le contenu doit être rendu de manière sécurisée.

## 7.3 Articles administratifs

`GET /api/v1/admin/articles`

Permission : `articles.read`

Permet de consulter les articles administratifs, y compris les brouillons autorisés.

Filtres :

- Statut.
- Auteur.
- Catégorie.
- Date.
- Recherche.

## 7.4 Création

`POST /api/v1/admin/articles`

Permission : `articles.create`

Payload :

```json
{
  "title": "Titre de l'article",
  "slug": "titre-de-larticle",
  "excerpt": "Résumé",
  "content": [],
  "categoryId": "uuid",
  "tagIds": ["uuid"],
  "featuredMediaId": "uuid"
}
```

Règles :

- Le titre est obligatoire.
- Le contenu doit respecter le format éditorial défini.
- Le slug doit être unique.
- La catégorie doit exister et être active.
- Le média doit être accessible à l'utilisateur.
- L'article est créé en statut `DRAFT`.

Réponse : `201 Created`.

## 7.5 Modification

`PATCH /api/v1/admin/articles/:id`

Permission : `articles.update.own` ou `articles.update.any`.

Payload partiel :

```json
{
  "title": "Nouveau titre",
  "excerpt": "Nouveau résumé"
}
```

Règles :

- Vérifier les droits sur l'article.
- Contrôler les transitions de statut.
- Enregistrer une révision lorsque nécessaire.
- Refuser les modifications incompatibles avec une validation en cours.

## 7.6 Soumission

`POST /api/v1/admin/articles/:id/submit`

Permission : `articles.submit`

Payload :

```json
{
  "note": "Article prêt pour validation"
}
```

Règles :

- L'article doit être un brouillon ou un article en correction.
- Les champs obligatoires doivent être renseignés.
- La transition vers `SUBMITTED` doit être autorisée.
- L'événement doit être journalisé.
- Une notification doit être créée pour l'équipe éditoriale.

## 7.7 Approbation

`POST /api/v1/admin/articles/:id/approve`

Permission : `articles.approve`

Payload :

```json
{
  "comment": "Article validé"
}
```

Règles :

- Vérifier le statut actuel.
- Vérifier les droits.
- Enregistrer la décision éditoriale.
- Conserver l'historique.
- Passer l'article en statut `APPROVED`.

## 7.8 Demande de correction

`POST /api/v1/admin/articles/:id/request-changes`

Permission : `articles.approve`

Payload :

```json
{
  "comment": "Merci de compléter les informations de la deuxième section."
}
```

Le commentaire est obligatoire.

L'article passe en statut `CHANGES_REQUESTED`.

## 7.9 Publication

`POST /api/v1/admin/articles/:id/publish`

Permission : `articles.publish`

Payload :

```json
{
  "publishedAt": "2026-12-25T12:00:00.000Z"
}
```

Règles :

- L'article doit être approuvé.
- Les champs obligatoires doivent être présents.
- La publication doit être atomique avec l'enregistrement de l'historique.
- Les caches concernés doivent être invalidés.
- L'événement de publication doit être enregistré.

## 7.10 Programmation

`POST /api/v1/admin/articles/:id/schedule`

Permission : `articles.publish`

Payload :

```json
{
  "scheduledAt": "2026-12-26T08:00:00.000Z"
}
```

Règles :

- L'article doit être approuvé.
- La date doit être valide.
- L'article passe en statut `SCHEDULED`.
- Le système doit empêcher une double publication.

## 7.11 Archivage

`POST /api/v1/admin/articles/:id/archive`

Permission : `articles.publish`

L'archivage conserve l'historique éditorial et les révisions.

# 8. Module Catégories

## 8.1 Liste publique

`GET /api/v1/categories`

Retourne uniquement les catégories actives destinées à la navigation publique.

## 8.2 Détail public

`GET /api/v1/categories/:slug`

Retourne les informations publiques d'une catégorie.

## 8.3 Gestion administrative

| Méthode | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/categories` | `categories.read` |
| POST | `/api/v1/admin/categories` | `categories.manage` |
| PATCH | `/api/v1/admin/categories/:id` | `categories.manage` |
| DELETE | `/api/v1/admin/categories/:id` | `categories.manage` |

Payload de création :

```json
{
  "name": "Économie",
  "slug": "economie",
  "description": "Actualités économiques"
}
```

Une catégorie associée à des articles ne doit pas être supprimée sans traitement explicite de ses associations.

# 9. Module Commentaires

## 9.1 Soumission publique

`POST /api/v1/comments`

Aucune session obligatoire.

Payload :

```json
{
  "articleId": "uuid",
  "name": "Nom public",
  "email": "lecteur@example.com",
  "content": "Mon commentaire"
}
```

Règles :

- Valider le format de l'adresse e-mail.
- Limiter la taille du message.
- Appliquer une protection anti-spam.
- Enregistrer le commentaire en statut `PENDING`.
- Ne pas publier automatiquement.
- Ne jamais retourner l'adresse e-mail dans les réponses publiques.

Réponse :

```json
{
  "success": true,
  "message": "Votre commentaire a été envoyé et sera examiné avant publication."
}
```

## 9.2 Liste publique

`GET /api/v1/articles/:id/comments`

Retourne uniquement les commentaires approuvés.

## 9.3 Modération

| Méthode | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/comments` | `comments.read` |
| POST | `/api/v1/admin/comments/:id/approve` | `comments.moderate` |
| POST | `/api/v1/admin/comments/:id/reject` | `comments.moderate` |
| POST | `/api/v1/admin/comments/:id/report` | `comments.moderate` |

Une action de modération doit être enregistrée dans le journal d'audit.

# 10. Module Médias

## 10.1 Liste administrative

`GET /api/v1/admin/media`

Permission : `media.read`

Paramètres :

- `page`
- `limit`
- `q`
- `type`

## 10.2 Création d'une demande d'upload

`POST /api/v1/admin/media/upload-url`

Permission : `media.create`

Payload :

```json
{
  "filename": "reportage.jpg",
  "contentType": "image/jpeg",
  "size": 2048000
}
```

Réponse :

```json
{
  "success": true,
  "data": {
    "uploadUrl": "https://storage.example.com/signed-upload",
    "mediaKey": "media/generated-id.jpg",
    "expiresAt": "2026-12-25T12:15:00.000Z"
  }
}
```

L'URL signée est temporaire et limitée à l'opération autorisée.

## 10.3 Confirmation d'upload

`POST /api/v1/admin/media/confirm-upload`

Payload :

```json
{
  "mediaKey": "media/generated-id.jpg",
  "filename": "reportage.jpg",
  "contentType": "image/jpeg",
  "size": 2048000,
  "alt": "Description de l'image"
}
```

Le serveur doit vérifier que le fichier existe réellement dans le stockage et que ses caractéristiques correspondent aux valeurs attendues.

## 10.4 Modification

`PATCH /api/v1/admin/media/:id`

Permet de modifier les métadonnées autorisées.

## 10.5 Suppression

`DELETE /api/v1/admin/media/:id`

La suppression doit être refusée si le média est encore utilisé, sauf procédure explicite de remplacement ou de détachement.

# 11. Module Utilisateurs

Toutes les opérations nécessitent une session administrateur et la permission correspondante.

| Méthode | Endpoint | Usage |
|---|---|---|
| GET | `/api/v1/admin/users` | Liste |
| GET | `/api/v1/admin/users/:id` | Détail |
| POST | `/api/v1/admin/users/invitations` | Invitation |
| PATCH | `/api/v1/admin/users/:id` | Modification |
| POST | `/api/v1/admin/users/:id/disable` | Désactivation |
| POST | `/api/v1/admin/users/:id/enable` | Réactivation |

Payload d'invitation :

```json
{
  "email": "journaliste@example.com",
  "name": "Nom du journaliste",
  "role": "JOURNALIST"
}
```

Règles :

- Vérifier l'unicité du compte.
- Valider le rôle.
- Envoyer une invitation sécurisée.
- Enregistrer l'auteur de l'invitation.
- Ne jamais retourner les secrets d'authentification.

# 12. Module Publicité

## 12.1 Annonceurs

| Méthode | Endpoint |
|---|---|
| GET | `/api/v1/admin/advertisers` |
| POST | `/api/v1/admin/advertisers` |
| PATCH | `/api/v1/admin/advertisers/:id` |
| DELETE | `/api/v1/admin/advertisers/:id` |

## 12.2 Campagnes

| Méthode | Endpoint |
|---|---|
| GET | `/api/v1/admin/campaigns` |
| POST | `/api/v1/admin/campaigns` |
| GET | `/api/v1/admin/campaigns/:id` |
| PATCH | `/api/v1/admin/campaigns/:id` |
| POST | `/api/v1/admin/campaigns/:id/activate` |
| POST | `/api/v1/admin/campaigns/:id/pause` |
| POST | `/api/v1/admin/campaigns/:id/complete` |

Payload de création :

```json
{
  "name": "Campagne GSM décembre",
  "advertiserId": "uuid",
  "startsAt": "2026-12-25T00:00:00.000Z",
  "endsAt": "2027-01-25T23:59:59.000Z",
  "placementIds": ["uuid"],
  "creativeMediaId": "uuid",
  "targetUrl": "https://advertiser.example"
}
```

Règles :

- Vérifier l'annonceur.
- Vérifier les dates.
- Vérifier les emplacements.
- Vérifier le média publicitaire.
- Contrôler les permissions.
- Enregistrer les modifications.

## 12.3 Diffusion publique

`GET /api/v1/advertisements`

Paramètres :

```text
?placement=HOME_TOP
```

Le serveur retourne uniquement les campagnes éligibles à l'affichage.

## 12.4 Suivi des événements

`POST /api/v1/advertisements/:id/impression`

`POST /api/v1/advertisements/:id/click`

Les événements doivent être validés, protégés contre les abus et enregistrés sans exposer d'informations personnelles inutiles.

# 13. Module Recherche

`GET /api/v1/search`

Paramètres :

| Paramètre | Type |
|---|---|
| `q` | string |
| `page` | number |
| `limit` | number |
| `category` | string |

Règles :

- La recherche publique ne retourne que les contenus publiés.
- La requête doit être limitée en longueur.
- Les résultats sont paginés.
- Les entrées sont validées.
- Les requêtes coûteuses sont limitées.

# 14. Module Journalistes

## 14.1 Liste publique

`GET /api/v1/journalists`

Retourne les profils journalistes publiables.

## 14.2 Détail

`GET /api/v1/journalists/:slug`

Retourne le profil public et les articles publiés associés.

## 14.3 Gestion administrative

| Méthode | Endpoint |
|---|---|
| GET | `/api/v1/admin/journalists` |
| POST | `/api/v1/admin/journalists` |
| PATCH | `/api/v1/admin/journalists/:id` |

Les données privées des comptes utilisateurs ne doivent jamais être exposées dans les profils publics.

# 15. Module Notifications

## 15.1 Liste

`GET /api/v1/admin/notifications`

Retourne les notifications de l'utilisateur connecté.

## 15.2 Marquer comme lue

`POST /api/v1/admin/notifications/:id/read`

## 15.3 Tout marquer comme lu

`POST /api/v1/admin/notifications/read-all`

Un utilisateur ne peut consulter ou modifier que ses propres notifications.

# 16. Module Analytics

## 16.1 Tableau de bord

`GET /api/v1/admin/analytics/overview`

Permission : `analytics.read`

## 16.2 Articles populaires

`GET /api/v1/admin/analytics/articles`

Paramètres :

```text
?from=2026-12-01&to=2026-12-25
```

## 16.3 Campagnes

`GET /api/v1/admin/analytics/advertising`

Retourne les données disponibles sur les impressions et clics.

## 16.4 Activité éditoriale

`GET /api/v1/admin/analytics/editorial`

Les résultats doivent être calculés à partir de données réelles.

# 17. Module Paramètres

| Méthode | Endpoint | Permission |
|---|---|---|
| GET | `/api/v1/admin/settings` | `settings.read` |
| PATCH | `/api/v1/admin/settings` | `settings.manage` |

Paramètres possibles :

- Nom du média.
- Description.
- Logo.
- Coordonnées.
- Réseaux sociaux.
- SEO global.
- Paramètres de commentaires.
- Configuration de certains emplacements publicitaires.

Les secrets ne doivent jamais être retournés dans les réponses de consultation.

# 18. Tâches internes

Les tâches techniques ne sont pas des endpoints publics.

Elles doivent être protégées par une authentification technique.

## 18.1 Publication programmée

`POST /api/v1/internal/publish-scheduled`

Fonction :

- Identifier les articles approuvés dont la date est atteinte.
- Vérifier leur éligibilité.
- Publier les articles.
- Invalider les caches.
- Enregistrer les événements.
- Créer les notifications nécessaires.

La tâche doit être idempotente.

## 18.2 Traitement Outbox

`POST /api/v1/internal/process-outbox`

Fonction :

- Identifier les événements en attente.
- Envoyer les e-mails.
- Mettre à jour les statuts.
- Programmer les nouvelles tentatives.
- Éviter les doubles traitements.

## 18.3 Sécurité

Les endpoints internes doivent :

- Refuser les requêtes sans secret valide.
- Utiliser HTTPS.
- Limiter les accès réseau lorsque possible.
- Être journalisés.
- Ne pas exposer de détails internes.

# 19. Validation des données

La validation doit être centralisée.

Une bibliothèque comme Zod peut être utilisée pour définir les schémas.

Exemple :

```typescript
import { z } from "zod";

export const createArticleSchema = z.object({
  title: z.string().trim().min(5).max(180),
  slug: z.string().trim().min(3).max(200),
  excerpt: z.string().max(500).optional(),
  categoryId: z.string().uuid(),
  tagIds: z.array(z.string().uuid()).max(20).default([]),
  featuredMediaId: z.string().uuid().nullable().optional()
});
```

Les limites sont des valeurs initiales à confirmer avec le modèle de données et les besoins éditoriaux.

Les validations doivent également vérifier les relations entre les ressources et les permissions de l'utilisateur.

# 20. Sécurité API

Mesures obligatoires :

- Authentification des endpoints privés.
- Autorisation côté serveur.
- Validation des entrées.
- Limitation de débit.
- Protection contre les injections.
- Protection contre les XSS.
- Contrôle des fichiers.
- Protection des tâches internes.
- Journalisation des opérations sensibles.
- Gestion sécurisée des erreurs.
- Politique CORS restrictive lorsque nécessaire.

Les endpoints publics de commentaires et de suivi publicitaire doivent bénéficier de protections anti-abus.

# 21. Idempotence et cohérence

Les opérations critiques doivent empêcher les doubles effets.

Cas prioritaires :

- Publication d'article.
- Traitement d'une tâche planifiée.
- Envoi d'une notification.
- Traitement d'un événement Outbox.
- Enregistrement d'un événement publicitaire.

Une clé d'idempotence peut être utilisée pour les opérations où le client risque de réessayer une requête après une erreur réseau.

Les transitions de statut doivent être vérifiées dans une transaction lorsque plusieurs écritures sont impliquées.

# 22. Versionnement et compatibilité

Le préfixe `/api/v1` identifie la première version du contrat.

Toute modification incompatible doit entraîner une nouvelle version ou une stratégie de transition documentée.

Les changements compatibles peuvent inclure :

- Ajout de champs optionnels.
- Ajout d'endpoints.
- Ajout de filtres facultatifs.

Les changements incompatibles incluent :

- Suppression de champs.
- Changement de type.
- Modification de la signification d'un champ.
- Modification du comportement d'un endpoint existant.

# 23. Documentation API

La documentation technique doit être maintenue à jour.

Format recommandé : OpenAPI 3.x.

Elle doit documenter :

- Endpoints.
- Méthodes.
- Paramètres.
- Schémas de requête.
- Schémas de réponse.
- Codes HTTP.
- Authentification.
- Permissions.
- Exemples.
- Erreurs.

La documentation OpenAPI doit être générée ou vérifiée à partir du contrat réellement implémenté.

# 24. Tests API

## 24.1 Tests fonctionnels

Tester :

- Consultation publique.
- Recherche.
- Création d'article.
- Modification.
- Soumission.
- Approbation.
- Demande de correction.
- Publication.
- Programmation.
- Archivage.
- Soumission et modération des commentaires.
- Upload de médias.
- Gestion des campagnes.

## 24.2 Tests de permissions

Vérifier :

- Accès sans session.
- Accès avec rôle insuffisant.
- Modification d'un article appartenant à un autre journaliste.
- Tentative de publication non autorisée.
- Accès à une notification appartenant à un autre utilisateur.
- Accès à des ressources internes.

## 24.3 Tests de validation

Tester :

- Champs obligatoires.
- UUID invalides.
- Slugs en conflit.
- Dates incorrectes.
- Types de fichiers interdits.
- Fichiers trop volumineux.
- Paramètres de pagination invalides.

## 24.4 Tests de sécurité

Prévoir des tests spécifiques pour :

- XSS.
- Injection.
- Abus de commentaires.
- Abus des endpoints publicitaires.
- Contournement des permissions.
- Réutilisation de clés d'idempotence.

# 25. Critères d'acceptation

L'API est considérée comme prête lorsque :

- [ ] Tous les endpoints sont documentés.
- [ ] Le préfixe `/api/v1` est appliqué.
- [ ] Les réponses suivent un format cohérent.
- [ ] Les erreurs utilisent les codes HTTP appropriés.
- [ ] La pagination est standardisée.
- [ ] Les données sont validées côté serveur.
- [ ] Les endpoints privés vérifient les sessions.
- [ ] Les permissions sont appliquées côté serveur.
- [ ] Les transitions éditoriales sont contrôlées.
- [ ] Les commentaires sont modérés avant publication.
- [ ] Les uploads sont sécurisés.
- [ ] Les tâches internes sont protégées.
- [ ] Les opérations critiques sont idempotentes.
- [ ] Les tests API et permissions sont automatisés.
- [ ] La documentation OpenAPI correspond au contrat réel.

---

**Fin du document 07 — API Specification GSM**