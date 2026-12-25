# 09 — TASKS

**Projet :** Journal numérique GSM  
**Fichier :** `09_TASKS.md`  
**Version :** 1.0  
**Statut :** Plan d'implémentation initial  
**Stack :** Next.js · TypeScript · PostgreSQL · Prisma · Better Auth · Tailwind CSS · OVH · Dokploy

---

# 1. Objectif

Ce document définit les tâches nécessaires à la réalisation du journal numérique GSM.

Il sert de référence pour :
- Organiser le développement.
- Découper le travail en phases.
- Suivre l'avancement.
- Définir les dépendances entre tâches.
- Vérifier les livrables.
- Éviter les développements incomplets ou prématurés.

Chaque tâche doit être considérée comme terminée uniquement lorsque ses critères d'acceptation sont satisfaits.

# 2. Règles d'exécution

## 2.1 Règles générales

- Respecter les documents PRD, TAD, Database Schema, UI/UX, Design System, Technical Architecture, API Specification et Security Architecture.
- Ne pas introduire de fonctionnalités non prévues sans validation.
- Ne pas remplacer PostgreSQL par Convex.
- Ne pas introduire de Redis, BullMQ ou microservices pour le MVP.
- Utiliser TypeScript strict.
- Respecter les conventions de nommage.
- Éviter les composants inutilement complexes.
- Réutiliser les composants UI.
- Vérifier les permissions côté serveur.
- Ne jamais exposer les secrets dans le frontend.
- Ne pas utiliser de fausses données en production.

## 2.2 Règles de validation

Chaque phase doit passer les contrôles suivants avant de poursuivre :

- TypeScript sans erreur.
- ESLint sans erreur bloquante.
- Tests concernés réussis.
- Build réussi lorsque pertinent.
- Vérification manuelle des fonctionnalités.
- Aucun contournement des permissions.
- Aucun bug bloquant connu.

## 2.3 Gestion des tâches

Utiliser les statuts :

- `TODO`
- `IN_PROGRESS`
- `BLOCKED`
- `REVIEW`
- `DONE`

Une tâche ne peut passer à `DONE` que lorsque les critères d'acceptation sont vérifiés.

---

# 3. Phase 0 — Préparation du projet

**Objectif :** préparer l'environnement et les fondations du projet.

## TASK-001 — Initialisation du projet

**Statut (2026-12-25) :** `DONE`

- [x] Créer le projet Next.js avec App Router.
- [x] Configurer TypeScript strict.
- [x] Configurer Tailwind CSS.
- [x] Installer shadcn/ui et Radix UI.
- [x] Installer Lucide React.
- [x] Configurer ESLint.
- [ ] Configurer Prettier si retenu.
- [x] Créer le fichier `.gitignore`.
- [x] Créer le fichier `.env.example`.

**Critères d'acceptation :**
- Le projet démarre localement.
- TypeScript fonctionne.
- Les composants UI peuvent être utilisés.
- Aucun secret réel n'est présent dans le dépôt.

## TASK-002 — Structure du projet

**Statut (2026-12-25) :** `DONE`

- [x] Créer la structure des dossiers.
- [x] Séparer les routes publiques et administratives.
- [x] Créer les dossiers de composants.
- [x] Créer les modules métier.
- [x] Créer les services et repositories nécessaires.
- [x] Créer les utilitaires partagés.
- [x] Définir les conventions d'import.

**Critères d'acceptation :**
- La structure respecte l'architecture technique.
- Les responsabilités des modules sont clairement séparées.

## TASK-003 — Configuration de l'environnement

**Statut (2026-12-25) :** `DONE`

- [x] Configurer les variables d'environnement.
- [x] Préparer la connexion PostgreSQL.
- [x] Configurer les variables d'authentification.
- [x] Préparer la configuration Resend.
- [x] Préparer la configuration du stockage S3.
- [x] Séparer les configurations de développement et de production.
- [x] Valider les variables obligatoires au démarrage.

**Critères d'acceptation :**
- L'application détecte les variables manquantes.
- Aucun secret n'est versionné.
- Les environnements sont séparés.

---

# 4. Phase 1 — Base de données et fondations backend

**Objectif :** construire les fondations métier et les modèles de données.

## TASK-004 — PostgreSQL et Prisma

**Statut (2026-12-25) :** `DONE`

