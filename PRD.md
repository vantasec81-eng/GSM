# PRD — Journal numérique GSM

**Projet :** Plateforme de journalisme numérique GSM  
**Organisation :** Groupe Safen Médias (GSM)  
**Version :** 1.0  
**Date :** Décembre 2026  
**Type de produit :** Journal numérique avec système de gestion éditoriale (CMS)  
**Langue :** Français  
**Statut :** Proposition initiale à valider

---

# 1. Vision du produit

Créer pour le Groupe Safen Médias un journal numérique professionnel permettant de publier, organiser et diffuser des articles, actualités, reportages et contenus multimédias.

La plateforme doit réunir deux espaces complémentaires :

1. **Le journal public :** accessible aux lecteurs pour consulter les actualités et les publications de GSM.
2. **Le back-office rédactionnel :** réservé à l'équipe GSM pour rédiger, réviser, publier et administrer les contenus.

L'objectif est de donner à GSM une véritable présence médiatique numérique, avec une identité visuelle forte, une expérience de lecture moderne et une gestion éditoriale structurée.

# 2. Objectifs du produit

## 2.1 Objectifs principaux

- Publier des articles et actualités en temps réel.
- Organiser les publications par catégories.
- Permettre aux journalistes de rédiger et soumettre leurs articles.
- Permettre à la rédaction en chef de contrôler les publications.
- Modérer les commentaires des lecteurs.
- Monétiser le journal avec des espaces publicitaires.
- Améliorer la visibilité des publications sur Google.
- Permettre aux lecteurs de partager facilement les articles.

## 2.2 Indicateurs de réussite

| Indicateur | Objectif initial |
|---|---|
| Publication d'un article | Moins de 5 minutes après validation |
| Création d'un article | Interface simple |
| Modération des commentaires | Depuis le back-office |
| Responsive design | Mobile, tablette et ordinateur |
| SEO | Pages indexables et métadonnées |
| Gestion publicitaire | Espaces administrables |

# 3. Utilisateurs et rôles

Le système doit gérer trois rôles principaux.

## 3.1 Administrateur

- Gérer les utilisateurs et les rôles.
- Gérer les catégories et paramètres du journal.
- Administrer les publicités.
- Gérer les commentaires et les contenus.
- Consulter les statistiques et journaux d'activité.

## 3.2 Rédacteur en chef

- Consulter les articles soumis.
- Valider ou refuser les articles.
- Demander des corrections.
- Programmer les publications.
- Superviser le travail rédactionnel.

## 3.3 Journaliste

- Créer des articles.
- Modifier ses brouillons.
- Ajouter des images et vidéos.
- Soumettre ses articles à validation.
- Consulter l'état de ses publications.

**Règle de sécurité :** les permissions doivent être vérifiées côté serveur, pas uniquement dans l'interface.

# 4. Journal public

Le site public constitue la vitrine numérique de GSM.

## 4.1 Page d'accueil

La page d'accueil doit présenter :

- Le logo GSM et l'identité visuelle.
- Un menu de navigation.
- Une actualité principale mise en avant.
- Les dernières actualités.
- Les articles par catégorie.
- Les articles populaires.
- Les reportages et contenus multimédias.
- Les espaces publicitaires.
- Le pied de page avec les informations de GSM.

## 4.2 Pages de catégories

Chaque catégorie dispose d'une page dédiée.

Exemples de catégories proposées :

- Politique
- Économie
- Société
- International
- Culture
- Sport
- Technologie
- Santé
- Environnement

Les catégories pourront être modifiées depuis le back-office.

## 4.3 Page article

Chaque article doit comporter :

- Un titre.
- Un sous-titre ou résumé.
- Une image principale.
- Le nom du journaliste.
- La date de publication.
- La catégorie.
- Le contenu de l'article.
- Des images intégrées.
- Des vidéos intégrées si nécessaire.
- Des articles similaires.
- Des boutons de partage.
- Une section commentaires.
- Des emplacements publicitaires.

## 4.4 Autres pages publiques

- Recherche.
- À propos de GSM.
- Équipe rédactionnelle.
- Contact.
- Mentions légales.
- Politique de confidentialité.
- Politique de gestion des commentaires.

# 5. Gestion éditoriale

La gestion éditoriale constitue le cœur fonctionnel du produit.

