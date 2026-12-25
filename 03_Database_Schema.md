# DATABASE SCHEMA — Journal numérique GSM

**Projet :** Journal numérique GSM  
**Organisation :** Groupe Safen Médias  
**Version :** 1.0  
**Date :** Décembre 2026  
**Base de données :** PostgreSQL  
**ORM :** Prisma  
**Document parent :** `02_TAD_Architecture_Technique.md`

---

# 1. Objectif

Ce document définit le modèle de données relationnel du journal numérique GSM.

Il précise :

- Les entités métier.
- Les tables PostgreSQL.
- Les champs et leurs types.
- Les relations entre les tables.
- Les contraintes d'intégrité.
- Les index.
- Les règles de suppression.
- Les statuts métier.
- Les conventions de modélisation.
- Le schéma Prisma initial.

La base PostgreSQL constitue la source de vérité de toutes les données métier de GSM.

# 2. Principes de conception

Le modèle doit respecter les principes suivants :

1. Utiliser PostgreSQL comme base de données principale.
2. Utiliser Prisma comme ORM.
3. Appliquer les relations avec des clés étrangères.
4. Utiliser des UUID pour les identifiants principaux.
5. Utiliser des timestamps avec fuseau horaire.
6. Conserver les historiques éditoriaux.
7. Éviter les suppressions physiques de données importantes.
8. Séparer les données publiques des données privées.
9. Utiliser des index adaptés aux requêtes fréquentes.
10. Garantir l'intégrité des opérations sensibles.

## 2.1 Conventions

| Élément | Convention |
|---|---|
| Tables Prisma | PascalCase dans les modèles |
| Tables PostgreSQL | snake_case |
| Colonnes | camelCase dans Prisma |
| Identifiants | UUID |
| Dates | DateTime |
| Timestamps | TIMESTAMPTZ |
| Statuts | Enums |
| Suppression logique | deletedAt |
| Dates de création | createdAt |
| Dates de modification | updatedAt |

# 3. Vue globale des entités

Le système est organisé en domaines.

| Domaine | Entités |
|---|---|
| Authentification | User, Session, Account, Verification |
| Éditorial | Article, ArticleRevision, EditorialReview |
| Organisation | Category, Tag, ArticleTag |
| Médias | Media, ArticleMedia |
| Commentaires | Comment |
| Publicité | Advertiser, AdCampaign, AdPlacement, AdEvent |
| Notifications | Notification |
| Journalisation | AuditLog |
| Configuration | SiteSetting |
| Équipe rédactionnelle | JournalistProfile |

# 4. Architecture relationnelle

```mermaid
erDiagram
    USER ||--o{ ARTICLE : creates
    USER ||--o{ ARTICLE_REVISION : writes
    USER ||--o{ EDITORIAL_REVIEW : reviews
    USER ||--o{ COMMENT : moderates

    CATEGORY ||--o{ ARTICLE : contains
    ARTICLE ||--o{ ARTICLE_REVISION : has
    ARTICLE ||--o{ EDITORIAL_REVIEW : receives
    ARTICLE ||--o{ COMMENT : receives
    ARTICLE ||--o{ ARTICLE_MEDIA : uses
    MEDIA ||--o{ ARTICLE_MEDIA : linked

    ARTICLE ||--o{ ARTICLE_TAG : tagged
    TAG ||--o{ ARTICLE_TAG : assigned

    USER ||--o| JOURNALIST_PROFILE : owns

    ADVERTISER ||--o{ AD_CAMPAIGN : owns
    AD_CAMPAIGN ||--o{ AD_EVENT : generates
    AD_PLACEMENT ||--o{ AD_EVENT : receives

    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ AUDIT_LOG : performs
```

# 5. Authentification et utilisateurs

L'authentification repose sur Better Auth avec PostgreSQL et Prisma.

Les modèles d'authentification doivent respecter le schéma exigé par la version de Better Auth retenue.

## 5.1 User

Représente un membre du personnel GSM.

| Champ | Type | Description |
|---|---|---|
| id | UUID | Identifiant |
| name | String | Nom complet |
| email | String | Adresse email unique |
| emailVerified | Boolean | Email vérifié |
| image | String? | Photo de profil |
| role | UserRole | Rôle |
| status | UserStatus | Statut |
| createdAt | DateTime | Création |
| updatedAt | DateTime | Modification |

### Rôles