- [x] Configurer PostgreSQL.
- [x] Installer Prisma.
- [x] Configurer le schéma Prisma.
- [x] Définir les enums.
- [x] Définir les relations.
- [x] Définir les contraintes.
- [x] Définir les index.
- [x] Configurer les migrations.
- [x] Créer les premiers seeds.

**Critères d'acceptation :**
- Les migrations s'exécutent correctement.
- Les relations sont cohérentes.
- Les contraintes importantes sont appliquées.
- Les données de démonstration sont séparées des données réelles.

## TASK-005 — Validation du modèle de données

**Statut (2026-12-25) :** `DONE` (local ; validation avant production à refaire)

- [x] Vérifier le modèle User.
- [x] Vérifier les modèles Better Auth.
- [x] Vérifier Category et Tag.
- [x] Vérifier Article.
- [x] Vérifier ArticleRevision.
- [x] Vérifier EditorialReview.
- [x] Vérifier Media.
- [x] Vérifier ArticleMedia.
- [x] Vérifier Comment.
- [x] Vérifier les modèles publicitaires.
- [x] Vérifier Notification.
- [x] Vérifier AuditLog.
- [x] Vérifier SiteSetting.
- [x] Vérifier JournalistProfile.

**Critères d'acceptation :**
- Toutes les relations nécessaires sont déclarées.
- Les relations vers User sont complètes.
- Les contraintes de suppression sont cohérentes.
- Les index couvrent les principales requêtes.
- Le schéma est validé avant toute migration de production.

## TASK-006 — Services métier

**Statut (2026-12-25) :** `DONE`

- [x] Créer le module Users.
- [x] Créer le module Articles.
- [x] Créer le module Editorial.
- [x] Créer le module Categories.
- [x] Créer le module Media.
- [x] Créer le module Comments.
- [x] Créer le module Advertising.
- [x] Créer le module Notifications.
- [x] Créer le module Analytics.
- [x] Créer le module Settings.

**Critères d'acceptation :**
- Chaque module possède une responsabilité claire.
- Les règles métier ne sont pas dispersées dans les composants UI.
- Les opérations sensibles passent par les services métier.

---

# 5. Phase 2 — Authentification et autorisations

**Objectif :** sécuriser les accès au journal et au back-office.

## TASK-007 — Authentification Better Auth

**Statut (2026-12-25) :** `IN_PROGRESS` — aucun envoi réel via Resend testé

- [x] Installer Better Auth.
- [x] Configurer PostgreSQL.
- [x] Configurer les sessions.
- [x] Configurer les cookies.
- [ ] Configurer la vérification d'e-mail.
- [x] Configurer la récupération de mot de passe.
- [x] Configurer les invitations si nécessaire.
- [ ] Configurer Resend.
- [x] Créer les pages de connexion.
- [x] Créer les pages de récupération de compte.

**Critères d'acceptation :**
- Les utilisateurs peuvent se connecter.
- Les sessions sont sécurisées.
- Les comptes peuvent récupérer leur accès.
- Les routes privées sont protégées.

## TASK-008 — Gestion des rôles

**Statut (2026-12-25) :** `DONE`

- [x] Implémenter ADMIN.
- [x] Implémenter EDITOR_IN_CHIEF.
- [x] Implémenter JOURNALIST.
- [x] Créer les helpers d'autorisation.
- [x] Implémenter les contrôles côté serveur.
- [x] Vérifier la propriété des ressources.
- [x] Protéger les actions sensibles.
- [x] Préparer les tests d'autorisation.

**Critères d'acceptation :**
- Les rôles disposent des permissions définies.
- Un journaliste ne peut pas publier sans autorisation.
- Un utilisateur ne peut pas modifier son propre rôle.
- Les contrôles ne dépendent pas uniquement de l'interface.

## TASK-009 — Back-office sécurisé

**Statut (2026-12-25) :** `DONE`

- [x] Créer le layout administratif.
- [x] Créer la navigation selon les permissions.
- [x] Créer la page de connexion.
- [x] Créer la page d'accès refusé.
- [x] Créer la gestion des sessions.
- [x] Ajouter les informations du compte connecté.

**Critères d'acceptation :**
- Le back-office est inaccessible sans authentification.
- Les menus sont adaptés aux permissions.
- Les accès non autorisés sont refusés côté serveur.

---

# 6. Phase 3 — Design System et interface

**Objectif :** construire les fondations visuelles et les composants réutilisables.

