# 06 — Technical Architecture
## Journal numérique GSM — Groupe Safen Médias

| Information | Valeur |
|---|---|
| Projet | Journal numérique GSM |
| Document | Architecture technique |
| Fichier | `06_Technical_Architecture.md` |
| Version | 1.0 |
| Statut | Architecture de référence |
| Type | Monolithe modulaire |
| Base de données | PostgreSQL |
| ORM | Prisma |
| Framework | Next.js App Router |
| Hébergement cible | OVH + Dokploy |

---

# 1. Objectif

Ce document définit l'architecture technique cible du journal numérique GSM.

Il précise :

- L'organisation générale de l'application.
- Les responsabilités frontend et backend.
- La structure des modules métier.
- La communication avec la base de données.
- La gestion de l'authentification et des permissions.
- Le traitement des fichiers et médias.
- Les workflows éditoriaux.
- La sécurité.
- Les stratégies de déploiement, sauvegarde et supervision.

Il constitue une référence pour l'implémentation par l'équipe de développement et les outils de programmation assistée par IA.

# 2. Principes architecturaux

L'architecture doit respecter les principes suivants :

1. **Simplicité :** limiter les services et dépendances inutiles.
2. **Modularité :** isoler les responsabilités métier.
3. **Sécurité :** appliquer les contrôles côté serveur.
4. **Maintenabilité :** privilégier un code compréhensible et documenté.
5. **Évolutivité :** permettre l'ajout de fonctionnalités sans réécriture globale.
6. **Performance :** optimiser le rendu public et les requêtes.
7. **Cohérence :** centraliser les règles métier importantes.
8. **Fiabilité :** protéger les données éditoriales et les médias.

# 3. Architecture globale

## 3.1 Modèle retenu

GSM adopte une architecture de **monolithe modulaire**.

Le site public et le back-office sont deux interfaces d'une même application.

Les modules métier partagent :

- Une base de données PostgreSQL.
- Une couche d'accès aux données.
- Un système d'authentification.
- Un système de permissions.
- Des services métier communs.

Cette approche réduit la complexité opérationnelle et facilite le développement du MVP.

## 3.2 Vue d'ensemble

```mermaid
flowchart TD
    A[Lecteurs] --> B[Site public Next.js]
    C[Journalistes] --> D[Back-office Next.js]
    E[Administrateurs] --> D

    B --> F[Backend applicatif]
    D --> F

    F --> G[Modules métier]
    G --> H[PostgreSQL]
    G --> I[Stockage S3 compatible]
    G --> J[Resend]
    G --> K[Fournisseurs externes]

    F --> L[Authentification et permissions]
    L --> H

    M[OVH / Dokploy] --> B
    M --> D
    M --> F
```

## 3.3 Composants

| Composant | Responsabilité |
|---|---|
| Next.js | Application web et rendu des pages |
| React | Interface utilisateur |
| TypeScript | Typage et sécurité du code |
| Tailwind CSS | Styles |
| shadcn/ui | Composants d'interface |
| PostgreSQL | Persistance des données |
| Prisma | Accès aux données et migrations |
| Better Auth | Authentification |
| Resend | Envoi des e-mails |
| Stockage S3 compatible | Fichiers et médias |
| Dokploy | Déploiement et gestion des conteneurs |
| OVH | Infrastructure d'hébergement |

# 4. Stack technique

## 4.1 Frontend

- Next.js avec App Router.
- React.
- TypeScript en mode strict.
- Tailwind CSS.
- shadcn/ui.
- Radix UI.
- Lucide Icons.

Le frontend doit être organisé autour de composants réutilisables.

## 4.2 Backend

Le backend est intégré à l'application Next.js.

Technologies :

- Server Components pour les lectures adaptées au rendu serveur.
- Server Actions pour les mutations internes de l'interface.
- Route Handlers pour les endpoints HTTP et les intégrations externes.
- Services métier pour les règles fonctionnelles.
- Couche repositories pour isoler l'accès aux données lorsque cela apporte une réelle valeur.

Les composants React ne doivent pas accéder directement à Prisma.

## 4.3 Base de données

**PostgreSQL est la base de données principale.**

Il stocke :