```text
ADMIN
EDITOR_IN_CHIEF
JOURNALIST
```

### Statuts

```text
ACTIVE
SUSPENDED
INVITED
```

## 5.2 Session

Stocke les sessions d'authentification.

| Champ | Type |
|---|---|
| id | UUID |
| userId | UUID |
| token | String unique |
| expiresAt | DateTime |
| ipAddress | String? |
| userAgent | String? |
| createdAt | DateTime |
| updatedAt | DateTime |

## 5.3 Account

Stocke les comptes associés aux mécanismes d'authentification.

| Champ | Type |
|---|---|
| id | UUID |
| userId | UUID |
| accountId | String |
| providerId | String |
| accessToken | String? |
| refreshToken | String? |
| password | String? |
| createdAt | DateTime |
| updatedAt | DateTime |

Les champs exacts doivent être alignés sur le schéma Better Auth généré.

## 5.4 Verification

Stocke les informations nécessaires aux vérifications d'identité et de compte.

| Champ | Type |
|---|---|
| id | UUID |
| identifier | String |
| value | String |
| expiresAt | DateTime |
| createdAt | DateTime |
| updatedAt | DateTime |

# 6. Organisation éditoriale

## 6.1 Category

Représente une catégorie du journal.

| Champ | Type | Description |
|---|---|---|
| id | UUID | Identifiant |
| name | String | Nom |
| slug | String unique | URL |
| description | String? | Description |
| imageUrl | String? | Image |
| isActive | Boolean | Disponibilité |
| position | Int | Ordre d'affichage |
| createdAt | DateTime | Création |
| updatedAt | DateTime | Modification |

Exemples :

- Politique
- Économie
- Société
- International
- Culture
- Sport
- Technologie
- Santé
- Environnement

Une catégorie ne peut pas être supprimée physiquement si elle contient des articles publiés.

## 6.2 Tag

Représente un mot-clé associé aux articles.

| Champ | Type |
|---|---|
| id | UUID |
| name | String unique |
| slug | String unique |
| createdAt | DateTime |

## 6.3 ArticleTag

Table de liaison entre les articles et les tags.

| Champ | Type |
|---|---|
| articleId | UUID |
| tagId | UUID |

Contrainte :

```text
UNIQUE(articleId, tagId)
```

# 7. Gestion des articles

## 7.1 Article

Table centrale du système éditorial.

| Champ | Type | Description |
|---|---|---|
| id | UUID | Identifiant |
| title | String | Titre |
| slug | String unique | URL |
| excerpt | String? | Résumé |
| content | Json | Contenu structuré |
| status | ArticleStatus | Statut |
| authorId | UUID | Auteur |
| categoryId | UUID | Catégorie |
| featuredImageId | UUID? | Image principale |
| seoTitle | String? | Titre SEO |
| seoDescription | String? | Description SEO |
| publishedAt | DateTime? | Date de publication |
| scheduledAt | DateTime? | Publication programmée |
| isFeatured | Boolean | Mise en avant |
| viewCount | Int | Nombre de consultations |
| deletedAt | DateTime? | Suppression logique |
| createdAt | DateTime | Création |
| updatedAt | DateTime | Modification |

### Statuts

```text
DRAFT
SUBMITTED
CHANGES_REQUESTED
APPROVED
SCHEDULED
PUBLISHED
ARCHIVED
```

### Règles métier

- Chaque article possède un auteur.
- Chaque article appartient à une catégorie.
- Le slug doit être unique.
- Un article publié doit avoir une date de publication.
- Un article programmé doit avoir une date programmée.
- Un article supprimé logiquement ne doit plus être visible publiquement.
- Un article ne peut pas être publié sans validation éditoriale.

## 7.2 ArticleRevision

Conserve les versions successives d'un article.

| Champ | Type |
|---|---|
| id | UUID |
| articleId | UUID |
| editorId | UUID |
| title | String |
| excerpt | String? |
| content | Json |
| revisionNumber | Int |
| createdAt | DateTime |

Contrainte :

```text
UNIQUE(articleId, revisionNumber)
```

Chaque sauvegarde significative peut créer une nouvelle révision.

Les révisions doivent être conservées pour permettre de retracer les modifications.

## 7.3 EditorialReview

Conserve les décisions éditoriales.

| Champ | Type |
|---|---|
| id | UUID |
| articleId | UUID |
| reviewerId | UUID |
| decision | ReviewDecision |
| comment | String? |
| createdAt | DateTime |