## TASK-010 — Design tokens

**Statut (2026-12-25) :** `IN_PROGRESS`

- [x] Implémenter les couleurs.
- [x] Implémenter les typographies.
- [x] Implémenter les espacements.
- [x] Implémenter les rayons.
- [ ] Implémenter les ombres.
- [x] Définir les breakpoints.
- [ ] Configurer les thèmes si prévus.

**Critères d'acceptation :**
- Les tokens correspondent au document Design System.
- Les composants utilisent les variables partagées.

## TASK-011 — Composants UI

- [ ] Button.
- [ ] Input.
- [ ] Textarea.
- [ ] Select.
- [ ] Dialog.
- [ ] Dropdown.
- [ ] Badge.
- [ ] Card.
- [ ] Table.
- [ ] Pagination.
- [ ] Tabs.
- [ ] Toast.
- [ ] Skeleton.
- [ ] Empty state.
- [ ] Confirmation dialog.

**Critères d'acceptation :**
- Les composants sont réutilisables.
- Les états loading, error, disabled et success sont gérés.
- L'accessibilité de base est respectée.

## TASK-012 — Responsive design

- [ ] Adapter le site public aux mobiles.
- [ ] Adapter le back-office aux mobiles.
- [ ] Vérifier les tablettes.
- [ ] Vérifier les écrans desktop.
- [ ] Contrôler les débordements.
- [ ] Vérifier les menus mobiles.

**Critères d'acceptation :**
- Les principales pages sont utilisables sur mobile.
- Aucun élément essentiel ne sort de l'écran.
- Les interactions restent accessibles.

---

# 7. Phase 4 — Back-office éditorial

**Objectif :** permettre à GSM de gérer son journal quotidiennement.

## TASK-013 — Dashboard administratif

**Statut (2026-12-25) :** `DONE`

- [x] Créer les indicateurs principaux.
- [x] Afficher les articles en brouillon.
- [x] Afficher les articles en attente de validation.
- [x] Afficher les articles publiés.
- [x] Afficher les commentaires en attente.
- [x] Afficher les dernières activités.
- [x] Adapter les données selon les permissions.

**Critères d'acceptation :**
- Les indicateurs utilisent les données réelles.
- Les utilisateurs ne voient pas les informations non autorisées.

## TASK-014 — Gestion des articles

**Statut (2026-12-25) :** `DONE`

- [x] Créer la liste des articles.
- [x] Créer la recherche.
- [x] Créer les filtres.
- [x] Créer la pagination.
- [x] Créer la page de création.
- [x] Créer la page de modification.
- [x] Créer la prévisualisation.
- [x] Créer la suppression ou l'archivage.
- [x] Gérer les brouillons.
- [x] Gérer les métadonnées SEO.

**Critères d'acceptation :**
- Les articles peuvent être créés et modifiés.
- Les permissions sont respectées.
- Les brouillons ne sont pas publics.
- Les validations sont appliquées côté serveur.

## TASK-015 — Éditeur d'articles

**Statut (2026-12-25) :** `DONE`

- [x] Intégrer l'éditeur de contenu retenu.
- [x] Gérer les titres.
- [x] Gérer les paragraphes.
- [x] Gérer les images.
- [x] Gérer les citations.
- [x] Gérer les listes.
- [x] Gérer les liens.
- [x] Gérer les vidéos intégrées autorisées.
- [x] Gérer les légendes.
- [x] Gérer les blocs de contenu.
- [x] Prévoir la prévisualisation.

**Critères d'acceptation :**
- Le contenu est sauvegardé sans perte.
- Les blocs sont validés.
- Les contenus dangereux sont neutralisés.
- Le rendu public correspond à la prévisualisation.

## TASK-016 — Workflow éditorial

**Statut (2026-12-25) :** `DONE`

- [x] Implémenter DRAFT.
- [x] Implémenter SUBMITTED.
- [x] Implémenter CHANGES_REQUESTED.
- [x] Implémenter APPROVED.
- [x] Implémenter SCHEDULED.
- [x] Implémenter PUBLISHED.
- [x] Implémenter ARCHIVED.
- [x] Créer les actions de validation.
- [x] Créer les commentaires internes de révision.
- [x] Enregistrer les transitions.
- [x] Prévenir les transitions interdites.

**Critères d'acceptation :**
- Les transitions respectent les règles éditoriales.
- Chaque validation est auditée.
- Un journaliste ne peut pas contourner le workflow.

