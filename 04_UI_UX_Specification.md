# 04 — UI/UX Specification
## Journal numérique GSM — Groupe Safen Médias

| Information | Valeur |
|---|---|
| Projet | Journal numérique GSM |
| Document | Spécification UI/UX |
| Fichier | `04_UI_UX_Specification.md` |
| Version | 1.0 |
| Statut | Spécification de conception |
| Langue du produit | Français |
| Cibles | Lecteurs, journalistes, rédacteurs en chef, administrateurs |

---

# 1. Objectif du document

Ce document définit les règles d'expérience utilisateur (UX), d'interface utilisateur (UI), d'identité visuelle et de comportement des interfaces du journal numérique GSM.

Il sert de référence pour :

- La conception des maquettes.
- L'intégration frontend.
- La création du système de composants.
- La cohérence visuelle entre le site public et le back-office.
- La validation de l'expérience utilisateur.
- Les tests d'ergonomie et d'accessibilité.

L'interface doit transmettre trois valeurs fondamentales :

1. **Crédibilité journalistique** : donner confiance dans l'information publiée.
2. **Lisibilité** : rendre la lecture confortable sur tous les appareils.
3. **Modernité** : proposer une expérience fluide, professionnelle et adaptée aux usages numériques.

# 2. Principes UX fondamentaux

## 2.1 Simplicité

L'utilisateur doit pouvoir comprendre rapidement :

- Où se trouvent les dernières actualités.
- Comment accéder aux différentes rubriques.
- Comment lire un article.
- Comment retrouver une information.
- Comment contacter GSM.

L'interface doit éviter les interactions inutiles et les éléments décoratifs qui nuisent à la lecture.

## 2.2 Priorité au contenu

Le contenu éditorial est l'élément central du produit.

Les images, publicités, animations et éléments graphiques ne doivent jamais empêcher la lecture des articles.

## 2.3 Hiérarchie visuelle

Chaque page doit avoir une hiérarchie claire :

1. Identité GSM.
2. Navigation principale.
3. Contenu éditorial prioritaire.
4. Contenu secondaire.
5. Publicités.
6. Informations institutionnelles.

## 2.4 Cohérence

Les mêmes composants doivent conserver les mêmes comportements et apparences sur l'ensemble du site.

Le back-office peut adopter une présentation plus fonctionnelle, tout en conservant l'identité visuelle GSM.

## 2.5 Mobile-first

La conception doit commencer par les écrans mobiles.

Le site doit rester parfaitement utilisable sur les smartphones, qui constituent un support important de consultation de l'actualité.

# 3. Direction artistique

## 3.1 Identité visuelle

L'interface doit s'appuyer sur le logo officiel GSM fourni pour le projet.

Le logo est la référence principale pour finaliser les couleurs et les éléments graphiques.

La direction artistique recherchée :

- Journalistique.
- Moderne.
- Sérieuse.
- Dynamique.
- Épurée.
- Professionnelle.

Éviter une apparence de blog personnel ou de template générique.

## 3.2 Palette de couleurs

La palette ci-dessous constitue une proposition de départ. Elle devra être ajustée après validation du logo officiel.

| Rôle | Couleur | Code |
|---|---|---|
| Couleur principale | Rouge profond | `#B5121B` |
| Couleur principale sombre | Rouge foncé | `#790D14` |
| Texte principal | Noir profond | `#171717` |
| Texte secondaire | Gris foncé | `#666666` |
| Fond principal | Blanc | `#FFFFFF` |
| Fond secondaire | Gris très clair | `#F5F5F5` |
| Bordures | Gris clair | `#E5E5E5` |
| Succès | Vert | `#15803D` |
| Avertissement | Ambre | `#D97706` |
| Erreur | Rouge | `#DC2626` |

### Règles d'utilisation

- Le rouge est réservé aux éléments de marque, aux accents et aux actions importantes.
- Le noir sert à structurer les titres et les contenus.
- Le blanc reste le fond dominant.
- Le gris permet de séparer visuellement les zones.
- Les couleurs de statut doivent être utilisées de façon cohérente.

Ne pas utiliser plusieurs couleurs fortes sur un même écran sans justification fonctionnelle.

## 3.3 Typographie

La typographie doit privilégier la lisibilité.

Polices proposées :

- Titres : `Inter` ou `Manrope`.
- Corps de texte : `Inter`.
- Éléments d'interface : `Inter`.

Hiérarchie typographique indicative :