### Décisions

```text
APPROVED
CHANGES_REQUESTED
REJECTED
```

Une décision doit toujours être associée à un utilisateur autorisé.

# 8. Gestion des médias

## 8.1 Media

Stocke les métadonnées des fichiers.

Les fichiers eux-mêmes sont conservés dans un stockage compatible S3.

| Champ | Type |
|---|---|
| id | UUID |
| originalName | String |
| storageKey | String unique |
| mimeType | String |
| size | BigInt |
| width | Int? |
| height | Int? |
| altText | String? |
| caption | String? |
| uploadedById | UUID |
| createdAt | DateTime |

## 8.2 ArticleMedia

Table de liaison entre les articles et les médias.

| Champ | Type |
|---|---|
| id | UUID |
| articleId | UUID |
| mediaId | UUID |
| position | Int |
| createdAt | DateTime |

Contraintes :

```text
UNIQUE(articleId, mediaId)
INDEX(articleId, position)
```

# 9. Commentaires

## 9.1 Comment

Stocke les commentaires soumis par les lecteurs.

| Champ | Type |
|---|---|
| id | UUID |
| articleId | UUID |
| authorName | String |
| authorEmail | String? |
| content | String |
| status | CommentStatus |
| moderatedById | UUID? |
| moderatedAt | DateTime? |
| moderationReason | String? |
| parentId | UUID? |
| ipHash | String? |
| createdAt | DateTime |
| updatedAt | DateTime |

### Statuts

```text
PENDING
APPROVED
REJECTED
SPAM
```

### Règles

- Un commentaire est `PENDING` par défaut.
- Seuls les commentaires `APPROVED` sont publics.
- L'email du lecteur n'est jamais affiché.
- Les commentaires peuvent être signalés.
- La modération doit être auditée.
- Le nombre de réponses imbriquées doit être limité.

# 10. Publicités

## 10.1 Advertiser

Représente un annonceur.

| Champ | Type |
|---|---|
| id | UUID |
| name | String |
| contactName | String? |
| email | String? |
| phone | String? |
| company | String? |
| createdAt | DateTime |
| updatedAt | DateTime |

## 10.2 AdCampaign

Représente une campagne publicitaire.

| Champ | Type |
|---|---|
| id | UUID |
| advertiserId | UUID |
| name | String |
| imageUrl | String? |
| destinationUrl | String |
| status | AdCampaignStatus |
| startsAt | DateTime |
| endsAt | DateTime |
| createdAt | DateTime |
| updatedAt | DateTime |

### Statuts

```text
DRAFT
ACTIVE
PAUSED
COMPLETED
```

## 10.3 AdPlacement

Représente un emplacement publicitaire du site.

| Champ | Type |
|---|---|
| id | UUID |
| code | String unique |
| name | String |
| description | String? |
| dimensions | String? |
| isActive | Boolean |
| createdAt | DateTime |

Exemples :

```text
HOME_HERO
HOME_BETWEEN_ARTICLES
ARTICLE_TOP
ARTICLE_SIDEBAR
ARTICLE_BOTTOM
FOOTER_BANNER
```

## 10.4 AdEvent

Enregistre les impressions et les clics.

| Champ | Type |
|---|---|
| id | UUID |
| campaignId | UUID |
| placementId | UUID |
| eventType | AdEventType |
| pagePath | String? |
| visitorHash | String? |
| createdAt | DateTime |

### Types

```text
IMPRESSION
CLICK
```

Les données doivent être protégées contre les abus et ne doivent pas stocker inutilement des informations personnelles.

# 11. Notifications

## 11.1 Notification

Stocke les notifications internes destinées au personnel.

| Champ | Type |
|---|---|
| id | UUID |
| userId | UUID |
| title | String |
| message | String |
| type | NotificationType |
| resourceType | String? |
| resourceId | UUID? |
| isRead | Boolean |
| createdAt | DateTime |

Types possibles :

```text
ARTICLE_SUBMITTED
ARTICLE_APPROVED
ARTICLE_CHANGES_REQUESTED
ARTICLE_PUBLISHED
COMMENT_PENDING
SYSTEM
```

# 12. Journal d'audit

## 12.1 AuditLog

Conserve les opérations importantes réalisées dans le système.

| Champ | Type |
|---|---|
| id | UUID |
| userId | UUID? |
| action | String |
| entityType | String |
| entityId | UUID? |
| metadata | Json? |
| ipHash | String? |
| createdAt | DateTime |

