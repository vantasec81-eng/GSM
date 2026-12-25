# 08 — Security Architecture

**Projet :** Journal numérique GSM  
**Fichier :** `08_Security_Architecture.md`  
**Version :** 1.0  
**Statut :** Spécification technique initiale  
**Stack :** Next.js · TypeScript · PostgreSQL · Prisma · Better Auth · OVH · Dokploy

---

## 1. Objectif

Ce document définit les exigences et les mécanismes de sécurité du journal numérique GSM.

Les objectifs principaux sont :

- Protéger les comptes des utilisateurs et des membres de la rédaction.
- Empêcher les accès non autorisés au back-office.
- Garantir l'intégrité des articles et du workflow éditorial.
- Protéger les données personnelles et les informations internes.
- Sécuriser les fichiers, images et médias téléversés.
- Prévenir les attaques contre les API et le site public.
- Garantir la traçabilité des opérations sensibles.
- Préserver la disponibilité du journal numérique.

La sécurité doit être intégrée dès la conception et non ajoutée uniquement après le développement.

## 2. Principes de sécurité

GSM adopte les principes suivants :

| Principe | Application |
|---|---|
| Least privilege | Chaque utilisateur possède uniquement les permissions nécessaires. |
| Defense in depth | Plusieurs couches de protection indépendantes. |
| Secure by default | Les accès sont refusés par défaut. |
| Zero trust | Chaque opération sensible doit être vérifiée côté serveur. |
| Data minimization | Collecter uniquement les données nécessaires. |
| Fail securely | Une erreur ne doit jamais ouvrir un accès non autorisé. |
| Auditability | Les opérations sensibles doivent être traçables. |
| Separation of concerns | Séparation des responsabilités entre les modules. |

## 3. Modèle de menaces

### 3.1 Acteurs

| Acteur | Menaces potentielles |
|---|---|
| Visiteur anonyme | Spam, abus des commentaires, scraping. |
| Lecteur inscrit | Tentatives d'accès à des données privées. |
| Journaliste | Compromission de compte, modification non autorisée. |
| Rédacteur en chef | Compromission de privilèges éditoriaux. |
| Administrateur | Compromission de l'administration globale. |
| Attaquant externe | Injection SQL, XSS, CSRF, brute force, DDoS. |
| Prestataire externe | Compromission d'un service tiers ou d'une clé API. |
| Utilisateur malveillant interne | Abus de permissions ou fuite de données. |

### 3.2 Principaux risques

| Risque | Impact | Priorité |
|---|---|---|
| Compromission d'un compte administrateur | Critique | P0 |
| Accès non autorisé au back-office | Critique | P0 |
| Injection SQL | Critique | P0 |
| XSS dans les articles ou commentaires | Élevé | P0 |
| Publication non autorisée d'un article | Élevé | P0 |
| Téléversement de fichiers malveillants | Élevé | P0 |
| Fuite de données personnelles | Élevé | P0 |
| Brute force sur l'authentification | Élevé | P0 |
| Spam et abus des commentaires | Moyen | P1 |
| Abus du système publicitaire | Moyen | P1 |
| Indisponibilité du site | Élevé | P1 |

## 4. Architecture des frontières de confiance

Les composants doivent être séparés selon leur niveau de confiance.

```text
INTERNET
   |
   v
HTTPS / Reverse Proxy
   |
   v
NEXT.JS APPLICATION
   |
   +--------------------+
   |                    |
   v                    v
PUBLIC WEBSITE       ADMIN BACK-OFFICE
   |                    |
   v                    v
PUBLIC SERVICES      AUTHORIZATION LAYER
   |                    |
   +----------+---------+
              |
              v
       BUSINESS SERVICES
              |
       +------+------+
       |             |
       v             v
   POSTGRESQL     STORAGE S3
       |
       v
   AUDIT LOGS

External services:
- Better Auth
- Resend
- Object storage provider
```

### Règles

- Le navigateur ne doit jamais accéder directement à PostgreSQL.
- Les secrets ne doivent jamais être exposés au client.
- Les fichiers privés ne doivent pas être accessibles publiquement sans autorisation.
- Les opérations administratives doivent être exécutées côté serveur.
- Les services externes doivent être considérés comme des frontières de confiance distinctes.

## 5. Authentification

### 5.1 Solution retenue

Better Auth est utilisé pour gérer :

- L'inscription et la connexion.
- Les sessions.
- Les cookies d'authentification.
- La gestion des comptes.
- La vérification d'adresse e-mail.
- La récupération de compte.
- Les éventuelles fonctionnalités MFA.

