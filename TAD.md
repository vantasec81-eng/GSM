# TAD — Architecture technique du journal numérique GSM

**Projet :** Journal numérique GSM  
**Organisation :** Groupe Safen Médias  
**Version :** 1.1  
**Date :** Décembre 2026  
**Statut :** Proposition technique  
**Document parent :** `01_PRD_GSM.md`

---

# 1. Objectif du document

Ce document définit l'architecture technique du journal numérique du Groupe Safen Médias (GSM).

Il décrit :

- L'architecture générale de la plateforme.
- Les technologies utilisées.
- L'organisation du frontend et du backend.
- La base de données relationnelle.
- L'authentification et les permissions.
- Le stockage des médias.
- Les flux éditoriaux.
- La sécurité.
- L'hébergement et le déploiement.
- La stratégie de tests et de maintenance.

L'objectif est de construire une application professionnelle, maintenable, sécurisée et évolutive, adaptée aux besoins d'une entreprise journalistique.

# 2. Principes architecturaux

L'architecture doit respecter les principes suivants :

1. Simplicité et maîtrise de la complexité.
2. Séparation claire des responsabilités.
3. Sécurité des données et des opérations.
4. Typage strict.
5. Architecture modulaire.
6. Performance du journal public.
7. Fiabilité du processus éditorial.
8. Maîtrise des coûts d'infrastructure.
9. Évolutivité sans microservices prématurés.

L'application sera construite sous forme de **monolithe modulaire**.

Le MVP ne nécessite ni microservices, ni Redis, ni système de traitement distribué.

# 3. Stack technique

| Couche | Technologie | Responsabilité |
|---|---|---|
| Framework | Next.js App Router | Application web |
| Langage | TypeScript strict | Logique applicative |
| Interface | React | Composants UI |
| Styling | Tailwind CSS | Styles |
| Composants | shadcn/ui + Radix UI | Interface accessible |
| Backend | Next.js Server Actions et Route Handlers | Logique serveur et API |
| Base de données | PostgreSQL | Persistance relationnelle |
| ORM | Prisma | Accès aux données |
| Authentification | Better Auth | Identités et sessions |
| Emails | Resend | Emails transactionnels |
| Stockage médias | S3-compatible | Images et fichiers |
| Hébergement | OVH | Infrastructure |
| Déploiement | Dokploy | Déploiement applicatif |
| Versionnement | Git + GitHub | Code source |
| Tests | Vitest + Playwright | Tests unitaires et E2E |

**Règle architecturale :** PostgreSQL est la base de données principale. Prisma est utilisé comme couche d'accès aux données. Convex ne fait pas partie de cette architecture.

# 4. Architecture générale

## 4.1 Vue d'ensemble

```mermaid
flowchart TD
    A[Lecteurs] --> B[Journal public]
    C[Journalistes] --> D[Back-office GSM]
    E[Administrateurs] --> D

    B --> F[Next.js]
    D --> F

    F --> G[Backend applicatif]
    G --> H[Prisma ORM]
    H --> I[(PostgreSQL)]

    G --> J[Stockage S3]
    G --> K[Resend]

    F --> L[OVH / Dokploy]
    I --> L
    J --> L
```

## 4.2 Composants

### Frontend

Responsabilités :

- Afficher les pages publiques.
- Afficher le back-office.
- Gérer les formulaires.
- Fournir une navigation responsive.
- Afficher les articles et médias.
- Interagir avec les fonctions serveur.

### Backend applicatif

Responsabilités :

- Gérer les articles.
- Appliquer les règles éditoriales.
- Gérer les utilisateurs et rôles.
- Gérer les catégories.
- Modérer les commentaires.
- Gérer les publicités.
- Gérer les statistiques.
- Enregistrer les actions sensibles.

### PostgreSQL

Responsabilités :

- Stocker les utilisateurs.
- Stocker les articles.
- Stocker les catégories.
- Stocker les commentaires.
- Stocker les campagnes publicitaires.
- Stocker les historiques.
- Stocker les paramètres du journal.

### Stockage S3-compatible

Responsabilités :

- Stocker les images.
- Stocker les documents.
- Fournir les fichiers aux pages publiques.
- Gérer les médias associés aux articles.

# 5. Architecture frontend

## 5.1 Séparation des espaces

Le frontend est organisé en deux espaces distincts.

### Espace public

Routes proposées :

```text
/
├── /actualites
├── /categorie/[slug]
├── /article/[slug]
├── /recherche
├── /journalistes
├── /journaliste/[slug]
├── /reportages
├── /videos
├── /a-propos
├── /contact
├── /mentions-legales
└── /confidentialite
```