## 5.1 Création d'un article

Le journaliste doit pouvoir créer un article avec les champs suivants :

| Champ | Description |
|---|---|
| Titre | Titre principal |
| Résumé | Présentation courte |
| Contenu | Texte riche de l'article |
| Catégorie | Catégorie de publication |
| Image principale | Image de couverture |
| Images secondaires | Images intégrées |
| Vidéo | Lien vidéo externe |
| Tags | Mots-clés |
| SEO title | Titre pour les moteurs de recherche |
| SEO description | Description SEO |

L'éditeur doit proposer les fonctionnalités essentielles : titres, paragraphes, listes, liens, citations, images et mise en forme.

## 5.2 Cycle de vie d'un article

Les statuts d'un article sont :

1. `draft` — Brouillon : l'article est en cours de rédaction.
2. `submitted` — Soumis à validation : le journaliste transmet son article.
3. `changes_requested` — Corrections demandées : retour au journaliste.
4. `approved` — Approuvé : l'article est prêt à être publié.
5. `scheduled` — Programmé : publication prévue à une date définie.
6. `published` — Publié : article visible publiquement.
7. `archived` — Archivé : article retiré du circuit de publication courant.

## 5.3 Règles de publication

- Un journaliste ne peut pas publier directement un article.
- Un article doit être approuvé avant publication.
- Un rédacteur en chef peut demander des modifications.
- Un article peut être programmé.
- Toute modification importante d'un article publié doit être traçable.
- La suppression et la dépublication doivent être réservées aux personnes autorisées.

# 6. Gestion des commentaires

Les commentaires sont activés sur les articles.

Fonctionnalités :

- Formulaire de commentaire.
- Nom ou pseudonyme du lecteur.
- Adresse e-mail non affichée publiquement.
- Commentaires en attente de modération.
- Approbation ou rejet.
- Suppression des commentaires inappropriés.
- Signalement des commentaires.
- Protection anti-spam et limitation des envois.

**Règle** (décision du 2026-12-25) : les commentaires paraissent immédiatement ; un modérateur peut les bloquer ou les supprimer, et l'administrateur peut désactiver les commentaires. Les messages pleins de liens restent masqués.

# 7. Gestion des publicités

GSM doit pouvoir monétiser son journal grâce à des espaces publicitaires.

## 7.1 Emplacements publicitaires

- Bannière sur la page d'accueil.
- Bannière entre les blocs d'articles.
- Publicité dans la barre latérale.
- Publicité dans les pages d'articles.
- Bannière en bas de page.

## 7.2 Gestion des campagnes

Chaque campagne doit comporter :

- Nom de la campagne.
- Annonceur.
- Image ou création publicitaire.
- URL de destination.
- Emplacement.
- Date de début.
- Date de fin.
- Statut : brouillon, active, suspendue ou terminée.

Le système pourra enregistrer les impressions et les clics.

Les publicités doivent être clairement identifiées comme telles.

# 8. Médias et vidéos

La plateforme doit permettre :

- L'importation d'images.
- La gestion des images de couverture.
- La réutilisation des médias.
- La compression et l'optimisation des images.
- L'ajout de légendes et de textes alternatifs.
- L'intégration de vidéos externes.

Pour le MVP, les vidéos peuvent être intégrées depuis YouTube ou un autre fournisseur compatible, sans développer immédiatement un système d'hébergement vidéo propriétaire.

# 9. Recherche et référencement SEO

## 9.1 Recherche

Les lecteurs doivent pouvoir rechercher :

- Un article par titre.
- Un mot-clé.
- Une catégorie.
- Un journaliste.

## 9.2 SEO

Chaque article doit disposer de :

- URL lisible.
- Titre SEO.
- Description SEO.
- Image de partage.
- Métadonnées Open Graph.
- Données structurées adaptées aux articles.
- Sitemap XML.
- Fichier robots.txt.

Les pages publiques doivent être accessibles aux moteurs de recherche.

# 10. Back-office

## 10.1 Tableau de bord

Le tableau de bord présente :

- Nombre total d'articles.
- Articles en brouillon.
- Articles en attente de validation.
- Articles publiés.
- Commentaires en attente.
- Statistiques de consultation.
- Dernières activités rédactionnelles.

## 10.2 Modules du back-office