| Élément | Desktop | Mobile |
|---|---:|---:|
| Titre principal | 40–48 px | 30–36 px |
| Titre de section | 28–32 px | 24–28 px |
| Titre d'article | 32–40 px | 26–32 px |
| Titre de carte | 18–22 px | 17–20 px |
| Corps d'article | 18–20 px | 17–19 px |
| Texte secondaire | 14–16 px | 13–15 px |
| Métadonnées | 12–14 px | 12–13 px |

Le corps des articles doit privilégier une hauteur de ligne confortable, généralement comprise entre 1.6 et 1.8.

## 3.4 Iconographie

Utiliser une bibliothèque cohérente d'icônes.

Les icônes doivent :

- Être simples et reconnaissables.
- Garder une taille cohérente.
- Être accompagnées d'un libellé lorsque leur signification n'est pas évidente.
- Ne pas remplacer les textes importants.

## 3.5 Photographies et médias

Les visuels éditoriaux doivent être de bonne qualité.

Règles :

- Utiliser des images adaptées au contexte de l'article.
- Conserver un ratio cohérent pour les cartes d'articles.
- Éviter les images déformées.
- Prévoir un texte alternatif.
- Utiliser le recadrage `object-fit: cover` pour les vignettes.
- Préserver le ratio original lorsque l'image est affichée dans un article.

Les images doivent être optimisées pour le chargement, avec des formats modernes lorsque disponibles.

# 4. Système de design

## 4.1 Grille

Le site public utilise une grille responsive.

Configuration indicative :

- Largeur maximale du contenu : 1280 px.
- Marges horizontales desktop : 32 px.
- Marges horizontales tablette : 24 px.
- Marges horizontales mobile : 16 px.
- Espacement entre colonnes : 24 px.
- Espacement entre sections : 48 à 72 px.

## 4.2 Rayons et bordures

- Cartes : 8 à 12 px.
- Boutons : 6 à 8 px.
- Champs de formulaire : 6 à 8 px.
- Modales : 12 px.
- Bordures : 1 px.

Éviter les interfaces excessivement arrondies qui donnent une apparence de réseau social ou d'application ludique.

## 4.3 Espacements

Utiliser une échelle cohérente basée sur 4 px :

`4, 8, 12, 16, 24, 32, 48, 64, 80`

Les espacements doivent favoriser la respiration visuelle.

## 4.4 Boutons

Prévoir les variantes suivantes :

- Primary : action principale.
- Secondary : action secondaire.
- Outline : action alternative.
- Ghost : action discrète.
- Destructive : action dangereuse.

Chaque bouton doit disposer de :

- État normal.
- État hover.
- État focus.
- État disabled.
- État loading si l'action nécessite un traitement.

## 4.5 Champs de formulaire

Chaque champ doit comporter :

- Un label visible.
- Une indication de saisie si nécessaire.
- Une validation.
- Un message d'erreur compréhensible.
- Un état disabled lorsque nécessaire.

Ne pas utiliser uniquement le placeholder comme label.

# 5. Architecture UX du site public

## 5.1 En-tête principal

L'en-tête est visible sur toutes les pages publiques.

Il comprend :

- Logo GSM.
- Navigation principale.
- Accès à la recherche.
- Accès aux réseaux sociaux si configurés.
- Menu mobile.

La navigation principale doit rester simple.

Rubriques proposées :

- Accueil.
- Politique.
- Économie.
- Société.
- International.
- Culture.
- Sport.
- Technologie.

Les rubriques pourront être administrées depuis le back-office.

### Bandeau d'actualité

Un bandeau d'actualité peut afficher un titre prioritaire ou une information importante.

Il doit être administrable et ne doit pas devenir une animation permanente gênant la lecture.

## 5.2 Page d'accueil

La page d'accueil constitue la vitrine éditoriale de GSM.

### Structure

1. En-tête.
2. Bandeau d'actualité.
3. Article principal.
4. Dernières actualités.
5. Sections par catégorie.
6. Reportages et contenus multimédias.
7. Articles populaires.
8. Espaces publicitaires.
9. Newsletter, si activée.
10. Pied de page.

### Article principal

Il doit présenter :

- Une image principale.
- Une catégorie.
- Un titre fort.
- Un résumé court.
- Une date de publication.
- Un lien vers l'article.

L'article principal doit être visuellement distinct des autres actualités.

### Dernières actualités

Présenter les articles récents dans une grille de cartes.

Chaque carte comprend :

- Image.
- Catégorie.
- Titre.
- Date.
- Résumé facultatif.