### Espace administration

Routes proposées :

```text
/admin
├── /dashboard
├── /articles
│   ├── /nouveau
│   ├── /[id]
│   └── /validation
├── /categories
├── /medias
├── /commentaires
├── /publicites
├── /utilisateurs
├── /statistiques
└── /parametres
```

Ces routes constituent une convention initiale qui pourra évoluer pendant l'implémentation.

## 5.2 Rendu Next.js

Utiliser les fonctionnalités Next.js de manière adaptée :

- Server Components pour les pages publiques.
- Client Components uniquement pour les interactions nécessaires.
- Métadonnées dynamiques pour les articles.
- Sitemap XML généré automatiquement.
- Revalidation du cache après publication ou modification.
- Pagination des listes d'articles.
- Gestion des pages 404.

Les pages publiques doivent privilégier le référencement et les performances.

# 6. Architecture backend

## 6.1 Organisation par domaines

Le backend doit être organisé par domaines métier.

```text
src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── admin/
│   └── api/
│
├── components/
│   ├── public/
│   ├── admin/
│   └── ui/
│
├── features/
│   ├── articles/
│   ├── categories/
│   ├── comments/
│   ├── advertisements/
│   ├── media/
│   ├── users/
│   ├── analytics/
│   ├── notifications/
│   └── settings/
│
├── lib/
│   ├── auth/
│   ├── db/
│   ├── storage/
│   ├── email/
│   ├── permissions/
│   └── validations/
│
└── server/
    ├── articles/
    ├── comments/
    ├── advertisements/
    └── audit/
```

## 6.2 Responsabilités serveur

### Server Actions

À utiliser pour les opérations liées aux formulaires de l'application :

- Création d'article.
- Modification d'article.
- Soumission à validation.
- Modération d'un commentaire.
- Création d'une campagne publicitaire.

### Route Handlers

À utiliser pour les endpoints HTTP spécifiques :

- Webhooks.
- Uploads sécurisés.
- Tracking publicitaire.
- Endpoints nécessaires aux intégrations externes.

### Couche métier

Les règles métier doivent être séparées des composants React et des points d'entrée HTTP.

Chaque opération sensible doit :

1. Authentifier l'utilisateur.
2. Vérifier ses permissions.
3. Valider les données.
4. Exécuter la règle métier.
5. Enregistrer les modifications.
6. Créer un événement d'audit lorsque nécessaire.

# 7. Architecture PostgreSQL et Prisma

## 7.1 Base de données

PostgreSQL est la source de vérité de toutes les données métier.

Prisma assure :

- La définition du schéma.
- Les migrations.
- Les relations.
- Les requêtes typées.
- L'accès aux données depuis le backend.

Le schéma détaillé sera défini dans `03_Database_Schema.md`.

## 7.2 Entités principales

| Entité | Responsabilité |
|---|---|
| User | Comptes du personnel |
| Session | Sessions d'authentification |
| Account | Comptes d'authentification |
| Verification | Vérifications d'identité |
| Category | Catégories éditoriales |
| Article | Articles et publications |
| ArticleRevision | Historique des versions |
| EditorialReview | Validations éditoriales |
| Comment | Commentaires des lecteurs |
| Media | Métadonnées des médias |
| AdCampaign | Campagnes publicitaires |
| AdPlacement | Emplacements publicitaires |
| AdEvent | Impressions et clics |
| Notification | Notifications internes |
| AuditLog | Journal des actions |
| SiteSetting | Paramètres du journal |

Les entités `Session`, `Account` et `Verification` dépendent du modèle d'authentification retenu avec Better Auth.

## 7.3 Relations principales

- Un utilisateur peut créer plusieurs articles.
- Un article appartient à une catégorie.
- Un article peut posséder plusieurs révisions.
- Un article peut posséder plusieurs validations éditoriales.
- Un article peut recevoir plusieurs commentaires.
- Un article peut référencer plusieurs médias.
- Une campagne publicitaire peut utiliser plusieurs emplacements.
- Une campagne peut recevoir plusieurs événements publicitaires.
- Un utilisateur peut générer plusieurs événements d'audit.

## 7.4 Intégrité des données

- Utiliser des clés primaires et étrangères.
- Définir les contraintes de suppression.
- Ajouter des index sur les champs fréquemment recherchés.
- Utiliser des transactions pour les opérations multi-entités.
- Utiliser des contraintes uniques pour les emails et les slugs.
- Éviter les suppressions physiques lorsqu'un historique est nécessaire.

