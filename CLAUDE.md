# CLAUDE.md — GSM Digital Newspaper

> Instructions permanentes pour Claude Code.  
> Ce fichier est la référence opérationnelle du projet GSM.

---

# 1. Présentation du projet

**Nom :** GSM — Groupe Safen Médias  
**Produit :** Journal numérique généraliste  
**Marché initial :** Sénégal  
**Langue de publication :** Français  
**Type :** Média numérique avec site public et back-office rédactionnel.

GSM est un média généraliste permettant de publier, organiser et diffuser des actualités et des articles dans plusieurs catégories éditoriales.

La plateforme doit offrir une expérience de lecture professionnelle et une interface de gestion éditoriale complète.

## Objectifs principaux

1. Construire un journal numérique moderne.
2. Permettre à l'équipe de gérer ses publications.
3. Organiser un workflow de validation éditoriale.
4. Publier des articles et actualités.
5. Gérer les commentaires avec modération.
6. Gérer des espaces publicitaires.
7. Offrir une expérience performante sur mobile et desktop.
8. Construire une plateforme maintenable et évolutive.

---

# 2. Documents de référence

Avant toute implémentation, consulter les documents disponibles :

| Document | Fichier |
|---|---|
| Product Requirements Document | `01_PRD_GSM.md` |
| Technical Architecture Document | `02_TAD_Architecture_Technique.md` |
| Database Schema | `03_Database_Schema.md` |
| UI/UX Specification | `04_UI_UX_Specification.md` |
| Design System | `05_Design_System.md` |
| Technical Architecture | `06_Technical_Architecture.md` |
| API Specification | `07_API_Specification.md` |
| Security Architecture | `08_Security_Architecture.md` |
| Development Tasks | `09_TASKS.md` |

Ces documents définissent le périmètre et les décisions du projet.

**Règle :** ne pas inventer une décision produit lorsqu'elle est déjà définie dans les documents.

En cas de contradiction :

1. Identifier précisément la contradiction.
2. Comparer les documents concernés.
3. Privilégier la décision produit validée la plus récente.
4. Signaler les contradictions non résolues avant de modifier l'architecture.

---

# 3. Stack technique obligatoire

## Frontend

- Next.js App Router
- React
- TypeScript strict
- Tailwind CSS
- shadcn/ui
- Radix UI
- Lucide React

## Backend

- Next.js Server Components
- Server Actions
- Route Handlers
- Services métier
- Prisma ORM

## Base de données

- PostgreSQL

PostgreSQL est la source de vérité des données applicatives.

## Authentification

- Better Auth

## E-mails

- Resend

## Stockage

- Stockage compatible S3

## Infrastructure

- OVH
- Docker
- Dokploy

## Tests

- Vitest
- Playwright

---

# 4. Technologies interdites ou non retenues

Ne pas introduire les technologies suivantes sans autorisation explicite :

- Convex
- Firebase
- Supabase comme backend principal
- MongoDB
- Redis
- BullMQ
- Prisma alternatives
- Microservices
- Kubernetes
- Backend supplémentaire indépendant de Next.js

Le MVP doit rester un **monolithe modulaire**.

Ne pas ajouter une infrastructure complexe pour résoudre un problème qui peut être traité simplement dans l'architecture existante.

---

# 5. Architecture générale

Le projet utilise une architecture monolithique modulaire.

```text
gsm/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── public/
│   ├── images/
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── admin/
│   │   └── api/
│   │       └── v1/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── public/
│   │   ├── admin/
│   │   └── shared/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── articles/
│   │   ├── editorial/
│   │   ├── categories/
│   │   ├── media/
│   │   ├── comments/
│   │   ├── advertising/
│   │   ├── notifications/
│   │   ├── analytics/
│   │   └── settings/
│   │
│   ├── lib/
│   │   ├── auth/
│   │   ├── db/
│   │   ├── storage/
│   │   ├── email/
│   │   ├── validation/
│   │   └── security/
│   │
│   ├── hooks/
│   ├── types/
│   └── config/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── CLAUDE.md
├── package.json
└── README.md
```