## TASK-017 — Gestion des catégories et tags

**Statut (2026-12-25) :** `DONE`

- [x] Créer les catégories.
- [x] Modifier les catégories.
- [x] Supprimer les catégories selon les règles de dépendance.
- [x] Gérer les tags.
- [x] Associer les catégories aux articles.
- [x] Associer les tags aux articles.

**Critères d'acceptation :**
- Les catégories sont visibles sur le site public.
- Les relations avec les articles sont cohérentes.
- Les suppressions ne créent pas de données orphelines.

## TASK-018 — Gestion des journalistes

**Statut (2026-12-25) :** `DONE`

- [x] Créer les profils journalistes.
- [x] Modifier les profils.
- [x] Gérer les biographies.
- [x] Gérer les photos de profil.
- [x] Associer les articles aux auteurs.
- [x] Créer les pages publiques des journalistes.

**Critères d'acceptation :**
- Les profils sont reliés aux comptes concernés.
- Les articles affichent leur auteur.
- Les informations privées ne sont pas exposées.

---

# 8. Phase 5 — Gestion des médias

**Objectif :** gérer les images, documents et médias éditoriaux.

## TASK-019 — Upload des médias

**Statut (2026-12-25) :** `IN_PROGRESS` — envoi S3 non testé sur un vrai fournisseur ; envoi via l'application, sans URL signée

- [x] Configurer le stockage S3-compatible.
- [x] Créer le système d'upload.
- [ ] Générer les URLs signées.
- [x] Valider les formats.
- [x] Valider les tailles.
- [x] Générer les noms de fichiers.
- [x] Enregistrer les métadonnées.
- [x] Contrôler les permissions.

**Critères d'acceptation :**
- Les médias sont stockés hors du serveur applicatif.
- Les fichiers interdits sont rejetés.
- Les ressources privées sont protégées.

## TASK-020 — Bibliothèque médias

**Statut (2026-12-25) :** `IN_PROGRESS` — filtre par type inutile tant que seules les images sont admises

- [x] Créer la liste des médias.
- [x] Ajouter la recherche.
- [ ] Ajouter les filtres.
- [x] Ajouter la prévisualisation.
- [x] Ajouter les métadonnées.
- [x] Ajouter la suppression sécurisée.
- [x] Associer les médias aux articles.

**Critères d'acceptation :**
- Les médias sont réutilisables.
- Les suppressions vérifient les dépendances.
- Les accès sont autorisés côté serveur.

---

# 9. Phase 6 — Site public

**Objectif :** construire l'expérience de lecture du journal numérique GSM.

## TASK-021 — Layout public

**Statut (2026-12-25) :** `DONE`

- [x] Créer le header.
- [x] Créer le menu principal.
- [x] Créer la navigation mobile.
- [x] Créer le footer.
- [x] Créer les espaces publicitaires.
- [x] Créer les composants de navigation.
- [x] Créer les composants d'article.

**Critères d'acceptation :**
- Le layout respecte le Design System.
- La navigation est fonctionnelle.
- Le responsive est validé.

## TASK-022 — Page d'accueil

**Statut (2026-12-25) :** `DONE`

- [x] Créer la section principale.
- [x] Afficher les actualités importantes.
- [x] Afficher les derniers articles.
- [x] Afficher les catégories.
- [x] Afficher les articles populaires si la donnée est disponible.
- [x] Intégrer les espaces publicitaires.
- [x] Gérer les états vides.

**Critères d'acceptation :**
- Les articles publiés sont affichés.
- Les brouillons ne sont jamais visibles.
- Les contenus sont ordonnés correctement.

## TASK-023 — Pages de catégories

**Statut (2026-12-25) :** `DONE`

- [x] Créer la page de catégorie.
- [x] Afficher les articles associés.
- [x] Ajouter la pagination.
- [x] Ajouter les métadonnées SEO.
- [x] Gérer les catégories inexistantes.

## TASK-024 — Pages d'articles

**Statut (2026-12-25) :** `DONE`

- [x] Créer la page article.
- [x] Afficher le titre.
- [x] Afficher le chapô.
- [x] Afficher l'image principale.
- [x] Afficher le contenu.
- [x] Afficher l'auteur.
- [x] Afficher la date.
- [x] Afficher les articles associés.
- [x] Afficher les espaces publicitaires.
- [x] Ajouter les boutons de partage.