### Sections par catégorie

Chaque catégorie possède :

- Un titre.
- Une sélection d'articles.
- Un lien « Voir toutes les actualités ».

### Articles populaires

Afficher les articles les plus consultés selon les données disponibles.

Ne pas présenter des statistiques inventées ou non calculées.

## 5.3 Page catégorie

La page catégorie affiche les articles d'une rubrique.

Structure :

- Fil d'Ariane.
- Nom de la catégorie.
- Description facultative.
- Article mis en avant.
- Liste des articles.
- Pagination ou chargement progressif.

Les filtres doivent rester simples et compréhensibles.

## 5.4 Page article

La page article est l'écran de lecture le plus important.

### Structure

1. Fil d'Ariane.
2. Catégorie.
3. Titre.
4. Résumé ou introduction.
5. Auteur.
6. Date de publication.
7. Image principale.
8. Corps de l'article.
9. Partage.
10. Tags.
11. Articles liés.
12. Commentaires.
13. Publicités, dans les emplacements autorisés.

### Règles de lecture

- Le texte doit être confortable à lire.
- La largeur du contenu éditorial doit être limitée.
- Les paragraphes doivent être suffisamment espacés.
- Les intertitres doivent structurer l'article.
- Les images doivent pouvoir être affichées sans déformation.
- Les publicités ne doivent pas interrompre excessivement la lecture.

### Partage

Prévoir des actions de partage adaptées aux plateformes utilisées par le public :

- WhatsApp.
- Facebook.
- X.
- Copier le lien.

Le partage doit être accessible depuis mobile et desktop.

## 5.5 Recherche

La recherche doit être accessible depuis l'en-tête.

Elle permet de rechercher :

- Titres.
- Contenus d'articles.
- Tags.
- Catégories.
- Auteurs.

L'écran de résultats doit afficher :

- La requête.
- Le nombre de résultats lorsque disponible.
- Les articles correspondants.
- Un état vide si aucun résultat n'est trouvé.

## 5.6 Page journaliste

Chaque journaliste dispose d'une page publique contenant :

- Nom.
- Photo facultative.
- Biographie.
- Fonction.
- Liste des articles publiés.

Les informations personnelles non destinées à la publication ne doivent jamais être exposées.

## 5.7 Reportages et vidéos

Prévoir une page dédiée aux contenus multimédias.

Elle peut présenter :

- Reportages.
- Interviews.
- Vidéos.
- Galeries photographiques.

Pour le MVP, les vidéos peuvent être intégrées depuis un fournisseur externe plutôt que stockées directement sur le serveur GSM.

## 5.8 Pages institutionnelles

Prévoir :

- À propos.
- Contact.
- Mentions légales.
- Politique de confidentialité.
- Conditions d'utilisation.

Le contenu de ces pages doit être administrable.

# 6. Publicités et expérience de lecture

Les publicités font partie du modèle économique de GSM.

Elles doivent être visibles sans détériorer l'expérience éditoriale.

## 6.1 Emplacements

Emplacements possibles :

- Bannière sur la page d'accueil.
- Emplacement entre les sections de la page d'accueil.
- Emplacement dans les pages catégorie.
- Emplacement dans les articles.
- Emplacement dans le pied de page.

## 6.2 Règles UX

- Chaque publicité doit être identifiable comme publicité.
- Ne jamais imiter un article éditorial.
- Ne pas utiliser de publicité intrusive en plein écran.
- Ne pas provoquer de déplacement brutal du contenu au chargement.
- Respecter les dimensions définies pour chaque emplacement.
- Prévoir un comportement responsive.

Les publicités ne doivent pas prendre le dessus sur les titres et les contenus journalistiques.

# 7. Commentaires

Les commentaires paraissent immédiatement et sont modérables après coup (décision du 2026-12-25).

## 7.1 Interface publique

Chaque commentaire affiche :

- Nom public de l'auteur.
- Date.
- Contenu.
- Éventuellement une réponse.

Le formulaire de commentaire contient :

- Nom.
- Adresse e-mail.
- Message.
- Acceptation des conditions applicables.

L'adresse e-mail ne doit pas être affichée publiquement.

## 7.2 États possibles

- En attente de modération.
- Publié.
- Refusé.
- Signalé.

Un commentaire soumis ne doit pas apparaître publiquement avant validation.

Afficher une confirmation claire après soumission.

# 8. Architecture UX du back-office