La configuration doit être conforme à la version de Better Auth effectivement installée.

### 5.2 Politique des mots de passe

Exigences :

- Longueur minimale recommandée : 12 caractères.
- Autoriser les mots de passe longs.
- Ne pas imposer de changements périodiques arbitraires.
- Ne jamais stocker un mot de passe en clair.
- Utiliser le mécanisme de hachage sécurisé fourni par la solution d'authentification.
- Limiter les tentatives de connexion.
- Prévoir une récupération de compte sécurisée.

Les mots de passe compromis ou trop courants doivent être refusés lorsque cela est techniquement possible.

### 5.3 Sessions

Les sessions doivent respecter les règles suivantes :

- Cookies `HttpOnly`.
- Cookies `Secure` en production.
- Politique `SameSite` adaptée au fonctionnement de l'application.
- Expiration après une période d'inactivité définie.
- Révocation des sessions après changement de mot de passe.
- Possibilité de déconnecter toutes les sessions.
- Vérification de session côté serveur sur chaque opération protégée.

Une session valide ne signifie pas automatiquement qu'un utilisateur possède les permissions nécessaires.

### 5.4 Comptes administrateurs

Les comptes ADMIN doivent bénéficier d'une protection renforcée :

- MFA obligatoire si la solution et le parcours d'authentification le permettent.
- Accès réservé aux comptes explicitement autorisés.
- Limitation stricte des tentatives de connexion.
- Journalisation des connexions et échecs.
- Révocation rapide des sessions en cas de compromission.

Les invitations à rejoindre l'équipe doivent être à usage unique et expirer après une durée définie.

## 6. Autorisation et contrôle d'accès

### 6.1 Rôles

Les rôles de référence sont :

- `ADMIN`
- `EDITOR_IN_CHIEF`
- `JOURNALIST`

### 6.2 Matrice de permissions

| Action | ADMIN | EDITOR_IN_CHIEF | JOURNALIST |
|---|---:|---:|---:|
| Accéder au back-office | Oui | Oui | Oui |
| Créer un article | Oui | Oui | Oui |
| Modifier ses articles | Oui | Oui | Oui |
| Modifier les articles des autres | Oui | Oui | Non |
| Soumettre un article | Oui | Oui | Oui |
| Approuver un article | Oui | Oui | Non |
| Publier un article | Oui | Oui | Non |
| Programmer une publication | Oui | Oui | Non |
| Gérer les catégories | Oui | Oui | Non |
| Modérer les commentaires | Oui | Oui | Non |
| Gérer les utilisateurs | Oui | Non | Non |
| Gérer les paramètres globaux | Oui | Non | Non |
| Gérer les campagnes publicitaires | Oui | Selon permission | Non |
| Consulter les journaux d'audit | Oui | Selon permission | Non |

Cette matrice constitue une base. Les permissions doivent être implémentées explicitement et testées côté serveur.

### 6.3 Règles obligatoires

1. Ne jamais se fier uniquement à l'interface pour contrôler les permissions.
2. Vérifier le rôle de l'utilisateur côté serveur.
3. Vérifier la propriété de chaque ressource lorsque nécessaire.
4. Refuser toute opération dont l'autorisation ne peut pas être établie.
5. Ne jamais accepter un rôle transmis directement par le navigateur.
6. Ne pas permettre à un journaliste de s'attribuer un rôle supérieur.

Exemple conceptuel :

```ts
async function updateArticle(
  userId: string,
  articleId: string,
  input: UpdateArticleInput
) {
  const user = await requireAuthenticatedUser(userId);

  const article = await articleRepository.findById(articleId);

  if (!article) {
    throw new NotFoundError();
  }

  const canEdit =
    user.role === "ADMIN" ||
    user.role === "EDITOR_IN_CHIEF" ||
    (
      user.role === "JOURNALIST" &&
      article.authorId === user.id &&
      article.status === "DRAFT"
    );

  if (!canEdit) {
    throw new ForbiddenError();
  }

  return articleRepository.update(articleId, input);
}
```

Cet exemple illustre le principe de contrôle. Il ne constitue pas une implémentation complète.

## 7. Sécurité des contenus éditoriaux

Les articles peuvent contenir du texte, des liens, des images et des éléments intégrés.

### 7.1 Protection XSS

GSM doit prévenir les attaques Cross-Site Scripting.

Exigences :