**Critères d'acceptation :**
- Seuls les articles publiés sont accessibles.
- Le rendu est adapté aux mobiles.
- Les métadonnées SEO sont correctes.

## TASK-025 — Recherche publique

**Statut (2026-12-25) :** `DONE`

- [x] Créer la recherche.
- [x] Ajouter la validation de requête.
- [x] Rechercher dans les titres.
- [x] Rechercher dans les contenus.
- [x] Ajouter la pagination.
- [x] Gérer les résultats vides.
- [x] Limiter les abus.

## TASK-026 — Pages institutionnelles

**Statut (2026-12-25) :** `IN_PROGRESS` — pages prêtes, textes à fournir et valider par GSM

- [x] À propos.
- [x] Contact.
- [x] Politique de confidentialité.
- [x] Mentions légales.
- [x] Conditions d'utilisation.

**Critères d'acceptation :**
- Toutes les pages sont accessibles.
- Les informations institutionnelles sont validées avant publication.

---

# 10. Phase 7 — Commentaires et modération

**Objectif :** permettre aux lecteurs de participer tout en gardant le contrôle éditorial.

## TASK-027 — Soumission des commentaires

**Statut (2026-12-25) :** `DONE`

- [x] Créer le formulaire.
- [x] Valider les champs.
- [x] Enregistrer les commentaires en PENDING.
- [x] Ajouter le rate limiting.
- [x] Ajouter les contrôles anti-spam.
- [x] Ajouter les messages de confirmation.

## TASK-028 — Modération

**Statut (2026-12-25) :** `DONE`

- [x] Créer la liste des commentaires.
- [x] Créer les filtres.
- [x] Approuver un commentaire.
- [x] Rejeter un commentaire.
- [x] Signaler un commentaire.
- [x] Supprimer un commentaire.
- [x] Enregistrer les actions dans l'audit log.

**Critères d'acceptation :**
- Aucun commentaire non validé n'est public.
- Les actions de modération sont autorisées et auditées.

---

# 11. Phase 8 — Publicité

**Objectif :** gérer les espaces publicitaires et les campagnes commerciales.

## TASK-029 — Gestion des annonceurs

**Statut (2026-12-25) :** `IN_PROGRESS` — modification et désactivation d'un annonceur à faire

- [x] Créer les annonceurs.
- [ ] Modifier les annonceurs.
- [x] Gérer les coordonnées.
- [ ] Activer ou désactiver un annonceur.

## TASK-030 — Gestion des campagnes

**Statut (2026-12-25) :** `IN_PROGRESS` — modification d'une campagne à faire

- [x] Créer les campagnes.
- [ ] Modifier les campagnes.
- [x] Définir les dates.
- [x] Définir les emplacements.
- [x] Ajouter les créations publicitaires.
- [x] Activer ou désactiver les campagnes.
- [x] Gérer les statuts.

## TASK-031 — Diffusion publicitaire

**Statut (2026-12-25) :** `DONE`

- [x] Créer les emplacements.
- [x] Afficher les annonces actives.
- [x] Vérifier les périodes de diffusion.
- [x] Enregistrer les impressions.
- [x] Enregistrer les clics.
- [x] Prévenir les événements artificiels autant que possible.

## TASK-032 — Statistiques publicitaires

**Statut (2026-12-25) :** `DONE` (export non requis)

- [x] Afficher les impressions.
- [x] Afficher les clics.
- [x] Calculer le CTR.
- [ ] Filtrer par campagne.
- [x] Filtrer par période.
- [ ] Exporter les données si nécessaire.

**Critères d'acceptation :**
- Les campagnes actives sont diffusées selon leur configuration.
- Les campagnes expirées ne sont plus affichées.
- Les événements sont enregistrés sans exposer de données privées.

---

# 12. Phase 9 — Notifications

**Objectif :** informer les membres de la rédaction des événements importants.

## TASK-033 — Notifications internes

**Statut (2026-12-25) :** `DONE`

- [x] Créer les notifications.
- [x] Afficher les notifications.
- [x] Marquer comme lues.
- [x] Ajouter le compteur.
- [x] Gérer les notifications selon le rôle.

## TASK-034 — Notifications e-mail

**Statut (2026-12-25) :** `IN_PROGRESS` — aucun envoi réel testé