Le back-office doit être conçu comme un outil professionnel de gestion éditoriale.

Il doit permettre à une équipe de gérer efficacement les contenus, sans complexité inutile.

## 8.1 Structure générale

Le back-office comprend :

- Sidebar de navigation.
- Barre supérieure.
- Zone de contenu.
- Profil utilisateur.
- Notifications.
- Actions contextuelles.

La sidebar peut être réduite sur desktop et transformée en menu mobile.

## 8.2 Navigation

Sections proposées :

1. Tableau de bord.
2. Articles.
3. Validation éditoriale.
4. Catégories.
5. Médias.
6. Commentaires.
7. Publicités.
8. Journalistes.
9. Utilisateurs.
10. Statistiques.
11. Paramètres.

Les menus et actions disponibles dépendent des permissions de l'utilisateur.

## 8.3 Tableau de bord

Le tableau de bord doit fournir une vue synthétique de l'activité.

Indicateurs possibles :

- Articles publiés.
- Articles en brouillon.
- Articles en attente de validation.
- Commentaires en attente.
- Articles programmés.
- Consultations sur une période définie.

Les statistiques doivent provenir des données réelles.

Prévoir une zone « Activité récente » et une zone « Actions à effectuer ».

## 8.4 Gestion des articles

La liste des articles affiche :

- Titre.
- Catégorie.
- Auteur.
- Statut.
- Date de création.
- Date de publication.
- Dernière modification.

Actions disponibles selon les permissions :

- Créer.
- Modifier.
- Prévisualiser.
- Soumettre à validation.
- Approuver.
- Demander une correction.
- Programmer.
- Publier.
- Archiver.

Prévoir :

- Recherche.
- Filtres par statut.
- Filtres par catégorie.
- Filtres par auteur.
- Tri.
- Pagination.

## 8.5 Éditeur d'article

L'éditeur doit être clair et centré sur la rédaction.

### Organisation

**Zone principale :**
- Titre.
- Résumé.
- Contenu.
- Intertitres.
- Images intégrées.
- Citations.
- Liens.

**Panneau latéral :**
- Catégorie.
- Tags.
- Image principale.
- Auteur.
- Statut.
- Date de publication.
- Paramètres SEO.

### Actions principales

- Enregistrer le brouillon.
- Prévisualiser.
- Soumettre à validation.
- Programmer ou publier selon les permissions.

### UX rédactionnelle

- Signaler les modifications non enregistrées.
- Fournir un retour après sauvegarde.
- Préserver le contenu en cas d'erreur.
- Demander confirmation avant une action destructive.
- Afficher clairement le statut éditorial.

## 8.6 Validation éditoriale

La validation doit permettre au rédacteur en chef de consulter rapidement les articles soumis.

Chaque élément affiche :

- Titre.
- Auteur.
- Date de soumission.
- Catégorie.
- Statut.

Actions :

- Ouvrir l'article.
- Approuver.
- Demander des corrections.
- Consulter l'historique des révisions.

Lors d'une demande de correction, un commentaire explicatif doit être saisi.

## 8.7 Gestion des médias

L'interface médias doit permettre :

- Importer une image.
- Visualiser les fichiers.
- Rechercher un média.
- Modifier les métadonnées.
- Ajouter un texte alternatif.
- Consulter les médias associés aux articles.

Prévoir une grille de miniatures et une vue détaillée.

Les fichiers non utilisés doivent pouvoir être identifiés sans être supprimés automatiquement.

## 8.8 Modération des commentaires

La page de modération affiche :

- Commentaire.
- Article associé.
- Auteur public.
- Date.
- Statut.

Actions :

- Approuver.
- Refuser.
- Signaler.
- Consulter le contexte.

Les actions doivent être auditables.

## 8.9 Gestion publicitaire

La gestion publicitaire doit permettre :

- Créer un annonceur.
- Créer une campagne.
- Définir les dates.
- Associer une création publicitaire.
- Choisir un emplacement.
- Activer ou suspendre une campagne.
- Consulter les statistiques disponibles.

L'interface doit différencier clairement les campagnes actives, planifiées, terminées et suspendues.

## 8.10 Gestion des utilisateurs

La gestion des utilisateurs permet :

- Consulter les utilisateurs.
- Créer un compte.
- Modifier un rôle.
- Désactiver un compte.
- Réactiver un compte.
- Consulter les informations nécessaires à l'administration.

Les rôles doivent être présentés de façon compréhensible.

Une modification de rôle doit demander confirmation.