## 7.5 Gestion des migrations

Les migrations doivent être versionnées dans Git.

Règles :

- Toute modification du schéma passe par une migration Prisma.
- Ne pas modifier directement la structure de production.
- Tester les migrations avant déploiement.
- Prévoir une sauvegarde avant les migrations sensibles.
- Ne jamais supprimer une colonne ou une table sans analyser ses dépendances.

# 8. Authentification et autorisation

## 8.1 Authentification

Better Auth est proposé pour gérer les comptes du personnel.

Fonctionnalités :

- Connexion par email et mot de passe.
- Gestion des sessions.
- Déconnexion.
- Réinitialisation du mot de passe.
- Protection des routes privées.
- Gestion des comptes désactivés.

Les comptes lecteurs ne sont pas nécessaires au MVP.

L'intégration Better Auth avec Prisma et PostgreSQL devra respecter le schéma officiel de la version retenue.

## 8.2 Rôles

Trois rôles principaux :

```text
ADMIN
EDITOR_IN_CHIEF
JOURNALIST
```

## 8.3 Matrice des permissions

| Fonction | Admin | Rédacteur en chef | Journaliste |
|---|---:|---:|---:|
| Voir le tableau de bord | Oui | Oui | Oui |
| Créer un article | Oui | Oui | Oui |
| Modifier ses brouillons | Oui | Oui | Oui |
| Modifier les articles des autres | Oui | Oui | Non |
| Soumettre un article | Oui | Oui | Oui |
| Approuver un article | Oui | Oui | Non |
| Publier un article | Oui | Oui | Non |
| Gérer les catégories | Oui | Oui | Non |
| Modérer les commentaires | Oui | Oui | Non |
| Gérer les utilisateurs | Oui | Non | Non |
| Gérer les paramètres | Oui | Non | Non |
| Gérer les publicités | Oui | Selon autorisation | Non |

Les permissions doivent être centralisées dans une couche serveur.

La protection d'une page ne remplace jamais la vérification des permissions dans l'opération métier.

# 9. Workflow éditorial

## 9.1 Cycle de publication

```mermaid
flowchart TD
    A[Création article] --> B[Brouillon]
    B --> C[Soumission]
    C --> D[Validation rédactionnelle]
    D --> E{Décision}
    E -->|Corrections| F[Retour journaliste]
    F --> B
    E -->|Approuvé| G[Article approuvé]
    G --> H{Mode publication}
    H -->|Immédiate| I[Publié]
    H -->|Programmée| J[En attente]
    J --> I
    I --> K[Archivé]
```

## 9.2 Règles techniques

- Les transitions de statut sont validées côté serveur.
- Un journaliste ne peut pas approuver son propre article.
- Une publication doit être idempotente.
- Une publication programmée ne doit pas être exécutée plusieurs fois.
- Les modifications importantes doivent être historisées.
- Toute dépublication doit être auditée.

## 9.3 Publication programmée

Un mécanisme serveur planifié devra :

1. Identifier les articles approuvés dont la date de publication est atteinte.
2. Vérifier leur statut.
3. Vérifier qu'ils ne sont pas déjà publiés.
4. Effectuer la transition vers `PUBLISHED`.
5. Enregistrer l'événement.
6. Déclencher les notifications nécessaires.

Pour le MVP, privilégier un mécanisme de tâches planifiées compatible avec l'infrastructure retenue, sans introduire une file de messages supplémentaire inutile.

Les transactions et contraintes de base de données doivent protéger contre les publications concurrentes.

# 10. Gestion des médias

## 10.1 Stockage

Utiliser un stockage compatible S3 pour les fichiers.

PostgreSQL ne doit pas servir à stocker directement les fichiers binaires volumineux.

La base conserve uniquement les métadonnées et les références vers les objets stockés.

## 10.2 Métadonnées

Chaque média peut comporter :

- ID.
- Nom original.
- Clé de stockage.
- Type MIME.
- Taille.
- Dimensions.
- Texte alternatif.
- Légende.
- Auteur de l'importation.
- Date d'importation.

## 10.3 Sécurité

- Vérifier le type MIME réel.
- Limiter la taille des fichiers.
- Autoriser uniquement les extensions nécessaires.
- Générer des noms de fichiers sûrs.
- Ne jamais exécuter les fichiers importés.
- Contrôler les permissions d'upload.
- Prévoir la suppression des médias inutilisés.