- [ ] Configurer Resend.
- [ ] Créer les templates.
- [x] Envoyer les invitations.
- [x] Envoyer les e-mails de récupération.
- [x] Notifier les soumissions d'articles.
- [x] Notifier les demandes de modification.
- [x] Notifier les publications importantes.

**Critères d'acceptation :**
- Les notifications sont envoyées aux bons destinataires.
- Les échecs d'envoi sont journalisés.
- Les secrets Resend restent côté serveur.

---

# 13. Phase 10 — SEO, performance et accessibilité

**Objectif :** optimiser la visibilité et l'expérience de lecture.

## TASK-035 — SEO technique

**Statut (2026-12-25) :** `IN_PROGRESS` — redirections inutiles tant que l'URL publiée est figée ; image de partage avec les Médias

- [x] Configurer les métadonnées.
- [x] Générer les sitemap XML.
- [x] Configurer robots.txt.
- [x] Ajouter les canonical URLs.
- [x] Ajouter Open Graph.
- [x] Ajouter les Twitter Cards.
- [x] Ajouter les données structurées adaptées aux articles.
- [x] Gérer les slugs.
- [ ] Prévoir les redirections après modification d'URL.

## TASK-036 — Performance

- [ ] Optimiser les images.
- [ ] Utiliser les formats modernes.
- [ ] Configurer le chargement différé.
- [ ] Optimiser les requêtes PostgreSQL.
- [ ] Vérifier les index.
- [ ] Limiter les requêtes inutiles.
- [ ] Vérifier le cache.
- [ ] Optimiser les pages publiques.

## TASK-037 — Accessibilité

- [ ] Vérifier les contrastes.
- [ ] Vérifier la navigation clavier.
- [ ] Ajouter les labels.
- [ ] Vérifier les états de focus.
- [ ] Ajouter les textes alternatifs.
- [ ] Vérifier les composants interactifs.
- [ ] Tester les principales pages avec un lecteur d'écran.

---

# 14. Phase 11 — Tests et assurance qualité

**Objectif :** garantir la stabilité du produit avant production.

## TASK-038 — Tests unitaires

- [ ] Tester les services métier.
- [ ] Tester les transitions éditoriales.
- [ ] Tester les permissions.
- [ ] Tester les validations.
- [ ] Tester les calculs publicitaires.
- [ ] Tester les règles de publication.

## TASK-039 — Tests d'intégration

- [ ] Tester PostgreSQL.
- [ ] Tester Prisma.
- [ ] Tester Better Auth.
- [ ] Tester les API.
- [ ] Tester les uploads.
- [ ] Tester Resend avec un environnement adapté.
- [ ] Tester les notifications.

## TASK-040 — Tests E2E

- [ ] Tester la connexion.
- [ ] Tester la création d'un article.
- [ ] Tester la soumission.
- [ ] Tester l'approbation.
- [ ] Tester la publication.
- [ ] Tester l'affichage public.
- [ ] Tester la modération.
- [ ] Tester les permissions.
- [ ] Tester les parcours mobiles principaux.

## TASK-041 — Tests de sécurité

- [ ] Tester les accès non autorisés.
- [ ] Tester les injections.
- [ ] Tester les XSS.
- [ ] Tester les uploads.
- [ ] Tester les protections CSRF.
- [ ] Tester le rate limiting.
- [ ] Tester les accès aux brouillons.
- [ ] Vérifier les secrets dans les bundles.
- [ ] Auditer les dépendances.

**Critères d'acceptation :**
- Aucun défaut critique ou élevé non traité.
- Les tests des parcours essentiels passent.
- Les permissions sont vérifiées automatiquement.

---

# 15. Phase 12 — Déploiement et production

**Objectif :** mettre GSM en production sur son infrastructure.

## TASK-042 — Préparation production

- [ ] Préparer l'environnement OVH.
- [ ] Préparer Dokploy.
- [ ] Configurer le domaine GSM.
- [ ] Configurer HTTPS.
- [ ] Configurer PostgreSQL.
- [ ] Configurer le stockage médias.
- [ ] Configurer Resend.
- [ ] Configurer les variables de production.
- [ ] Configurer les sauvegardes.

## TASK-043 — Dockerisation

**Statut (2026-12-25) :** `REVIEW` — image jamais construite (Docker arrêté) ; serveur autonome vérifié hors conteneur