## 8.11 Statistiques

Les statistiques peuvent présenter :

- Consultations des articles.
- Articles les plus consultés.
- Évolution du trafic.
- Activité éditoriale.
- Performances des campagnes publicitaires.

Les périodes doivent être sélectionnables.

Les graphiques doivent rester lisibles et ne pas masquer les valeurs importantes.

# 9. Responsive Design

Le site doit être utilisable sur toutes les tailles d'écran.

## 9.1 Breakpoints indicatifs

| Format | Largeur |
|---|---:|
| Mobile | < 640 px |
| Tablette | 640–1023 px |
| Desktop | 1024–1279 px |
| Large desktop | ≥ 1280 px |

Ces valeurs constituent des points de départ et pourront être ajustées pendant l'intégration.

## 9.2 Mobile

Sur mobile :

- Navigation sous forme de menu compact.
- Cartes en une colonne ou grille adaptée.
- Titres lisibles sans débordement.
- Boutons facilement accessibles.
- Formulaires adaptés au tactile.
- Images responsives.
- Publicités adaptées à la largeur disponible.

La lecture d'un article doit rester confortable sans zoom manuel.

## 9.3 Tablette

Sur tablette :

- Navigation adaptée à la largeur.
- Grilles de deux colonnes lorsque pertinent.
- Sidebar du back-office rétractable.
- Formulaires organisés en colonnes lorsque l'espace le permet.

## 9.4 Desktop

Sur desktop :

- Utilisation de la grille complète.
- Sidebar persistante dans le back-office.
- Mise en page éditoriale multi-colonnes.
- Espacement généreux.
- Largeur de lecture contrôlée.

# 10. États d'interface

Chaque composant interactif doit définir ses différents états.

## 10.1 Chargement

Prévoir :

- Skeletons pour les cartes.
- Indicateur de chargement pour les formulaires.
- Feedback visuel pour les opérations longues.

Éviter les écrans blancs sans explication.

## 10.2 État vide

Exemples :

- Aucun article trouvé.
- Aucun commentaire en attente.
- Aucune campagne publicitaire.
- Aucun média importé.

Chaque état vide doit expliquer la situation et proposer une action pertinente lorsque cela est possible.

## 10.3 Erreur

Les messages d'erreur doivent être :

- Compréhensibles.
- Précis.
- Non techniques pour les utilisateurs finaux.
- Accompagnés d'une action corrective lorsque possible.

Ne jamais afficher de stack trace ou de données internes.

## 10.4 Succès

Après une action réussie, afficher une confirmation :

- Article enregistré.
- Article soumis.
- Commentaire approuvé.
- Campagne créée.
- Média importé.

La confirmation doit être visible sans interrompre inutilement le travail.

## 10.5 Confirmation des actions sensibles

Demander une confirmation avant :

- Supprimer un article.
- Archiver un contenu.
- Supprimer un média.
- Désactiver un utilisateur.
- Modifier un rôle.
- Suspendre une campagne.

Les actions irréversibles doivent être particulièrement explicites.

# 11. Accessibilité

L'objectif est de respecter les recommandations WCAG 2.2 niveau AA.

Exigences :

- Contraste suffisant entre texte et fond.
- Navigation au clavier.
- Focus visible.
- Labels accessibles.
- Textes alternatifs pour les images pertinentes.
- Structure correcte des titres.
- Boutons et liens compréhensibles.
- Messages d'erreur associés aux champs.
- Pas de dépendance exclusive à la couleur.
- Respect de `prefers-reduced-motion`.

Les éléments interactifs doivent être suffisamment grands pour une utilisation tactile confortable.

# 12. SEO et partage

Les interfaces doivent faciliter le référencement naturel et le partage des contenus.

Prévoir :

- Titres SEO configurables.
- Meta descriptions.
- URLs lisibles.
- Open Graph.
- Twitter Cards.
- Images de partage.
- Données structurées adaptées aux articles.
- Fil d'Ariane.
- Sitemap.
- Pages d'erreur appropriées.

Les métadonnées doivent être cohérentes entre la page affichée et les informations partagées sur les réseaux sociaux.

# 13. Performance perçue

La rapidité fait partie de l'expérience utilisateur.

Exigences :

- Chargement progressif des images.
- Images responsives.
- Limitation des scripts tiers.
- Réservation de l'espace des médias pour limiter les décalages visuels.
- Chargement différé des éléments non prioritaires.
- Priorisation du contenu principal.
- Animations limitées et utiles.