Actions à journaliser :

- Création d'utilisateur.
- Modification de rôle.
- Désactivation de compte.
- Soumission d'article.
- Approbation d'article.
- Publication.
- Dépublication.
- Modération de commentaire.
- Création de campagne.
- Modification des paramètres.

Les logs d'audit ne doivent pas être modifiables par les utilisateurs ordinaires.

# 13. Paramètres du site

## 13.1 SiteSetting

Stocke les paramètres administrables du journal.

| Champ | Type |
|---|---|
| id | UUID |
| key | String unique |
| value | Json |
| description | String? |
| updatedById | UUID? |
| updatedAt | DateTime |

Exemples :

```text
SITE_NAME
SITE_DESCRIPTION
SITE_LOGO
SITE_FAVICON
CONTACT_EMAIL
CONTACT_PHONE
SOCIAL_LINKS
SEO_DEFAULTS
COMMENT_SETTINGS
AD_SETTINGS
```

# 14. Profil journaliste

## 14.1 JournalistProfile

Stocke les informations publiques des journalistes.

| Champ | Type |
|---|---|
| id | UUID |
| userId | UUID unique |
| slug | String unique |
| biography | String? |
| photoUrl | String? |
| isPublic | Boolean |
| createdAt | DateTime |
| updatedAt | DateTime |

Un profil journaliste est lié à un compte utilisateur.

Les informations privées du compte ne doivent jamais être exposées sur le site public.

# 15. Relations et suppressions

Les règles de suppression doivent protéger l'historique éditorial.

| Relation | Comportement |
|---|---|
| User → Article | Restrict |
| Article → Revision | Cascade uniquement après procédure autorisée |
| Article → Review | Restrict ou conservation historique |
| Category → Article | Restrict |
| Article → Comment | Conservation ou suppression contrôlée |
| Media → ArticleMedia | Restrict si utilisé |
| Advertiser → Campaign | Restrict |
| Campaign → AdEvent | Conservation historique |
| User → AuditLog | SetNull ou conservation indépendante |

Les suppressions logiques sont préférées pour les contenus éditoriaux.

# 16. Index PostgreSQL

Les index suivants sont nécessaires pour les requêtes principales.

## Users

```sql
CREATE UNIQUE INDEX users_email_idx ON users(email);
CREATE INDEX users_role_idx ON users(role);
CREATE INDEX users_status_idx ON users(status);
```

## Articles

```sql
CREATE UNIQUE INDEX articles_slug_idx ON articles(slug);
CREATE INDEX articles_status_published_idx
ON articles(status, published_at DESC);

CREATE INDEX articles_category_status_idx
ON articles(category_id, status);

CREATE INDEX articles_author_idx
ON articles(author_id);

CREATE INDEX articles_scheduled_idx
ON articles(scheduled_at)
WHERE status = 'SCHEDULED';
```

## Comments

```sql
CREATE INDEX comments_article_status_idx
ON comments(article_id, status, created_at DESC);
```

## Advertisements

```sql
CREATE INDEX campaigns_status_dates_idx
ON ad_campaigns(status, starts_at, ends_at);

CREATE INDEX ad_events_campaign_idx
ON ad_events(campaign_id, created_at DESC);
```

## Notifications

```sql
CREATE INDEX notifications_user_read_idx
ON notifications(user_id, is_read, created_at DESC);
```

Les noms physiques des tables et colonnes devront être alignés sur les conventions Prisma définies dans le schéma final.

# 17. Recherche d'articles

Pour le MVP, la recherche peut s'appuyer sur la recherche textuelle native de PostgreSQL.

Champs concernés :

- title
- excerpt
- content

Le système doit privilégier les articles publiés et non supprimés.

Une évolution vers une recherche dédiée pourra être envisagée si le volume de contenu le justifie.

# 18. Schéma Prisma initial

Le schéma ci-dessous représente la structure conceptuelle de départ. Les champs d'authentification devront être ajustés au schéma généré par Better Auth avant les premières migrations.

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum UserRole {
  ADMIN
  EDITOR_IN_CHIEF
  JOURNALIST
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  INVITED
}

enum ArticleStatus {
  DRAFT
  SUBMITTED
  CHANGES_REQUESTED
  APPROVED
  SCHEDULED
  PUBLISHED
  ARCHIVED
}