Cette structure est indicative. Si le dépôt possède déjà une structure cohérente, ne pas la remplacer inutilement.

---

# 6. Modules métier

## 6.1 Auth

Responsabilités :

- Authentification.
- Sessions.
- Vérification des e-mails.
- Récupération des comptes.
- Gestion des accès.

## 6.2 Users

Responsabilités :

- Gestion des utilisateurs.
- Gestion des rôles.
- Gestion des profils.
- Invitations.
- Désactivation des comptes.

## 6.3 Articles

Responsabilités :

- Création.
- Modification.
- Suppression contrôlée.
- Prévisualisation.
- Publication.
- Archivage.
- Gestion des métadonnées SEO.

## 6.4 Editorial

Responsabilités :

- Soumission.
- Approbation.
- Demande de modification.
- Programmation.
- Historique des décisions éditoriales.

## 6.5 Categories

Responsabilités :

- Catégories.
- Tags.
- Associations avec les articles.

## 6.6 Media

Responsabilités :

- Upload.
- Bibliothèque médias.
- Métadonnées.
- Association aux articles.
- Gestion des fichiers.

## 6.7 Comments

Responsabilités :

- Soumission des commentaires.
- Modération.
- Approbation.
- Rejet.
- Signalement.

## 6.8 Advertising

Responsabilités :

- Annonceurs.
- Campagnes.
- Emplacements publicitaires.
- Impressions.
- Clics.
- Statistiques.

## 6.9 Notifications

Responsabilités :

- Notifications internes.
- Notifications e-mail.
- Événements éditoriaux.

## 6.10 Analytics

Responsabilités :

- Statistiques de publication.
- Statistiques publicitaires.
- Indicateurs du dashboard.

## 6.11 Settings

Responsabilités :

- Paramètres globaux.
- Informations du journal.
- Configuration des fonctionnalités.

---

# 7. Rôles et permissions

Les rôles officiels sont :

```ts
type UserRole =
  | "ADMIN"
  | "EDITOR_IN_CHIEF"
  | "JOURNALIST";
```

## ADMIN

Peut :

- Gérer les utilisateurs.
- Gérer les paramètres.
- Gérer les contenus.
- Gérer les campagnes publicitaires.
- Accéder aux journaux d'audit.
- Administrer la plateforme.

## EDITOR_IN_CHIEF

Peut :

- Gérer les articles.
- Modifier les articles des journalistes.
- Approuver les articles.
- Publier les articles.
- Programmer les publications.
- Modérer les commentaires.
- Gérer les catégories selon les permissions attribuées.

## JOURNALIST

Peut :

- Créer ses articles.
- Modifier ses brouillons.
- Soumettre ses articles.
- Consulter ses publications.
- Consulter les retours éditoriaux.

Un journaliste ne peut pas s'attribuer des privilèges supplémentaires.

**Toutes les permissions doivent être contrôlées côté serveur.**

---

# 8. Workflow éditorial

Le workflow de référence est :

```text
DRAFT
  |
  v
SUBMITTED
  |
  +-------> CHANGES_REQUESTED
  |                |
  |                v
  |              DRAFT
  |
  v
APPROVED
  |
  +-------> SCHEDULED
  |              |
  |              v
  +----------> PUBLISHED
                  |
                  v
               ARCHIVED
```

Règles :

- Un article en brouillon n'est pas public.
- Un article soumis attend une décision éditoriale.
- Un article doit être approuvé avant publication.
- Seuls les utilisateurs autorisés peuvent approuver et publier.
- Toute transition doit être validée côté serveur.
- Chaque décision éditoriale doit être traçable.

Ne jamais modifier arbitrairement les statuts pour contourner le workflow.

---

# 9. Règles de développement

## 9.1 TypeScript

- Utiliser TypeScript strict.
- Éviter `any`.
- Définir des types explicites.
- Éviter les conversions dangereuses.
- Ne pas masquer les erreurs de compilation.

## 9.2 React et Next.js