- Utilisateurs.
- Sessions et données d'authentification.
- Articles.
- Révisions.
- Catégories.
- Tags.
- Médias et métadonnées.
- Commentaires.
- Annonceurs.
- Campagnes publicitaires.
- Événements publicitaires.
- Notifications.
- Journaux d'audit.
- Paramètres du site.

## 4.4 ORM

Prisma est utilisé pour :

- Définir les modèles.
- Générer le client.
- Exécuter les requêtes.
- Gérer les migrations.
- Typage des accès aux données.

Les migrations doivent être versionnées dans Git.

Les modifications du schéma doivent être contrôlées et testées avant toute application en production.

## 4.5 Authentification

Better Auth assure :

- Connexion.
- Déconnexion.
- Gestion des sessions.
- Réinitialisation du mot de passe.
- Vérification d'adresse e-mail si activée.
- Gestion des comptes utilisateurs.

Les tables et relations Better Auth doivent suivre exactement la configuration générée et documentée pour la version installée.

Ne pas supposer que les modèles d'authentification peuvent être définis arbitrairement dans le schéma Prisma.

## 4.6 E-mails

Resend est utilisé pour :

- Réinitialisation du mot de passe.
- Invitations.
- Notifications éditoriales.
- Alertes administratives.
- Messages transactionnels.

Les clés API doivent être conservées dans les variables d'environnement.

## 4.7 Stockage des fichiers

Les médias sont stockés dans un service compatible S3.

PostgreSQL conserve uniquement les métadonnées et références nécessaires.

Exemples :

- Nom du fichier.
- Clé de stockage.
- Type MIME.
- Taille.
- Dimensions.
- Texte alternatif.
- Auteur de l'importation.
- Date d'importation.

Les fichiers ne doivent pas être stockés directement dans les tables PostgreSQL.

# 5. Architecture applicative

## 5.1 Séparation des couches

L'application suit une séparation logique :

```text
Interface utilisateur
        |
        v
Actions et contrôleurs HTTP
        |
        v
Services métier
        |
        v
Repositories / accès aux données
        |
        v
Prisma
        |
        v
PostgreSQL
```

### Interface utilisateur

Responsabilités :

- Afficher les données.
- Gérer les interactions.
- Afficher les états.
- Collecter les informations utilisateur.

Elle ne contient pas les règles métier critiques.

### Actions et contrôleurs

Responsabilités :

- Recevoir les demandes.
- Valider les entrées.
- Vérifier l'identité et les permissions.
- Appeler les services métier.
- Retourner des réponses adaptées.

### Services métier

Responsabilités :

- Appliquer les règles métier.
- Contrôler les transitions de statut.
- Orchestrer les opérations.
- Garantir la cohérence des transactions.
- Déclencher les événements nécessaires.

### Repositories

Responsabilités :

- Centraliser les requêtes complexes.
- Isoler les détails d'accès aux données.
- Réutiliser les opérations de lecture et d'écriture.

Ne pas créer systématiquement un repository pour chaque modèle si cela ajoute uniquement de la complexité.

# 6. Modules métier

L'application est divisée en modules indépendants sur le plan logique.

## 6.1 Auth

Gère :

- Authentification.
- Sessions.
- Comptes.
- Réinitialisation des mots de passe.
- Vérification des utilisateurs.

## 6.2 Users

Gère :

- Utilisateurs.
- Rôles.
- Statuts des comptes.
- Profils journalistes.
- Permissions.

## 6.3 Articles

Gère :

- Création.
- Modification.
- Brouillons.
- Prévisualisation.
- Révisions.
- Programmation.
- Publication.
- Archivage.

## 6.4 Editorial

Gère :

- Soumission.
- Validation.
- Refus.
- Demandes de correction.
- Historique des décisions.

## 6.5 Categories

Gère :

- Catégories.
- Hiérarchie éventuelle.
- Slugs.
- Descriptions.
- Ordre d'affichage.
- Activation.

## 6.6 Media

Gère :

- Importation.
- Stockage.
- Métadonnées.
- Images.
- Vidéos intégrées.
- Association aux articles.

## 6.7 Comments

Gère :

- Soumission.
- Modération.
- Publication.
- Refus.
- Signalements.

## 6.8 Advertising

Gère :