enum ReviewDecision {
  APPROVED
  CHANGES_REQUESTED
  REJECTED
}

enum CommentStatus {
  PENDING
  APPROVED
  REJECTED
  SPAM
}

enum AdCampaignStatus {
  DRAFT
  ACTIVE
  PAUSED
  COMPLETED
}

enum AdEventType {
  IMPRESSION
  CLICK
}

enum NotificationType {
  ARTICLE_SUBMITTED
  ARTICLE_APPROVED
  ARTICLE_CHANGES_REQUESTED
  ARTICLE_PUBLISHED
  COMMENT_PENDING
  SYSTEM
}

model User {
  id            String     @id @default(uuid()) @db.Uuid
  name          String
  email         String     @unique
  emailVerified Boolean    @default(false)
  image         String?
  role          UserRole   @default(JOURNALIST)
  status        UserStatus @default(INVITED)

  articles      Article[]
  revisions     ArticleRevision[]
  reviews       EditorialReview[]
  notifications Notification[]
  auditLogs     AuditLog[]
  journalistProfile JournalistProfile?

  createdAt     DateTime   @default(now()) @db.Timestamptz
  updatedAt     DateTime   @updatedAt @db.Timestamptz

  @@map("users")
}

model Category {
  id          String    @id @default(uuid()) @db.Uuid
  name        String
  slug        String    @unique
  description String?
  imageUrl    String?
  isActive    Boolean   @default(true)
  position    Int       @default(0)

  articles    Article[]

  createdAt   DateTime  @default(now()) @db.Timestamptz
  updatedAt   DateTime  @updatedAt @db.Timestamptz

  @@map("categories")
}

model Article {
  id              String        @id @default(uuid()) @db.Uuid
  title           String
  slug            String        @unique
  excerpt         String?
  content         Json
  status          ArticleStatus @default(DRAFT)

  authorId        String        @db.Uuid
  categoryId      String        @db.Uuid

  featuredImageId String?       @db.Uuid
  seoTitle        String?
  seoDescription  String?

  publishedAt     DateTime?     @db.Timestamptz
  scheduledAt     DateTime?     @db.Timestamptz

  isFeatured      Boolean       @default(false)
  viewCount       Int           @default(0)

  deletedAt       DateTime?     @db.Timestamptz

  author          User          @relation(fields: [authorId], references: [id], onDelete: Restrict)
  category        Category      @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  revisions       ArticleRevision[]
  reviews         EditorialReview[]
  comments        Comment[]
  tags            ArticleTag[]
  media           ArticleMedia[]

  createdAt       DateTime      @default(now()) @db.Timestamptz
  updatedAt       DateTime      @updatedAt @db.Timestamptz

  @@index([status, publishedAt])
  @@index([categoryId, status])
  @@index([authorId])
  @@map("articles")
}

model ArticleRevision {
  id             String   @id @default(uuid()) @db.Uuid
  articleId      String   @db.Uuid
  editorId       String   @db.Uuid
  title          String
  excerpt        String?
  content        Json
  revisionNumber Int

  article        Article  @relation(fields: [articleId], references: [id], onDelete: Restrict)
  editor         User     @relation(fields: [editorId], references: [id], onDelete: Restrict)

  createdAt      DateTime @default(now()) @db.Timestamptz

  @@unique([articleId, revisionNumber])
  @@map("article_revisions")
}

model EditorialReview {
  id         String         @id @default(uuid()) @db.Uuid
  articleId  String         @db.Uuid
  reviewerId String         @db.Uuid
  decision   ReviewDecision
  comment    String?

  article    Article        @relation(fields: [articleId], references: [id], onDelete: Restrict)
  reviewer   User           @relation(fields: [reviewerId], references: [id], onDelete: Restrict)

  createdAt  DateTime       @default(now()) @db.Timestamptz

  @@index([articleId, createdAt])
  @@map("editorial_reviews")
}

model Tag {
  id        String       @id @default(uuid()) @db.Uuid
  name      String       @unique
  slug      String       @unique
  articles  ArticleTag[]

  createdAt DateTime     @default(now()) @db.Timestamptz

  @@map("tags")
}

model ArticleTag {
  articleId String  @db.Uuid
  tagId     String  @db.Uuid

  article   Article @relation(fields: [articleId], references: [id], onDelete: Cascade)
  tag       Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([articleId, tagId])
  @@map("article_tags")
}