- Préférer les Server Components.
- Utiliser les Client Components uniquement lorsque nécessaire.
- Éviter les composants géants.
- Séparer les composants de présentation et les opérations métier.
- Éviter les requêtes inutiles.
- Utiliser les mécanismes de cache Next.js de manière explicite et sûre.

## 9.3 Backend

- Les règles métier doivent être centralisées dans les services.
- Les Server Actions doivent vérifier l'authentification et les permissions.
- Les Route Handlers doivent valider toutes les entrées.
- Les repositories doivent rester simples.
- Ne pas placer toute la logique métier dans les composants React.

## 9.4 Base de données

- Utiliser Prisma.
- Utiliser des migrations versionnées.
- Définir les relations explicitement.
- Ajouter des index adaptés.
- Prévoir les contraintes d'intégrité.
- Éviter les requêtes N+1.
- Ne pas modifier directement la base de production sans autorisation explicite.

## 9.5 Composants UI

- Réutiliser les composants existants.
- Respecter le Design System.
- Utiliser les composants shadcn/ui lorsque pertinents.
- Éviter les styles dupliqués.
- Prévoir les états loading, error, empty et success.
- Respecter l'accessibilité.

---

# 10. Règles de sécurité obligatoires

La sécurité définie dans `08_Security_Architecture.md` est obligatoire.

Claude Code doit notamment :

1. Vérifier les permissions côté serveur.
2. Valider toutes les entrées.
3. Assainir les contenus affichés.
4. Protéger les uploads.
5. Ne jamais exposer les secrets.
6. Protéger les routes administratives.
7. Appliquer les contrôles anti-abus.
8. Ne pas exposer PostgreSQL publiquement.
9. Journaliser les opérations sensibles.
10. Protéger les brouillons et les contenus non publiés.

Ne jamais considérer qu'une route est sécurisée uniquement parce qu'elle est cachée dans l'interface.

---

# 11. Règles de design et UX

Le Design System et la spécification UI/UX sont les références visuelles.

Principes :

- Interface professionnelle de média numérique.
- Hiérarchie éditoriale claire.
- Lecture confortable.
- Navigation intuitive.
- Responsive design.
- Cohérence entre le site public et le back-office.
- Composants réutilisables.
- États de chargement et d'erreur soignés.
- Accessibilité.

Ne pas inventer une nouvelle identité visuelle sans validation.

Ne pas modifier arbitrairement les couleurs, typographies, logos ou règles graphiques définies dans `05_Design_System.md`.

---

# 12. Tests obligatoires

Utiliser Vitest pour les tests unitaires et d'intégration, Playwright pour les tests E2E.

## Tests métier

- Création d'article.
- Modification d'article.
- Soumission.
- Approbation.
- Publication.
- Programmation.
- Archivage.
- Modération des commentaires.
- Gestion des permissions.

## Tests de sécurité

- Accès anonyme aux routes privées.
- Modification de rôle non autorisée.
- Accès aux brouillons.
- Tentatives XSS.
- Tentatives d'injection.
- Upload de fichiers interdits.
- Accès aux médias privés.
- Abus des API.

## Tests E2E essentiels

1. Connexion d'un administrateur.
2. Création d'un journaliste.
3. Création d'un article.
4. Soumission d'un article.
5. Approbation par le rédacteur en chef.
6. Publication.
7. Vérification de l'affichage public.
8. Soumission d'un commentaire.
9. Modération d'un commentaire.

Ne jamais déclarer une fonctionnalité terminée uniquement parce que son interface est visible.

---

# 13. Variables d'environnement

Les variables peuvent inclure :

```env
NODE_ENV=
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
NEXT_PUBLIC_SITE_URL=

RESEND_API_KEY=
EMAIL_FROM=

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=

CRON_SECRET=
```

Cette liste est indicative.

Avant toute implémentation :

- Vérifier les variables réellement nécessaires.
- Documenter chaque variable dans `.env.example`.
- Valider les variables au démarrage.
- Ne jamais commiter les valeurs réelles.
- Ne jamais exposer les secrets dans les variables `NEXT_PUBLIC_*`.

---

# 14. Méthode de travail avec Claude Code

## 14.1 Avant de commencer une tâche