- Annonceurs.
- Campagnes.
- Créations publicitaires.
- Emplacements.
- Statistiques de diffusion.

## 6.9 Notifications

Gère :

- Notifications internes.
- Notifications e-mail.
- Événements éditoriaux.
- Alertes administratives.

## 6.10 Analytics

Gère :

- Consultations.
- Articles populaires.
- Statistiques éditoriales.
- Performances publicitaires.

Les statistiques doivent être calculées à partir de données réelles.

## 6.11 Settings

Gère :

- Identité du site.
- Coordonnées.
- Réseaux sociaux.
- Configuration SEO.
- Paramètres fonctionnels.
- Emplacements publicitaires.

# 7. Architecture des rôles et permissions

## 7.1 Rôles

| Rôle | Responsabilité |
|---|---|
| `ADMIN` | Administration globale |
| `EDITOR_IN_CHIEF` | Supervision éditoriale |
| `JOURNALIST` | Rédaction et gestion de ses contenus |

Les permissions doivent être vérifiées côté serveur.

## 7.2 Matrice indicative

| Action | Admin | Rédacteur en chef | Journaliste |
|---|---:|---:|---:|
| Consulter le tableau de bord | Oui | Oui | Selon configuration |
| Créer un article | Oui | Oui | Oui |
| Modifier ses articles | Oui | Oui | Oui |
| Modifier tous les articles | Oui | Oui | Non |
| Soumettre un article | Oui | Oui | Oui |
| Approuver un article | Oui | Oui | Non |
| Publier un article | Oui | Oui | Non |
| Gérer les utilisateurs | Oui | Non | Non |
| Gérer les paramètres | Oui | Non | Non |
| Modérer les commentaires | Oui | Selon permission | Non |
| Gérer les publicités | Oui | Selon permission | Non |

La matrice devra être traduite en permissions explicites dans le code.

## 7.3 Règles de sécurité

- Ne jamais se fier uniquement aux boutons masqués dans l'interface.
- Vérifier les permissions dans chaque opération sensible.
- Vérifier la propriété d'un article avant sa modification.
- Empêcher un journaliste de publier sans permission.
- Journaliser les actions administratives importantes.

# 8. Workflow éditorial

Le workflow éditorial est une machine à états contrôlée côté serveur.

## 8.1 Statuts

```text
DRAFT
  |
  v
SUBMITTED
  |
  v
IN_REVIEW
  |
  +------> CHANGES_REQUESTED
  |                |
  |                v
  |             SUBMITTED
  |
  v
APPROVED
  |
  +------> SCHEDULED
  |             |
  |             v
  +----------> PUBLISHED
                 |
                 v
              ARCHIVED
```

Les transitions exactes doivent être validées avec le PRD et implémentées dans un service éditorial unique.

## 8.2 Règles

- Un brouillon n'est pas visible publiquement.
- Un article soumis ne peut pas être modifié librement pendant sa validation sans nouvelle soumission.
- Une demande de correction doit être accompagnée d'un commentaire.
- Une approbation doit être enregistrée.
- Une publication doit vérifier les champs obligatoires.
- Une programmation doit respecter la date prévue.
- Un archivage ne doit pas supprimer les révisions.

## 8.3 Publication programmée

La publication programmée doit être exécutée par un mécanisme serveur fiable.

Pour le MVP, utiliser une tâche planifiée qui recherche les articles approuvés dont la date de publication est atteinte.

La tâche doit être :

- Idempotente.
- Journalisée.
- Protégée par une authentification technique.
- Tolérante aux redémarrages.
- Capable de traiter plusieurs articles sans publication en double.

Une tâche cron externe ou un ordonnanceur disponible sur l'infrastructure peut être utilisé.

Redis et BullMQ ne sont pas nécessaires pour ce besoin initial.

# 9. Gestion des médias

## 9.1 Flux d'importation

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant A as Application
    participant S as Stockage S3
    participant DB as PostgreSQL

    U->>A: Demande d'importation
    A->>A: Vérification des permissions
    A->>A: Validation du fichier
    A->>S: Envoi du fichier
    S-->>A: Confirmation du stockage
    A->>DB: Enregistrement des métadonnées
    DB-->>A: Confirmation
    A-->>U: Importation réussie