model Media {
  id           String         @id @default(uuid()) @db.Uuid
  originalName String
  storageKey   String         @unique
  mimeType     String
  size         BigInt
  width        Int?
  height       Int?
  altText      String?
  caption      String?
  uploadedById String         @db.Uuid

  articleLinks ArticleMedia[]

  createdAt    DateTime       @default(now()) @db.Timestamptz

  @@index([uploadedById])
  @@map("media")
}

model ArticleMedia {
  id        String   @id @default(uuid()) @db.Uuid
  articleId String   @db.Uuid
  mediaId   String   @db.Uuid
  position  Int      @default(0)

  article   Article  @relation(fields: [articleId], references: [id], onDelete: Cascade)
  media     Media    @relation(fields: [mediaId], references: [id], onDelete: Restrict)

  createdAt DateTime @default(now()) @db.Timestamptz

  @@unique([articleId, mediaId])
  @@index([articleId, position])
  @@map("article_media")
}

model Comment {
  id               String        @id @default(uuid()) @db.Uuid
  articleId        String        @db.Uuid
  authorName       String
  authorEmail      String?
  content          String
  status           CommentStatus @default(PENDING)

  moderatedById    String?       @db.Uuid
  moderatedAt      DateTime?     @db.Timestamptz
  moderationReason String?

  parentId         String?       @db.Uuid
  ipHash           String?

  article          Article       @relation(fields: [articleId], references: [id], onDelete: Restrict)
  parent           Comment?      @relation("CommentReplies", fields: [parentId], references: [id])
  replies          Comment[]     @relation("CommentReplies")

  createdAt        DateTime      @default(now()) @db.Timestamptz
  updatedAt        DateTime      @updatedAt @db.Timestamptz

  @@index([articleId, status, createdAt])
  @@map("comments")
}

model Advertiser {
  id          String       @id @default(uuid()) @db.Uuid
  name        String
  contactName String?
  email       String?
  phone       String?
  company     String?

  campaigns   AdCampaign[]

  createdAt   DateTime     @default(now()) @db.Timestamptz
  updatedAt   DateTime     @updatedAt @db.Timestamptz

  @@map("advertisers")
}

model AdCampaign {
  id              String           @id @default(uuid()) @db.Uuid
  advertiserId    String           @db.Uuid
  name            String
  imageUrl        String?
  destinationUrl  String
  status          AdCampaignStatus @default(DRAFT)
  startsAt        DateTime         @db.Timestamptz
  endsAt          DateTime         @db.Timestamptz

  advertiser      Advertiser       @relation(fields: [advertiserId], references: [id], onDelete: Restrict)
  events          AdEvent[]

  createdAt       DateTime         @default(now()) @db.Timestamptz
  updatedAt       DateTime         @updatedAt @db.Timestamptz

  @@index([status, startsAt, endsAt])
  @@map("ad_campaigns")
}

model AdPlacement {
  id          String     @id @default(uuid()) @db.Uuid
  code        String     @unique
  name        String
  description String?
  dimensions  String?
  isActive    Boolean    @default(true)

  events      AdEvent[]

  createdAt   DateTime   @default(now()) @db.Timestamptz

  @@map("ad_placements")
}

model AdEvent {
  id          String       @id @default(uuid()) @db.Uuid
  campaignId  String       @db.Uuid
  placementId String       @db.Uuid
  eventType   AdEventType
  pagePath    String?
  visitorHash String?

  campaign    AdCampaign   @relation(fields: [campaignId], references: [id], onDelete: Restrict)
  placement   AdPlacement  @relation(fields: [placementId], references: [id], onDelete: Restrict)

  createdAt   DateTime     @default(now()) @db.Timestamptz

  @@index([campaignId, createdAt])
  @@map("ad_events")
}

model Notification {
  id           String           @id @default(uuid()) @db.Uuid
  userId       String           @db.Uuid
  title        String
  message      String
  type         NotificationType
  resourceType String?
  resourceId   String?          @db.Uuid
  isRead       Boolean          @default(false)

  user         User             @relation(fields: [userId], references: [id], onDelete: Cascade)

  createdAt    DateTime         @default(now()) @db.Timestamptz

  @@index([userId, isRead, createdAt])
  @@map("notifications")
}