- Échapper automatiquement les contenus textuels.
- Ne jamais rendre du HTML arbitraire sans assainissement.
- Utiliser une bibliothèque reconnue de sanitization HTML si le HTML est autorisé.
- Interdire les scripts et attributs HTML dangereux.
- Valider les URL des liens et médias intégrés.
- Assainir les contenus avant leur affichage public.

Les contenus provenant des utilisateurs doivent toujours être considérés comme non fiables.

### 7.2 Éditeur de contenu

Le format de stockage de l'article doit être défini explicitement.

Recommandation :

- Utiliser un format structuré de type JSON pour les blocs éditoriaux.
- Valider les blocs côté serveur.
- Autoriser uniquement les types de blocs supportés.
- Assainir les contenus lors du rendu.
- Éviter le stockage de scripts HTML personnalisés.

### 7.3 Publication

Seuls les utilisateurs autorisés peuvent :

- Approuver un article.
- Publier un article.
- Programmer une publication.
- Modifier un article déjà publié selon les règles éditoriales.

Chaque changement de statut doit être contrôlé côté serveur et enregistré dans l'historique éditorial.

## 8. Sécurité des fichiers et médias

Les utilisateurs autorisés peuvent téléverser des images et autres médias destinés aux articles.

### 8.1 Validation des fichiers

Contrôles obligatoires :

- Vérifier le type MIME réel du fichier.
- Vérifier son extension.
- Contrôler sa taille.
- Générer un nom de fichier aléatoire.
- Refuser les fichiers exécutables.
- Refuser les formats non autorisés.
- Ne jamais utiliser directement le nom fourni par l'utilisateur comme chemin de stockage.

Formats recommandés pour le MVP :

| Format | Usage |
|---|---|
| JPEG | Photographies |
| PNG | Images et illustrations |
| WebP | Images optimisées |
| AVIF | Images optimisées si le pipeline le supporte |
| PDF | Documents éditoriaux autorisés |

La liste finale doit être définie dans la configuration du système.

### 8.2 Stockage

- Utiliser un stockage compatible S3.
- Ne pas enregistrer les fichiers dans le dossier public du serveur applicatif.
- Séparer les médias publics des documents privés.
- Utiliser des URLs signées pour les ressources privées.
- Contrôler les permissions avant de générer une URL de téléchargement.

### 8.3 Protection supplémentaire

Lorsque cela est disponible :

- Scanner les fichiers avec un antivirus.
- Supprimer les métadonnées sensibles des images lorsque nécessaire.
- Limiter les dimensions des images.
- Réencoder les images avant publication.
- Protéger les opérations de suppression et de remplacement.

Un fichier téléversé ne doit jamais être exécuté par le serveur.

## 9. Sécurité des API

Toutes les API doivent appliquer les contrôles suivants.

### 9.1 Validation des entrées

Utiliser Zod ou une bibliothèque de validation équivalente.

Chaque entrée doit être validée :

- Paramètres d'URL.
- Paramètres de requête.
- Corps JSON.
- Identifiants.
- Filtres.
- Données de formulaires.

Ne jamais transmettre directement des données utilisateur à Prisma sans validation et contrôle métier.

### 9.2 Protection contre les injections SQL

- Utiliser Prisma avec des requêtes paramétrées.
- Éviter les requêtes SQL brutes lorsque cela n'est pas nécessaire.
- Si du SQL brut est nécessaire, utiliser exclusivement des paramètres liés.
- Ne jamais concaténer directement une entrée utilisateur dans une requête SQL.

### 9.3 Rate limiting

Mettre en place des limites sur les routes sensibles :

| Route | Protection |
|---|---|
| Connexion | Limite stricte |
| Récupération de mot de passe | Limite stricte |
| Inscription | Limite stricte |
| Commentaires | Limite par IP et par utilisateur |
| Recherche | Limite raisonnable |
| Tracking publicitaire | Limite anti-abus |
| Upload | Limite de fréquence et de taille |

Le mécanisme de rate limiting doit fonctionner dans l'environnement de déploiement retenu. Il ne faut pas dépendre uniquement d'une mémoire locale du processus Next.js, car plusieurs instances peuvent être utilisées.

### 9.4 CSRF et CORS

- Utiliser les protections CSRF adaptées aux cookies d'authentification.
- Vérifier l'origine des requêtes sensibles.
- Ne pas activer CORS de manière globale et permissive.
- Autoriser uniquement les origines nécessaires.
- Ne pas utiliser `Access-Control-Allow-Origin: *` pour les routes privées avec authentification par cookies.

### 9.5 Gestion des erreurs