- [x] Créer le Dockerfile.
- [x] Optimiser les étapes de build.
- [x] Utiliser un utilisateur non-root lorsque possible.
- [x] Ne pas inclure les secrets dans l'image.
- [ ] Vérifier les ports exposés.
- [ ] Vérifier le health check.

## TASK-044 — Déploiement Dokploy

- [ ] Connecter le dépôt Git.
- [ ] Configurer la branche de déploiement.
- [ ] Configurer les variables d'environnement.
- [ ] Configurer la base de données.
- [ ] Configurer les migrations.
- [ ] Configurer le domaine.
- [ ] Vérifier HTTPS.
- [ ] Vérifier les logs.
- [ ] Vérifier les health checks.

**Critères d'acceptation :**
- L'application est accessible sur le domaine officiel.
- Les services essentiels fonctionnent.
- Les migrations sont contrôlées.
- Les sauvegardes sont opérationnelles.

## TASK-045 — Validation de production

- [ ] Tester la connexion.
- [ ] Tester le back-office.
- [ ] Tester la création d'article.
- [ ] Tester le workflow éditorial.
- [ ] Tester la publication.
- [ ] Tester le site public.
- [ ] Tester les commentaires.
- [ ] Tester les publicités.
- [ ] Tester les e-mails.
- [ ] Vérifier les sauvegardes.
- [ ] Vérifier les performances.
- [ ] Vérifier les erreurs serveur.

La mise en production finale nécessite une validation explicite du responsable du projet.

---

# 16. Phase 13 — Stabilisation et livraison

**Objectif :** garantir une première version exploitable.

## TASK-046 — Corrections finales

- [ ] Corriger les bugs bloquants.
- [ ] Corriger les problèmes responsive.
- [ ] Corriger les problèmes d'accessibilité.
- [ ] Corriger les problèmes SEO.
- [ ] Optimiser les requêtes lentes.
- [ ] Vérifier les permissions.
- [ ] Vérifier les parcours éditoriaux.

## TASK-047 — Documentation

- [ ] README.md.
- [ ] Guide d'installation.
- [ ] Guide des variables d'environnement.
- [ ] Guide d'administration.
- [ ] Guide de rédaction.
- [ ] Guide de sauvegarde.
- [ ] Guide de restauration.
- [ ] Guide de déploiement.
- [ ] Procédure de gestion des incidents.

## TASK-048 — Livraison MVP

- [ ] Vérifier les critères du PRD.
- [ ] Vérifier les critères de sécurité.
- [ ] Vérifier les tests.
- [ ] Vérifier les données initiales.
- [ ] Vérifier les accès administrateurs.
- [ ] Vérifier le domaine.
- [ ] Valider le fonctionnement complet.
- [ ] Obtenir l'autorisation de livraison.

---

# 17. Ordre d'exécution recommandé

| Ordre | Phase | Priorité |
|---:|---|---|
| 1 | Préparation du projet | P0 |
| 2 | Base de données | P0 |
| 3 | Authentification et autorisations | P0 |
| 4 | Design System | P0 |
| 5 | Back-office éditorial | P0 |
| 6 | Gestion des médias | P0 |
| 7 | Site public | P0 |
| 8 | Commentaires | P1 |
| 9 | Publicité | P1 |
| 10 | Notifications | P1 |
| 11 | SEO et performance | P0 |
| 12 | Tests et sécurité | P0 |
| 13 | Déploiement | P0 |
| 14 | Stabilisation | P0 |

# 18. Définition de Done globale

Le MVP GSM est considéré comme terminé lorsque :

- [ ] Le site public est opérationnel.
- [ ] Le back-office est opérationnel.
- [ ] Les utilisateurs disposent de rôles fonctionnels.
- [ ] Les journalistes peuvent créer et soumettre des articles.
- [ ] Le rédacteur en chef peut valider et publier.
- [ ] Les articles publiés sont accessibles publiquement.
- [ ] Les catégories et tags fonctionnent.
- [ ] Les médias peuvent être téléversés et réutilisés.
- [ ] Les commentaires sont modérés.
- [ ] Les emplacements publicitaires fonctionnent.
- [ ] Les notifications essentielles fonctionnent.
- [ ] Le SEO de base est opérationnel.
- [ ] Les tests essentiels passent.
- [ ] Les protections de sécurité P0 sont implémentées.
- [ ] Les sauvegardes sont opérationnelles.
- [ ] Le déploiement est documenté et reproductible.

---

**Fin du document — `09_TASKS.md`**