model AuditLog {
  id         String   @id @default(uuid()) @db.Uuid
  userId     String?  @db.Uuid
  action     String
  entityType String
  entityId   String?  @db.Uuid
  metadata   Json?
  ipHash     String?

  user       User?    @relation(fields: [userId], references: [id], onDelete: SetNull)

  createdAt  DateTime @default(now()) @db.Timestamptz

  @@index([userId, createdAt])
  @@index([entityType, entityId])
  @@map("audit_logs")
}

model SiteSetting {
  id          String   @id @default(uuid()) @db.Uuid
  key         String   @unique
  value       Json
  description String?
  updatedById String?  @db.Uuid

  updatedAt   DateTime @updatedAt @db.Timestamptz

  @@map("site_settings")
}

model JournalistProfile {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @unique @db.Uuid
  slug      String   @unique
  biography String?
  photoUrl  String?
  isPublic  Boolean  @default(true)

  user      User     @relation(fields: [userId], references: [id], onDelete: Restrict)

  createdAt DateTime @default(now()) @db.Timestamptz
  updatedAt DateTime @updatedAt @db.Timestamptz

  @@map("journalist_profiles")
}
```

# 19. Contraintes métier supplémentaires

Certaines règles ne peuvent pas être garanties uniquement par les types Prisma.

Elles doivent être appliquées dans les services métier et, lorsque pertinent, par des contraintes SQL.

## 19.1 Publication

- Un article ne peut être publié sans approbation.
- Un article publié doit posséder `publishedAt`.
- Un article programmé doit posséder `scheduledAt`.
- La publication doit être transactionnelle et idempotente.

## 19.2 Commentaires

- Les commentaires publics doivent avoir le statut `APPROVED`.
- Les commentaires en attente ne sont visibles que par les modérateurs.
- Les emails ne doivent jamais être exposés publiquement.

## 19.3 Publicités

- La date de fin doit être postérieure à la date de début.
- Une campagne suspendue ne doit jamais être diffusée.
- Les événements publicitaires doivent être associés à une campagne et à un emplacement existants.

## 19.4 Utilisateurs

- Un compte suspendu ne peut pas accéder au back-office.
- Un journaliste ne peut pas modifier les rôles.
- Les changements de permissions doivent être audités.

# 20. Stratégie de migration

Les migrations doivent être versionnées.

Processus :

1. Modifier le schéma Prisma.
2. Générer une migration.
3. Vérifier le SQL généré.
4. Appliquer la migration sur une base locale.
5. Exécuter les tests.
6. Vérifier la compatibilité avec les données existantes.
7. Sauvegarder avant une migration sensible.
8. Déployer uniquement après autorisation.

Commandes de développement :

```bash
npx prisma validate
npx prisma generate
npx prisma migrate dev --name initial_schema
```

Pour un déploiement contrôlé :

```bash
npx prisma migrate deploy
```

Ne jamais utiliser `prisma db push` comme stratégie de migration de production.

# 21. Données initiales (Seed)

Le système doit disposer de données initiales minimales :

## Catégories

- Politique
- Économie
- Société
- International
- Culture
- Sport
- Technologie
- Santé
- Environnement

## Emplacements publicitaires

- HOME_HERO
- HOME_BETWEEN_ARTICLES
- ARTICLE_TOP
- ARTICLE_SIDEBAR
- ARTICLE_BOTTOM
- FOOTER_BANNER

Les comptes administrateurs ne doivent pas être créés avec un mot de passe faible ou codé en dur.

La création du premier administrateur doit passer par une procédure sécurisée.

# 22. Critères de validation

Le schéma est validé lorsque :

- Toutes les entités principales sont représentées.
- Les relations sont cohérentes.
- Les clés étrangères sont définies.
- Les contraintes uniques sont présentes.
- Les index principaux sont définis.
- Les statuts correspondent au PRD.
- Les migrations s'exécutent correctement.
- Les modèles d'authentification correspondent à Better Auth.
- Les données sensibles sont correctement protégées.
- Les règles métier critiques sont testées.

# 23. Décisions techniques

| Sujet | Décision |
|---|---|
| Base de données | PostgreSQL |
| ORM | Prisma |
| Identifiants | UUID |
| Authentification | Better Auth |
| Stockage fichiers | S3-compatible |
| Historique éditorial | ArticleRevision |
| Audit | AuditLog |
| Recherche initiale | PostgreSQL |
| Suppression | Soft delete lorsque nécessaire |
| Migrations | Prisma Migrate |
| Convex | Exclu |

---

**Fin du document — Database Schema GSM v1.0**