Objectifs UX :

- Afficher rapidement le contenu principal.
- Éviter les changements brusques de mise en page.
- Maintenir une navigation fluide.
- Éviter les interactions bloquées par des traitements secondaires.

# 14. Composants UI à développer

## 14.1 Site public

- PublicHeader
- MobileNavigation
- BreakingNewsBanner
- MainArticleCard
- ArticleCard
- ArticleList
- CategorySection
- CategoryBadge
- ArticleMetadata
- ArticleContent
- JournalistCard
- SearchDialog
- ShareButtons
- CommentForm
- CommentList
- AdvertisementSlot
- NewsletterForm
- PublicFooter
- Breadcrumbs
- Pagination

## 14.2 Back-office

- AdminShell
- AdminSidebar
- AdminHeader
- DashboardMetricCard
- DataTable
- TableFilters
- ArticleEditor
- ArticleStatusBadge
- EditorialReviewPanel
- MediaUploader
- MediaLibrary
- CommentModerationPanel
- CampaignForm
- UserRoleSelector
- StatisticsChart
- ConfirmDialog
- EmptyState
- LoadingState
- ErrorState
- ToastNotification

Les composants doivent être réutilisables et respecter les règles du système de design.

# 15. Règles de micro-interaction

Les animations doivent être discrètes et fonctionnelles.

Exemples autorisés :

- Transition légère au survol d'une carte.
- Ouverture fluide d'un menu.
- Confirmation visuelle après une action.
- Indicateur de chargement.
- Transition entre les états d'un bouton.

Éviter :

- Animations permanentes.
- Défilements automatiques agressifs.
- Effets qui ralentissent la lecture.
- Transitions longues.
- Animations décoratives inutiles.

# 16. Sécurité UX

L'expérience utilisateur doit aussi renforcer la sécurité.

- Les utilisateurs doivent voir uniquement les actions autorisées.
- Les pages privées doivent demander une authentification.
- Les formulaires sensibles doivent afficher des validations.
- Les actions importantes doivent demander confirmation.
- Les sessions expirées doivent être gérées proprement.
- Les erreurs d'autorisation doivent être compréhensibles.

Masquer une action dans l'interface ne remplace jamais le contrôle des permissions côté serveur.

# 17. Critères d'acceptation UI/UX

La conception est considérée comme validée lorsque :

- [ ] Le site public respecte l'identité GSM.
- [ ] Le logo officiel est correctement intégré.
- [ ] La page d'accueil met clairement en avant les actualités.
- [ ] Les pages catégorie sont lisibles et structurées.
- [ ] La page article offre une lecture confortable.
- [ ] La recherche possède des états de chargement, de résultat et d'absence de résultat.
- [ ] Les publicités sont identifiables et non intrusives.
- [ ] Les commentaires ne sont visibles qu'après modération.
- [ ] Le back-office permet de comprendre rapidement les tâches éditoriales.
- [ ] L'éditeur d'article distingue clairement les actions et les statuts.
- [ ] Les permissions sont reflétées dans les interfaces.
- [ ] Les interfaces sont responsives.
- [ ] Les formulaires possèdent des validations et messages explicites.
- [ ] Les états vides, erreurs, chargements et succès sont définis.
- [ ] Les exigences d'accessibilité sont prises en compte.
- [ ] Les pages publiques disposent des éléments SEO nécessaires.

# 18. Livrables de conception attendus

Avant l'intégration complète, les livrables UI/UX attendus sont :

1. Maquette de la page d'accueil desktop.
2. Maquette de la page d'accueil mobile.
3. Maquette d'une page catégorie.
4. Maquette d'une page article.
5. Maquette de la recherche.
6. Maquette du tableau de bord back-office.
7. Maquette de la liste des articles.
8. Maquette de l'éditeur d'article.
9. Maquette de la validation éditoriale.
10. Maquette de la modération des commentaires.
11. Maquette de la gestion publicitaire.
12. Système de design et bibliothèque de composants.

# 19. Cohérence avec les autres documents

Cette spécification doit être appliquée en cohérence avec :

- `01_PRD_GSM.md` : besoins fonctionnels et périmètre produit.
- `02_TAD_Architecture_Technique.md` : architecture technique.
- `03_Database_Schema.md` : données et relations métier.

En cas de contradiction, les exigences fonctionnelles validées du PRD et les décisions d'architecture validées doivent être prises en compte avant toute modification de conception.

---

**Fin du document 04 — UI/UX Specification GSM**