```

## 9.2 Sécurité des fichiers

Contrôles obligatoires :

- Taille maximale.
- Types MIME autorisés.
- Extensions autorisées.
- Vérification réelle du format.
- Noms de fichiers générés côté serveur.
- Permissions d'accès.
- Protection contre les fichiers malveillants.

Les fichiers SVG et autres formats pouvant contenir du contenu actif doivent être traités avec prudence.

## 9.3 Images

Prévoir :

- Image originale.
- Miniature.
- Version optimisée.
- Dimensions.
- Texte alternatif.

La génération de variantes peut être réalisée par un traitement serveur adapté.

# 10. Architecture des données

## 10.1 Source de vérité

PostgreSQL est la source de vérité des données métier.

Les caches éventuels ne doivent jamais devenir la seule source de données.

## 10.2 Transactions

Utiliser les transactions Prisma pour les opérations nécessitant une cohérence entre plusieurs tables.

Exemples :

- Publication d'un article et création de son historique.
- Approbation éditoriale et enregistrement de la décision.
- Création d'une campagne et de ses emplacements.
- Modération d'un commentaire et journalisation.

## 10.3 Historique

Les révisions d'articles doivent être conservées.

Les actions importantes doivent être enregistrées dans un journal d'audit.

Ne pas écraser les informations nécessaires à la traçabilité.

## 10.4 Slugs

Les slugs publics doivent être :

- Lisibles.
- Uniques.
- Stables après publication, sauf procédure contrôlée.
- Adaptés aux caractères français.

Toute modification d'un slug publié doit prévoir une stratégie de redirection.

# 11. Architecture API

## 11.1 Principes

Les endpoints HTTP sont réservés aux besoins qui nécessitent une interface HTTP explicite :

- Intégrations externes.
- Webhooks.
- Opérations publiques spécifiques.
- Téléversements.
- Tâches planifiées.
- Services tiers.

Les interactions internes du back-office peuvent utiliser les Server Actions.

## 11.2 Convention

Préfixe des endpoints :

`/api/v1`

Exemples indicatifs :

| Méthode | Endpoint | Usage |
|---|---|---|
| GET | `/api/v1/articles` | Liste publique |
| GET | `/api/v1/articles/:slug` | Détail public |
| GET | `/api/v1/categories` | Liste des catégories |
| GET | `/api/v1/search` | Recherche |
| POST | `/api/v1/comments` | Soumission d'un commentaire |
| POST | `/api/v1/webhooks/...` | Réception d'événement externe |
| POST | `/api/v1/internal/publish-scheduled` | Tâche de publication |

Cette liste ne constitue pas encore le contrat API complet. Celui-ci sera détaillé dans le document API dédié.

## 11.3 Validation

Toutes les entrées doivent être validées côté serveur.

Une bibliothèque de validation comme Zod peut être utilisée.

Les données reçues ne doivent jamais être considérées comme fiables par défaut.

## 11.4 Format de réponse

Les endpoints doivent retourner des réponses cohérentes.

Exemple de succès :

```json
{
  "success": true,
  "data": {},
  "message": "Opération effectuée"
}
```

Exemple d'erreur :

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides"
  }
}
```

Ne jamais exposer les détails internes des exceptions en production.

# 12. Rendu et cache

## 12.1 Site public

Utiliser les fonctionnalités de rendu Next.js adaptées à chaque page :

- Server Components pour les pages publiques.
- Rendu statique lorsque les données peuvent être pré-générées.
- Rendu dynamique lorsque les données doivent être actualisées.
- Revalidation du cache après les modifications éditoriales.

## 12.2 Publication

Lorsqu'un article est publié ou modifié, invalider les pages et données mises en cache concernées :

- Page d'accueil.
- Page article.
- Page catégorie.
- Pages auteur.
- Pages de recherche ou listes concernées.

La stratégie doit éviter d'afficher un article supprimé ou modifié dans un cache obsolète.

## 12.3 Back-office

Le back-office doit privilégier les données actualisées.

Les données sensibles ou dépendantes des permissions ne doivent pas être mises en cache publiquement.

# 13. Sécurité applicative

## 13.1 Authentification