## 10.4 Vidéos

Pour le MVP, les vidéos sont intégrées à partir de fournisseurs externes compatibles.

Les domaines autorisés doivent être contrôlés.

Un système d'hébergement vidéo propriétaire n'est pas nécessaire au lancement.

# 11. Gestion publicitaire

## 11.1 Architecture

Le système publicitaire repose sur trois entités principales :

- `AdCampaign`
- `AdPlacement`
- `AdEvent`

## 11.2 Affichage

Une publicité peut être affichée lorsque :

- La campagne est active.
- La date actuelle est comprise dans sa période de validité.
- L'emplacement correspond à la page.
- La campagne n'est pas suspendue.

## 11.3 Mesure

Les événements peuvent enregistrer :

- Type d'événement.
- Identifiant de campagne.
- Identifiant d'emplacement.
- Date de l'événement.
- Référence de page.

Les statistiques doivent limiter les doubles comptages évidents et les abus automatisés.

# 12. Emails et notifications

Resend est proposé pour les emails transactionnels.

Événements :

- Article soumis.
- Article approuvé.
- Corrections demandées.
- Article publié.
- Commentaire en attente.
- Réinitialisation du mot de passe.

Les emails ne doivent pas contenir de données sensibles inutiles.

Les échecs d'envoi doivent être journalisés.

Les notifications internes peuvent être conservées dans PostgreSQL.

# 13. Sécurité

## 13.1 Principes

- Authentification obligatoire pour le back-office.
- Autorisation serveur sur les opérations sensibles.
- Validation stricte des entrées.
- Protection contre les injections SQL.
- Protection contre les attaques XSS et CSRF.
- Limitation des tentatives de connexion.
- Secrets conservés dans les variables d'environnement.
- Aucun secret dans le dépôt Git.
- Journalisation des opérations critiques.

## 13.2 Actions à auditer

- Création et désactivation d'un utilisateur.
- Modification des rôles.
- Approbation d'un article.
- Publication et dépublication.
- Suppression d'un contenu.
- Modération d'un commentaire.
- Création et suspension d'une campagne.
- Modification des paramètres généraux.

## 13.3 Protection des données

- Ne pas exposer les emails des lecteurs.
- Ne pas exposer les données internes des utilisateurs.
- Limiter les informations retournées par les endpoints publics.
- Appliquer le principe du moindre privilège.
- Prévoir une politique de conservation des données.

## 13.4 Protection PostgreSQL

- Connexion à la base via un compte applicatif dédié.
- Ne pas exposer PostgreSQL directement sur Internet.
- Utiliser des mots de passe robustes.
- Restreindre les privilèges SQL.
- Activer les sauvegardes.
- Tester les procédures de restauration.

# 14. Performance et SEO

## 14.1 Performance

- Images optimisées.
- Chargement différé des médias secondaires.
- Pagination des listes.
- Mise en cache des pages publiques.
- Réduction du JavaScript côté client.
- Indexation des champs recherchés.
- Limitation des requêtes N+1.
- Utilisation de transactions adaptées.

## 14.2 SEO

- URLs lisibles.
- Métadonnées par article.
- Open Graph.
- Sitemap XML.
- Robots.txt.
- Données structurées adaptées aux articles.
- Canonical URLs.
- Gestion des pages introuvables.
- Prévention des contenus dupliqués.

Après publication ou modification d'un article, les pages concernées doivent être revalidées.

# 15. Infrastructure et déploiement

## 15.1 Infrastructure proposée

| Élément | Solution |
|---|---|
| Frontend et backend | Next.js |
| Hébergement | OVH |
| Orchestration | Dokploy |
| Base de données | PostgreSQL |
| ORM | Prisma |
| Stockage médias | S3-compatible |
| Emails | Resend |
| Dépôt | GitHub |

## 15.2 Environnements

Trois environnements logiques :

- **Local :** développement sur machine locale.
- **Preview :** vérification avant livraison.
- **Production :** journal GSM accessible au public.

Chaque environnement doit utiliser ses propres variables d'environnement et sa propre base de données.

## 15.3 Variables d'environnement

Exemple indicatif :

```env
DATABASE_URL=
DIRECT_URL=

NEXT_PUBLIC_APP_URL=

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

RESEND_API_KEY=
EMAIL_FROM=

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
```

Les noms exacts dépendront de la configuration des services retenus.

Les secrets ne doivent jamais être exposés dans le frontend.

## 15.4 Déploiement

Processus proposé :

