# GSM — Journal numérique du Groupe Safen Médias

## Démarrage local

Prérequis : Node.js ≥ 22 et PostgreSQL 16.

```bash
npm install
cp .env.example .env        # puis renseigner les valeurs
createdb gsm_dev && createdb gsm_test
npm run db:deploy && npm run db:seed
ADMIN_EMAIL=vous@exemple.sn ADMIN_NAME="Votre Nom" npm run admin:create
npm run dev                 # http://localhost:3000/connexion
```

Sans `RESEND_API_KEY` en développement, les e-mails s'affichent dans la console et le lien d'invitation
s'affiche à l'administrateur. Sans `S3_BUCKET`, les images sont stockées dans `.data/uploads`.

## Contrôles

```bash
npm run typecheck && npm run lint && npm test && npm run test:e2e && npm run build
```

`npm test` et `npm run test:e2e` **vident** la base `gsm_test` (ou `TEST_DATABASE_URL`, obligatoirement suffixée `_test`).
Première exécution e2e : `npx playwright install chromium`.

## Tâches planifiées

À appeler chaque minute depuis un cron, avec `Authorization: Bearer $CRON_SECRET` :

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<domaine>/api/v1/internal/publish-scheduled
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<domaine>/api/v1/internal/process-outbox
```

La première publie les articles programmés, la seconde envoie les e-mails en attente.

## Version d'essai pour le client

`compose.yaml` lance PostgreSQL, les migrations et l'application, sans S3 ni Resend (`TEST_MODE`).
Variables à définir : `POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET`, `CRON_SECRET` (`openssl rand -hex 32`
chacune) et `APP_URL` (adresse HTTPS exacte du site). Dans Dokploy : service « Compose », domaine sur
le service `app`, port 3000. Sans Dokploy : `docker compose up -d --build` derrière un proxy HTTPS.

Administrateur, une seule fois :
`docker compose run --rm -e ADMIN_EMAIL=… -e ADMIN_NAME=… setup npx tsx --conditions=react-server scripts/create-admin.ts`

Limites : aucun e-mail envoyé (le lien d'invitation s'affiche à l'administrateur, et « mot de passe
oublié » ne fonctionne pas), pas de sauvegarde, publication programmée inactive sans cron, site non
indexé. Ne pas l'utiliser comme production.

## Déploiement (Dokploy)

1. Base PostgreSQL 16 non exposée sur Internet, avec un compte applicatif dédié.
2. Variables de `.env.example` (e-mails et S3 obligatoires en production).
3. Migrations, avant chaque mise en ligne qui en contient, après sauvegarde :
   `docker build --target tools -t gsm-tools .` puis `docker run --env-file prod.env gsm-tools`
4. Premier déploiement : données de référence (`… gsm-tools npx prisma db seed`) et administrateur
   (`docker run -it --env-file prod.env -e ADMIN_EMAIL=… -e ADMIN_NAME=… gsm-tools npx tsx --conditions=react-server scripts/create-admin.ts`).
5. Application : image par défaut du `Dockerfile`, port 3000, santé sur `/api/health`.

Image construite et parcours d'essai vérifié en local le 2026-12-25 ; jamais déployée sur un serveur.

## Avant la production

- Compte PostgreSQL applicatif dédié, non superuser.
- Le reverse proxy doit écraser `X-Forwarded-For` (la limitation de débit en dépend).
- CSP stricte, double authentification des administrateurs, sauvegardes et test de restauration : **à faire**.
- Vérifier les obligations sénégalaises sur les données personnelles (e-mails des commentateurs).
- La migration de recherche exécute `CREATE EXTENSION unaccent` (droit `CREATE` requis sur la base).
- Renseigner `NEXT_PUBLIC_SITE_URL` avec l'adresse publique.
- Pages publiques rendues à chaque requête (un retrait est immédiat) ; mise en cache à étudier selon le trafic.
- La recherche n'a pas d'index dédié : à ajouter quand le volume d'articles le justifiera.

## Fuseaux horaires

La connexion PostgreSQL est forcée en UTC (`src/lib/db/options.ts`). Sans cela, les dates sont décalées
dès que le serveur n'est pas en UTC. Tout nouveau client Prisma doit utiliser `poolOptions`.

## Décisions prises à l'implémentation (à confirmer)

| Sujet | Choix | Raison |
|---|---|---|
| Workflow | Sans statut `IN_REVIEW` (présent dans 06 §8.1) | CLAUDE.md, PRD et schéma concordent |
| Publicités, rédacteur en chef | Refusé | Aucun mécanisme d'attribution n'est spécifié |
| Modération, rédacteur en chef | Autorisée | CLAUDE.md §7, PRD |
| Session | Expire après 8 h d'inactivité | Durée non spécifiée |
| Schéma | Ajout de `ad_campaign_placements`, `rate_limits`, relations manquantes | API §12.2, sécurité §9.3, TASK-005 |
| Modules métier | `src/modules/` (le TAD propose `features/`) | CLAUDE.md et 06 |
| Couleurs | Palette provisoire | Logo officiel non fourni |
| Éditeur | Blocs JSON + `**gras**`, `*italique*`, `[lien](url)`, sans dépendance | Aucun éditeur retenu dans les documents ; aucun HTML stocké |
| Visibilité | Un journaliste ne voit que ses articles | Moindre privilège |
| Suppression | Logique ; interdite après publication (archivage) | Conservation de l'historique |
| Envoi d'images | Par l'application, et non par URL signée (07 §10.2) | Contrôle du format réel et réencodage avant stockage |
| Médias | Images seulement (pas de PDF) ; bibliothèque commune à la rédaction | Besoin éditorial du MVP |
| Invitations | Lien à usage unique, 72 h | Durée non spécifiée |
| Commentaires | Sans réponses ; « signaler » = classer indésirable | Simplicité ; signalement lecteur non spécifié |
| Pages institutionnelles | Saisies dans Paramètres, masquées tant qu'elles sont vides | Aucun texte inventé |

## Questions ouvertes

- `ReviewDecision.REJECTED` n'a pas de statut d'article correspondant.
- API publique de lecture `/api/v1` (07 §7-8, 13-14) : non implémentée, le site lit ses services directement.
- L'API cite l'emplacement `HOME_TOP`, le schéma `HOME_HERO` (retenu).
- L'alerte « modifications non enregistrées » couvre la fermeture de l'onglet, pas les liens internes.
- TASKS classe commentaires et publicité en P1, le PRD en P0.