- Utiliser Better Auth.
- Protéger les routes privées.
- Contrôler les sessions côté serveur.
- Gérer les expirations.
- Prévoir la récupération de compte.

## 13.2 Autorisation

Chaque opération sensible doit vérifier :

1. L'identité de l'utilisateur.
2. Son rôle.
3. Ses permissions.
4. La propriété de la ressource.
5. Le statut de la ressource.

## 13.3 Protection des entrées

- Validation des formulaires.
- Protection contre les injections SQL via Prisma.
- Échappement et assainissement du contenu HTML.
- Protection contre les XSS.
- Protection CSRF selon les mécanismes d'authentification et les endpoints.
- Limitation du débit des endpoints sensibles.

## 13.4 Headers HTTP

Configurer notamment :

- Content-Security-Policy.
- Strict-Transport-Security.
- X-Content-Type-Options.
- Referrer-Policy.
- Permissions-Policy.

La CSP doit tenir compte des fournisseurs vidéo, des outils analytiques et des ressources externes réellement utilisés.

## 13.5 Secrets

Les secrets doivent être conservés dans les variables d'environnement :

- URL PostgreSQL.
- Clé Better Auth.
- Clé Resend.
- Identifiants S3.
- Secrets de tâches planifiées.

Aucun secret ne doit être commité dans Git ou exposé au navigateur.

# 14. Architecture des notifications

Les notifications sont déclenchées par des événements métier.

Exemples :

| Événement | Destinataire |
|---|---|
| Article soumis | Rédacteur en chef |
| Correction demandée | Journaliste |
| Article approuvé | Journaliste |
| Article publié | Auteur |
| Nouveau commentaire | Modérateur |
| Campagne proche de sa fin | Administrateur |

Les notifications internes sont conservées en base.

Les e-mails sont envoyés via Resend.

## 14.1 Fiabilité

Pour éviter de perdre une notification lorsqu'une opération métier réussit mais que l'envoi d'e-mail échoue, prévoir une table de tâches sortantes de type `Outbox`.

Le traitement doit :

- Enregistrer l'événement dans la même transaction que l'opération métier lorsque nécessaire.
- Réessayer les envois en échec.
- Éviter les doublons.
- Conserver le statut de traitement.

Une tâche planifiée suffit pour le MVP.

# 15. Analytics

Le module Analytics collecte les événements nécessaires aux statistiques.

Événements possibles :

- Consultation d'article.
- Clic publicitaire.
- Impression publicitaire.
- Partage, si suivi autorisé.
- Activité éditoriale.

Les événements doivent être protégés contre les soumissions automatisées abusives.

Les règles de conservation et de confidentialité doivent être définies.

Les statistiques ne doivent pas être présentées comme des mesures exactes si leur méthode de collecte ne permet pas cette précision.

# 16. Architecture des publicités

Le module publicitaire comprend :

- Annonceurs.
- Campagnes.
- Créations.
- Emplacements.
- Événements.

Le site public interroge le service publicitaire pour déterminer les campagnes éligibles.

Le service doit vérifier :

- Statut actif.
- Dates de validité.
- Emplacement.
- Disponibilité de la création.
- Éventuelles limites de diffusion.

Les statistiques de campagne sont calculées à partir des événements enregistrés.

Les créations publicitaires ne doivent pas pouvoir exécuter du JavaScript arbitraire dans le contexte du site GSM.

# 17. Gestion des erreurs et journalisation

## 17.1 Erreurs

Prévoir des catégories :

- Validation.
- Authentification.
- Autorisation.
- Ressource inexistante.
- Conflit métier.
- Erreur externe.
- Erreur interne.

Les erreurs doivent être traduites en messages adaptés à l'interface.

## 17.2 Logs

Les logs doivent inclure :

- Date et heure.
- Niveau.
- Module.
- Identifiant de requête.
- Contexte utile.
- Résultat de l'opération.

Ne jamais enregistrer :

- Mots de passe.
- Tokens.
- Secrets.
- Données personnelles inutiles.
- Contenu sensible non nécessaire au diagnostic.

## 17.3 Audit

Le journal d'audit doit enregistrer les opérations importantes :