Les API ne doivent jamais exposer :

- Stack traces en production.
- Requêtes SQL internes.
- Secrets.
- Variables d'environnement.
- Informations sensibles sur les utilisateurs.
- Détails internes de l'infrastructure.

Les erreurs doivent être journalisées côté serveur avec un identifiant de corrélation.

## 10. Sécurité des commentaires

Les commentaires sont activés avec modération.

### 10.1 Règles

- Tout commentaire public commence avec le statut `PENDING`.
- Aucun commentaire ne devient visible sans validation.
- Les utilisateurs ne peuvent pas modifier les statuts de modération.
- Les commentaires doivent être assainis avant affichage.
- Les liens doivent être validés.
- Les abus répétés doivent être limités.

### 10.2 Anti-spam

Prévoir :

- Rate limiting.
- Détection de soumissions répétitives.
- Champ honeypot si pertinent.
- Détection des liens suspects.
- Possibilité de bloquer une adresse IP ou un compte.
- CAPTCHA adaptatif si le spam devient important.

Les mécanismes anti-spam ne doivent pas empêcher inutilement les lecteurs légitimes de commenter.

## 11. Sécurité publicitaire

Les espaces publicitaires doivent être protégés contre les abus.

Exigences :

- Seuls les administrateurs autorisés peuvent gérer les campagnes.
- Vérifier les URL des annonces.
- Valider les images publicitaires.
- Limiter les formats publicitaires autorisés.
- Ne jamais exécuter de JavaScript fourni par un annonceur.
- Enregistrer les événements de clic et d'impression sans exposer de données privées.
- Prévenir les événements publicitaires artificiels autant que possible.

Les publicités ne doivent pas pouvoir modifier le contenu éditorial ni accéder aux données des utilisateurs.

## 12. Protection des données

### 12.1 Données sensibles à protéger

- Identifiants des comptes.
- Adresses e-mail.
- Informations de session.
- Données de contact.
- Historique de connexion.
- Informations internes de rédaction.
- Brouillons non publiés.
- Journaux d'administration.

### 12.2 Principes

- Collecter uniquement les données nécessaires.
- Limiter l'accès aux données personnelles.
- Définir une durée de conservation.
- Permettre la suppression ou l'anonymisation lorsque cela est applicable.
- Ne jamais exposer les informations privées dans les API publiques.
- Ne pas enregistrer de mots de passe, tokens ou secrets dans les logs.

### 12.3 Confidentialité et conformité

GSM doit définir une politique de confidentialité claire et des règles de conservation adaptées à son activité.

Les obligations légales applicables au Sénégal, notamment celles relatives à la protection des données personnelles, devront être vérifiées avant la mise en production.

L'implémentation de ces contrôles ne constitue pas à elle seule une certification de conformité légale.

## 13. Sécurité PostgreSQL

### 13.1 Accès

- PostgreSQL ne doit pas être directement exposé à Internet.
- Les connexions doivent être limitées aux composants autorisés.
- Utiliser un compte applicatif dédié.
- Ne pas utiliser le compte superuser pour l'application.
- Limiter les privilèges SQL au strict nécessaire.

### 13.2 Secrets

Les identifiants PostgreSQL doivent être conservés dans les variables d'environnement sécurisées du déploiement.

Ils ne doivent jamais apparaître dans :

- Le code source.
- Les fichiers commités.
- Les logs.
- Les réponses API.
- Les bundles frontend.

### 13.3 Sauvegardes

Prévoir :

- Sauvegardes automatiques.
- Sauvegardes avant migration importante.
- Conservation de plusieurs versions.
- Stockage séparé de la production.
- Protection contre les suppressions accidentelles.
- Tests périodiques de restauration.

Une sauvegarde n'est considérée comme fiable qu'après vérification de sa possibilité de restauration.

## 14. Sécurité des secrets et services externes

Services concernés :

- Better Auth.
- Resend.
- PostgreSQL.
- Stockage S3.
- Infrastructure OVH.
- Domaine et DNS.

### Exigences

- Utiliser des secrets différents pour chaque environnement.
- Ne jamais réutiliser une clé compromise.
- Prévoir une procédure de rotation.
- Limiter les permissions des clés API.
- Ne jamais exposer une clé secrète dans le navigateur.
- Utiliser des variables serveur uniquement.
- Vérifier les signatures des webhooks lorsqu'ils sont utilisés.

Les variables publiques Next.js doivent être limitées aux valeurs réellement destinées au navigateur.

## 15. Sécurité de l'infrastructure