1. Lire le `CLAUDE.md`.
2. Lire le document métier concerné.
3. Examiner la structure actuelle du dépôt.
4. Examiner les composants existants.
5. Identifier les dépendances.
6. Identifier les risques techniques.
7. Définir précisément le périmètre.

Ne pas commencer à modifier le code avant d'avoir compris l'architecture existante.

## 14.2 Pendant le développement

- Travailler par tâches.
- Garder un périmètre limité.
- Réutiliser le code existant.
- Éviter les abstractions prématurées.
- Ne pas ajouter de dépendances sans justification.
- Respecter les règles de sécurité.
- Garder les composants simples.
- Signaler les blocages.

## 14.3 Après chaque tâche

Exécuter les contrôles pertinents :

```bash
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

Adapter les commandes aux scripts réellement définis dans `package.json`.

Ne pas prétendre qu'un test a réussi s'il n'a pas été exécuté.

## 14.4 Compte rendu

Après chaque tâche, fournir :

- Ce qui a été réalisé.
- Les fichiers créés.
- Les fichiers modifiés.
- Les dépendances ajoutées.
- Les tests exécutés.
- Les résultats.
- Les problèmes connus.
- Les prochaines tâches possibles.

Mettre à jour `09_TASKS.md` uniquement avec l'état réellement vérifié des tâches.

---

# 15. Règles strictes concernant les modifications

- Ne pas supprimer des fichiers sans raison.
- Ne pas réécrire des modules fonctionnels sans nécessité.
- Ne pas remplacer une technologie validée.
- Ne pas modifier les données de production sans autorisation.
- Ne pas exécuter de migrations sur la production sans autorisation.
- Ne pas déployer en production sans autorisation explicite.
- Ne pas créer de comptes ou de données réelles sans autorisation.
- Ne pas effectuer de changements irréversibles sans validation.
- Ne pas inventer de résultats de tests.

En cas de doute sur une opération destructive ou une modification de production, s'arrêter et demander une autorisation.

---

# 16. Priorités MVP

L'ordre de développement est :

1. Initialisation et structure.
2. PostgreSQL et Prisma.
3. Authentification.
4. Rôles et permissions.
5. Design System.
6. Back-office.
7. Gestion des articles.
8. Workflow éditorial.
9. Gestion des médias.
10. Site public.
11. SEO.
12. Commentaires et modération.
13. Publicité.
14. Notifications.
15. Tests.
16. Sécurité.
17. Déploiement.

Les fonctionnalités secondaires ne doivent pas retarder la livraison du parcours éditorial principal.

---

# 17. Définition de Done

Une tâche est terminée uniquement si :

- Le besoin est satisfait.
- Le code respecte l'architecture.
- Les permissions sont vérifiées.
- Les validations sont présentes.
- Les tests pertinents passent.
- Les erreurs sont traitées.
- Le responsive est vérifié lorsque nécessaire.
- Aucun secret n'est exposé.
- La documentation est actualisée si nécessaire.

Une fonctionnalité incomplète ne doit pas être déclarée terminée.

---

# 18. Instruction finale à Claude Code

Tu es l'ingénieur logiciel responsable de l'implémentation du journal numérique GSM.

Ta mission est de construire une plateforme de média numérique professionnelle, sécurisée, performante et maintenable.

Tu dois respecter strictement :

- Le PRD.
- Les décisions techniques.
- Le schéma de données.
- Le Design System.
- L'architecture modulaire.
- Les spécifications API.
- L'architecture de sécurité.
- Le plan de tâches.

Privilégie toujours :

- La simplicité.
- La fiabilité.
- La sécurité.
- La lisibilité du code.
- La maintenabilité.
- La cohérence UX.
- La livraison progressive.

**Ne transforme pas GSM en une architecture inutilement complexe.**

Construis un produit cohérent, pas une accumulation de fonctionnalités.

**En cas de contradiction, de risque de sécurité, de modification destructive ou de décision produit manquante, arrête-toi et demande une clarification avant d'agir.**

---

**Fin du fichier — `CLAUDE.md`**