1. Développer localement.
2. Exécuter les contrôles statiques.
3. Exécuter les tests.
4. Vérifier la compilation.
5. Tester les migrations sur un environnement non productif.
6. Vérifier les changements en Preview.
7. Obtenir l'autorisation de déploiement.
8. Sauvegarder les données si une migration sensible est prévue.
9. Déployer en production.
10. Vérifier les pages publiques et le back-office.
11. Contrôler les journaux et les erreurs.

Aucun déploiement de production ne doit être réalisé sans autorisation explicite.

# 16. Sauvegarde et restauration

PostgreSQL doit disposer d'une stratégie de sauvegarde documentée.

Exigences :

- Sauvegarde automatisée.
- Conservation de plusieurs versions.
- Protection des sauvegardes.
- Accès limité.
- Vérification périodique des sauvegardes.
- Test réel de restauration.
- Documentation de la procédure de reprise.

Les fichiers médias doivent également être sauvegardés ou bénéficier d'une politique de durabilité adaptée au fournisseur S3.

# 17. Observabilité et maintenance

Éléments à surveiller :

- Erreurs frontend.
- Erreurs backend.
- Temps de réponse.
- Connexions PostgreSQL.
- Échecs des migrations.
- Échecs d'envoi des emails.
- Échecs de publication programmée.
- Problèmes de stockage.
- Échecs d'authentification.
- Actions administratives sensibles.

Le système doit permettre de diagnostiquer rapidement les problèmes sans exposer de données sensibles dans les logs.

# 18. Stratégie de tests

## 18.1 Tests unitaires

- Validation des articles.
- Transitions de statut.
- Vérification des rôles.
- Gestion des commentaires.
- Calcul des campagnes actives.
- Fonctions métier.

## 18.2 Tests d'intégration

- Création d'un article dans PostgreSQL.
- Soumission à validation.
- Approbation.
- Publication.
- Modération des commentaires.
- Gestion des publicités.
- Authentification.
- Vérification des transactions.

## 18.3 Tests end-to-end

- Connexion d'un journaliste.
- Création d'un article.
- Validation par le rédacteur en chef.
- Consultation publique de l'article.
- Soumission d'un commentaire.
- Modération du commentaire.
- Vérification responsive.

## 18.4 Tests de sécurité

- Accès non autorisé au back-office.
- Tentative de publication par un journaliste.
- Modification d'un article appartenant à un autre journaliste.
- Injection de contenu malveillant.
- Accès aux données privées.
- Importation de fichiers non autorisés.
- Tentative de contournement des permissions.

# 19. Risques techniques

| Risque | Impact | Mesure préventive |
|---|---|---|
| Mauvaise configuration de l'authentification | Élevé | Valider Better Auth et Prisma |
| Publication non autorisée | Élevé | Contrôles serveur et tests |
| Échec des publications programmées | Élevé | Mécanisme idempotent |
| Perte de données | Critique | Sauvegardes et tests de restauration |
| Mauvaise optimisation des images | Moyen | Compression et formats modernes |
| Coûts de stockage élevés | Moyen | Limites et politique de conservation |
| Spam dans les commentaires | Moyen | Modération et protection anti-abus |
| Indisponibilité du service | Élevé | Surveillance et procédure de reprise |

# 20. Décisions techniques finales proposées

| Sujet | Décision |
|---|---|
| Framework | Next.js App Router |
| Langage | TypeScript strict |
| Backend | Next.js Server Actions et Route Handlers |
| Base de données | PostgreSQL |
| ORM | Prisma |
| Authentification | Better Auth |
| Emails | Resend |
| Stockage | S3-compatible |
| Hébergement | OVH + Dokploy |
| Architecture | Monolithe modulaire |
| Vidéos | Intégration externe |
| Tests | Vitest + Playwright |
| Convex | Exclu du projet |

# 21. Conclusion

L'architecture technique GSM repose sur un monolithe modulaire Next.js, avec PostgreSQL comme base de données relationnelle et Prisma comme ORM.

Cette architecture permet de construire un journal numérique professionnel tout en conservant une infrastructure compréhensible et maintenable.

Elle sépare clairement :

- Le journal public.
- Le back-office.
- La gestion éditoriale.
- Les médias.
- Les commentaires.
- Les publicités.
- Les utilisateurs et permissions.
- Les services externes.

Les choix techniques devront être validés avant le développement. La sécurité, la sauvegarde et la fiabilité du processus éditorial sont des exigences prioritaires.

---

**Fin du document — TAD GSM v1.1**