- Connexion administrative selon la politique retenue.
- Modification des rôles.
- Publication.
- Archivage.
- Suppression.
- Modération.
- Modification des paramètres.
- Actions publicitaires importantes.

Les journaux doivent être protégés contre les modifications non autorisées.

# 18. Tests

## 18.1 Tests unitaires

Tester :

- Services métier.
- Transitions éditoriales.
- Permissions.
- Validation.
- Règles de publication.
- Calculs statistiques.

Outil proposé : Vitest.

## 18.2 Tests d'intégration

Tester :

- Prisma et PostgreSQL.
- Authentification.
- Services métier.
- Transactions.
- Stockage des médias.
- Notifications.

## 18.3 Tests end-to-end

Outil proposé : Playwright.

Scénarios prioritaires :

1. Connexion administrateur.
2. Création d'un article.
3. Soumission d'un article.
4. Validation éditoriale.
5. Publication.
6. Consultation publique.
7. Soumission d'un commentaire.
8. Modération d'un commentaire.
9. Importation d'une image.
10. Création d'une campagne publicitaire.

# 19. Infrastructure et déploiement

## 19.1 Infrastructure cible

- Serveur OVH.
- Dokploy.
- Application Next.js conteneurisée.
- PostgreSQL.
- Stockage compatible S3.
- Nom de domaine GSM.
- HTTPS.

## 19.2 Environnements

Prévoir des environnements distincts :

| Environnement | Usage |
|---|---|
| Local | Développement |
| Staging | Validation avant production |
| Production | Site public réel |

Chaque environnement doit disposer de ses propres variables et ressources.

Les données de production ne doivent pas être copiées dans un environnement de test sans procédure de protection adaptée.

## 19.3 Déploiement

Pipeline recommandé :

```text
Push Git
   |
   v
Vérification du code
   |
   v
Tests automatisés
   |
   v
Build Next.js
   |
   v
Validation
   |
   v
Déploiement staging
   |
   v
Validation humaine
   |
   v
Sauvegarde / contrôle migration
   |
   v
Déploiement production autorisé
```

Les migrations de base de données doivent être exécutées de manière contrôlée.

Ne pas lancer automatiquement une migration destructive en production.

## 19.4 Conteneurisation

L'application doit disposer d'un Dockerfile de production.

Le conteneur doit :

- Utiliser une image de base maintenue.
- Installer uniquement les dépendances nécessaires.
- Exécuter l'application avec un utilisateur non privilégié lorsque possible.
- Exposer uniquement le port nécessaire.
- Utiliser des variables d'environnement.
- Prévoir un health check.

## 19.5 Base de données

PostgreSQL doit être exploité avec :

- Accès réseau limité.
- Identifiants sécurisés.
- Sauvegardes régulières.
- Politique de rétention.
- Contrôle des migrations.
- Supervision de l'espace disque.

L'application ne doit pas exposer directement PostgreSQL sur Internet.

# 20. Sauvegardes et reprise

## 20.1 Données à sauvegarder

- Base PostgreSQL.
- Fichiers médias.
- Variables et configurations nécessaires à la restauration, conservées de manière sécurisée.
- Éléments de configuration de déploiement.

## 20.2 Politique

Définir :

- Fréquence des sauvegardes.
- Durée de conservation.
- Emplacement externe.
- Chiffrement.
- Contrôle d'intégrité.
- Procédure de restauration.

## 20.3 Restauration

Une sauvegarde n'est considérée comme fiable qu'après un test de restauration.

La procédure doit être documentée et testée avant la mise en production.

# 21. Performance et évolutivité

Objectifs :

- Réduire les requêtes inutiles.
- Ajouter des index adaptés.
- Paginer les listes administratives.
- Optimiser les images.
- Utiliser le cache pour les pages publiques adaptées.
- Éviter les traitements lourds dans les requêtes HTTP.
- Limiter les dépendances externes.

L'architecture doit permettre une évolution progressive sans introduire prématurément des microservices.

# 22. Variables d'environnement

Exemple indicatif :

```env
NODE_ENV=production

NEXT_PUBLIC_SITE_URL=https://gsm.example

DATABASE_URL=

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

RESEND_API_KEY=
EMAIL_FROM=

S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=

SCHEDULED_TASK_SECRET=
```