### 15.1 HTTPS

- HTTPS obligatoire en production.
- Redirection HTTP vers HTTPS.
- Certificats TLS valides.
- Renouvellement automatique des certificats.
- Cookies sécurisés en production.

### 15.2 Serveur OVH

- Maintenir le système à jour.
- Désactiver les services inutiles.
- Limiter les ports ouverts.
- Utiliser SSH avec clés.
- Désactiver l'accès SSH par mot de passe lorsque possible.
- Éviter la connexion SSH directe en root.
- Restreindre l'accès administratif.

### 15.3 Docker et Dokploy

- Utiliser des images officielles ou vérifiées.
- Éviter les images non maintenues.
- Épingler les versions importantes.
- Ne pas exécuter les conteneurs en mode privilégié sans nécessité.
- Limiter les permissions des conteneurs.
- Ne pas intégrer de secrets dans les images.
- Séparer les services applicatifs et la base de données.
- Ne pas exposer les ports internes inutilement.

### 15.4 En-têtes HTTP

Configurer les en-têtes de sécurité adaptés :

- `Strict-Transport-Security`
- `Content-Security-Policy`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy`
- `Permissions-Policy`
- `frame-ancestors` via CSP

La politique CSP doit être testée avec les fonctionnalités réelles du site avant d'être appliquée strictement. Éviter les autorisations générales telles que `unsafe-eval` ou `unsafe-inline` lorsque des alternatives sûres existent.

## 16. Journalisation et audit

Les opérations sensibles doivent produire des événements d'audit.

### 16.1 Événements à enregistrer

- Connexion réussie.
- Échec de connexion.
- Déconnexion.
- Modification de rôle.
- Création d'utilisateur.
- Désactivation d'utilisateur.
- Création d'article.
- Modification d'article.
- Approbation d'article.
- Publication.
- Déprogrammation.
- Suppression.
- Modération d'un commentaire.
- Modification des campagnes publicitaires.
- Modification des paramètres globaux.

### 16.2 Contenu d'un événement

Chaque événement devrait contenir :

- Identifiant de l'événement.
- Identifiant de l'acteur.
- Type d'action.
- Type de ressource.
- Identifiant de la ressource.
- Date et heure.
- Résultat.
- Adresse IP si nécessaire et proportionnée.
- Métadonnées non sensibles.

### 16.3 Intégrité

- Les utilisateurs ordinaires ne peuvent pas modifier les journaux.
- Les opérations sensibles doivent être journalisées dans un mécanisme indépendant de leur succès apparent.
- Les secrets et données sensibles ne doivent pas être enregistrés.
- Les journaux doivent avoir une politique de conservation définie.

## 17. Sécurité des dépendances et du code

### 17.1 Dépendances

- Maintenir les dépendances à jour.
- Surveiller les vulnérabilités connues.
- Éviter les packages abandonnés.
- Limiter les dépendances inutiles.
- Examiner les dépendances avant leur introduction.

### 17.2 CI/CD

Le pipeline doit intégrer progressivement :

1. Vérification TypeScript.
2. Lint.
3. Tests unitaires.
4. Tests d'intégration.
5. Audit des dépendances.
6. Build de production.
7. Tests de sécurité applicative ciblés.

Aucun secret de production ne doit être disponible dans une étape de CI qui n'en a pas besoin.

### 17.3 Revue de code

Les changements concernant les éléments suivants doivent être examinés avec une attention particulière :

- Authentification.
- Autorisation.
- Workflow de publication.
- Uploads.
- Requêtes SQL.
- Gestion des secrets.
- Configuration serveur.
- Modération.

## 18. Sauvegarde et continuité

GSM doit définir les objectifs suivants :

| Indicateur | Objectif initial |
|---|---|
| RPO | 24 heures maximum |
| RTO | 8 heures maximum |
| Sauvegarde PostgreSQL | Quotidienne |
| Sauvegarde avant migration | Obligatoire |
| Test de restauration | Mensuel |
| Surveillance de disponibilité | Continue |

Ces objectifs sont des cibles initiales et doivent être validés selon les capacités réelles de l'infrastructure.

Les fichiers médias doivent également être sauvegardés ou bénéficier d'une stratégie de réplication adaptée.

## 19. Gestion des incidents

En cas d'incident de sécurité :

### Phase 1 — Détection

- Identifier l'alerte.
- Déterminer les ressources affectées.
- Évaluer la gravité.
- Préserver les journaux disponibles.

### Phase 2 — Containment

- Révoquer les sessions compromises.
- Désactiver les comptes concernés.
- Révoquer les clés API exposées.
- Isoler les composants compromis si nécessaire.
- Bloquer les sources d'attaque identifiées.

### Phase 3 — Éradication

- Identifier la cause.
- Corriger la vulnérabilité.
- Supprimer les accès non autorisés.
- Vérifier l'intégrité des données.

### Phase 4 — Recovery

- Restaurer les services.
- Vérifier les fonctionnalités sensibles.
- Contrôler les comptes et permissions.
- Surveiller les activités suspectes.

### Phase 5 — Post-incident

- Documenter l'incident.
- Identifier les défaillances.
- Définir les mesures correctives.
- Mettre à jour les procédures de sécurité.

## 20. Tests de sécurité

Les tests suivants doivent être réalisés avant la mise en production.

| Test | Résultat attendu |
|---|---|
| Accès anonyme au back-office | Refusé |
| Journaliste tentant d'approuver un article | Refusé |
| Journaliste modifiant l'article d'un autre | Refusé |
| Utilisateur modifiant son rôle via API | Refusé |
| Injection SQL dans la recherche | Aucun effet SQL non autorisé |
| XSS dans un commentaire | Contenu dangereux neutralisé |
| Upload d'un fichier exécutable | Refusé |
| Upload d'un fichier trop volumineux | Refusé |
| Brute force sur la connexion | Limité |
| Accès direct à un média privé | Refusé sans autorisation |
| Publication sans permission | Refusée |
| Lecture des brouillons par un visiteur | Refusée |
| Accès aux secrets depuis le frontend | Impossible |
| Modification d'un audit log par un utilisateur | Refusée |
| Appel API sans session valide | Refusé pour les routes privées |

## 21. Priorisation de l'implémentation

### P0 — Obligatoire pour le MVP

- Authentification sécurisée.
- RBAC côté serveur.
- Vérification de propriété des ressources.
- Protection des routes administratives.
- Validation des entrées.
- Protection XSS et SQL injection.
- Sécurité des uploads.
- Rate limiting sur les routes sensibles.
- HTTPS et cookies sécurisés.
- Gestion sécurisée des secrets.
- Journalisation des opérations sensibles.
- Sauvegarde PostgreSQL.
- Protection des brouillons et contenus non publiés.

### P1 — Renforcement

- MFA obligatoire pour les administrateurs.
- Scanner antivirus pour les uploads.
- Détection avancée du spam.
- Surveillance de disponibilité.
- Alertes de sécurité.
- Tests automatisés de sécurité.
- Politique CSP stricte.
- Vérification régulière de restauration.

### P2 — Améliorations futures

- Détection comportementale avancée.
- Centralisation des logs.
- Protection anti-DDoS renforcée.
- Analyse automatisée des vulnérabilités.
- Gestion avancée des incidents.
- Audit de sécurité externe.

## 22. Critères d'acceptation

L'architecture de sécurité GSM est considérée comme implémentée pour le MVP lorsque :

- [ ] Les utilisateurs non authentifiés ne peuvent pas accéder aux routes privées.
- [ ] Les permissions sont vérifiées côté serveur.
- [ ] Les rôles ne peuvent pas être modifiés par un utilisateur non autorisé.
- [ ] Les journalistes ne peuvent pas approuver ou publier leurs articles sans permission.
- [ ] Les brouillons restent privés.
- [ ] Les entrées sont validées côté serveur.
- [ ] Les contenus affichés sont protégés contre les XSS.
- [ ] Les fichiers téléversés sont contrôlés.
- [ ] Les routes sensibles disposent d'une protection contre les abus.
- [ ] Les secrets ne sont pas exposés au frontend.
- [ ] PostgreSQL n'est pas exposé publiquement.
- [ ] Les événements sensibles sont audités.
- [ ] Les sauvegardes sont automatisées.
- [ ] Une restauration a été testée.
- [ ] Les communications de production utilisent HTTPS.

## 23. Références techniques

- OWASP Top 10 : https://owasp.org/www-project-top-ten/
- OWASP ASVS : https://owasp.org/www-project-application-security-verification-standard/
- OWASP Cheat Sheet Series : https://cheatsheetseries.owasp.org/
- Next.js Security : https://nextjs.org/docs/app/guides/authentication
- Better Auth : https://www.better-auth.com/docs
- Prisma Security : https://www.prisma.io/docs
- MDN HTTP Security : https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Security

---

**Fin du document — `08_Security_Architecture.md`**