| Module | Fonction |
|---|---|
| Tableau de bord | Vue générale |
| Articles | Créer et gérer les publications |
| Catégories | Organiser les actualités |
| Médias | Gérer les images et vidéos |
| Commentaires | Modérer les lecteurs |
| Publicités | Gérer les campagnes |
| Utilisateurs | Gérer l'équipe |
| Statistiques | Suivre les performances |
| Paramètres | Configurer le journal |

# 11. Exigences non fonctionnelles

## 11.1 Performance

- Chargement rapide sur les connexions mobiles.
- Images optimisées.
- Pagination ou chargement progressif des articles.
- Mise en cache des pages publiques lorsque cela est approprié.

## 11.2 Sécurité

- Authentification sécurisée.
- Contrôle d'accès par rôle.
- Protection contre les injections et attaques courantes.
- Validation des données côté serveur.
- Protection anti-spam.
- Journalisation des actions sensibles.
- Sauvegardes régulières.
- Gestion sécurisée des sessions.

## 11.3 Compatibilité

- Chrome.
- Firefox.
- Safari.
- Edge.
- Android et iOS.

## 11.4 Accessibilité

Viser les recommandations WCAG 2.2 AA : contrastes lisibles, navigation clavier, textes alternatifs et structure sémantique.

# 12. Périmètre du MVP

Le MVP doit permettre à GSM de fonctionner réellement comme un journal numérique, sans développer immédiatement toutes les fonctionnalités avancées.

## P0 — Indispensable au lancement

- Site public responsive.
- Page d'accueil.
- Pages catégories.
- Pages articles.
- Recherche simple.
- Authentification du personnel.
- Gestion des rôles.
- Création et édition des articles.
- Validation éditoriale.
- Publication immédiate et programmée.
- Gestion des médias.
- Modération des commentaires.
- Gestion des espaces publicitaires.
- SEO essentiel.
- Paramètres du journal.

## P1 — Améliorations après lancement

- Statistiques détaillées.
- Gestion avancée des campagnes publicitaires.
- Notifications éditoriales.
- Profils journalistes.
- Articles populaires et recommandations.
- Historique avancé des révisions.

## P2 — Évolutions futures

- Application mobile.
- Newsletter.
- Notifications push.
- Abonnements lecteurs.
- Espace partenaire.
- Analyses éditoriales avancées.

# 13. Critères d'acceptation du MVP

Le MVP est considéré comme fonctionnel lorsque :

1. Un administrateur peut créer les comptes des membres de l'équipe.
2. Un journaliste peut rédiger et soumettre un article.
3. Un rédacteur en chef peut approuver ou demander des corrections.
4. Un article approuvé peut être publié ou programmé.
5. Un lecteur peut consulter les articles sans compte.
6. Un lecteur peut soumettre un commentaire.
7. Un modérateur peut approuver ou rejeter un commentaire.
8. Un administrateur peut créer et gérer une campagne publicitaire.
9. Les articles sont accessibles par catégorie et par recherche.
10. Les pages sont utilisables sur mobile et ordinateur.
11. Les métadonnées SEO sont correctement générées.
12. Les permissions empêchent les actions non autorisées.

# 14. Hypothèses et décisions à confirmer

Les éléments suivants sont proposés, mais doivent être confirmés avant l'architecture technique.

| Sujet | Proposition |
|---|---|
| Nom public | GSM / Groupe Safen Médias |
| Langue | Français uniquement |
| Public cible | Sénégal et francophonie |
| Commentaires | Publiés immédiatement, modération après coup |
| Publicités | Espaces administrables |
| Vidéos | Intégration externe au MVP |
| Comptes lecteurs | Non nécessaires au MVP |
| Abonnements | Hors MVP |
| Domaine | Domaine propre à GSM, à confirmer |

# 15. Définition finale du produit

Le journal numérique GSM est une plateforme composée de deux environnements :

- **Un média en ligne moderne**, permettant aux lecteurs de consulter les actualités, les articles, les reportages et les contenus multimédias.
- **Un système de gestion rédactionnelle**, permettant à GSM de contrôler toute sa chaîne éditoriale, de la rédaction à la publication, avec modération et monétisation publicitaire.

Le MVP doit privilégier la simplicité, la fiabilité, la qualité de lecture et la facilité de publication.

---

**Fin du document — PRD GSM v1.0**