Les noms définitifs doivent être alignés sur les versions et configurations réelles des bibliothèques retenues.

Les variables publiques doivent contenir uniquement des informations destinées au navigateur.

# 23. Structure technique du projet

Structure indicative :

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
│   │   └── admin/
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
│   │   ├── db/
│   │   ├── auth/
│   │   ├── storage/
│   │   ├── email/
│   │   ├── validation/
│   │   └── security/
│   │
│   ├── services/
│   ├── jobs/
│   ├── types/
│   └── styles/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── README.md
```

Cette structure est une référence d'organisation, pas une obligation de créer tous les dossiers dès le démarrage.

# 24. Décisions techniques et exclusions

## 24.1 Décisions retenues

| Sujet | Décision |
|---|---|
| Architecture | Monolithe modulaire |
| Frontend | Next.js App Router |
| Langage | TypeScript |
| UI | Tailwind CSS + shadcn/ui |
| Backend | Next.js Server Actions et Route Handlers |
| Base de données | PostgreSQL |
| ORM | Prisma |
| Authentification | Better Auth |
| E-mails | Resend |
| Stockage médias | S3 compatible |
| Tests | Vitest + Playwright |
| Hébergement | OVH + Dokploy |

## 24.2 Technologies exclues de l'architecture initiale

- Convex.
- Microservices prématurés.
- Redis.
- BullMQ.
- Kubernetes.
- Infrastructure événementielle complexe.
- Stockage de fichiers directement dans PostgreSQL.

Ces technologies ne sont pas nécessaires pour atteindre les objectifs du MVP.

Une évolution pourra être étudiée si un besoin mesuré la justifie.

# 25. Risques techniques

| Risque | Mesure préventive |
|---|---|
| Perte de données | Sauvegardes et tests de restauration |
| Publication non autorisée | Contrôle des permissions côté serveur |
| Fichiers malveillants | Validation et contrôle des imports |
| Cache obsolète | Invalidation après mutation éditoriale |
| Échec d'e-mail | Outbox et mécanisme de nouvelle tentative |
| Double publication | Traitement idempotent |
| Saturation PostgreSQL | Index, pagination et supervision |
| Exposition de secrets | Variables d'environnement et gestion sécurisée |
| Contenu HTML malveillant | Assainissement et politique CSP |
| Migration destructive | Validation et sauvegarde préalable |

# 26. Critères d'acceptation

L'architecture est considérée comme prête pour l'implémentation lorsque :

- [ ] L'architecture monolithique modulaire est respectée.
- [ ] PostgreSQL est la source de vérité.
- [ ] Prisma est configuré correctement.
- [ ] Better Auth est intégré selon sa configuration officielle.
- [ ] Les modules métier sont séparés.
- [ ] Les services métier centralisent les règles critiques.
- [ ] Les permissions sont contrôlées côté serveur.
- [ ] Les workflows éditoriaux sont centralisés.
- [ ] Les fichiers sont stockés hors de PostgreSQL.
- [ ] Les notifications disposent d'un mécanisme de reprise.
- [ ] Les tâches planifiées sont sécurisées et idempotentes.
- [ ] Les logs ne contiennent pas de secrets.
- [ ] Les tests unitaires, d'intégration et E2E sont prévus.
- [ ] Les environnements sont séparés.
- [ ] Les sauvegardes et restaurations sont documentées.
- [ ] Le déploiement en production nécessite une validation explicite.

# 27. Références

La mise en œuvre doit s'appuyer sur la documentation officielle des technologies retenues :

- Next.js : https://nextjs.org/docs
- React : https://react.dev
- TypeScript : https://www.typescriptlang.org/docs/
- Prisma : https://www.prisma.io/docs
- PostgreSQL : https://www.postgresql.org/docs/
- motion.dev: https://motion.dev
- Better Auth : https://www.better-auth.com/docs
- Tailwind CSS : https://tailwindcss.com/docs
- shadcn/ui : https://ui.shadcn.com/docs
- Resend : https://resend.com/docs
- Docker : https://docs.docker.com/
- Dokploy : https://docs.dokploy.com/

Les versions exactes doivent être choisies et verrouillées au démarrage de l'implémentation.

---

**Fin du document 06 — Technical Architecture GSM**