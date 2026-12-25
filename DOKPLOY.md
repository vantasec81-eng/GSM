# Déployer la version d'essai sur Dokploy

1. **DNS** : un enregistrement A (ex. `test.votredomaine.sn`) vers l'adresse IP du serveur.
2. **Code** : pousser le projet dans un dépôt Git privé, puis le connecter à Dokploy.
3. **Service** : *Create Service → Compose*, type *Docker Compose*, fichier `./compose.yaml`.
4. **Environment** : coller le contenu de `.env.dokploy` (fichier local, jamais dans Git)
   après avoir remplacé `APP_URL` par l'adresse exacte, en `https://`.
5. **Domains** : service `app`, port `3000`, HTTPS avec Let's Encrypt.
6. **Deploy**. Le service `setup` applique les migrations puis s'arrête : c'est normal.
7. **Administrateur** (une fois), dans un terminal SSH sur le serveur :

       cd /etc/dokploy/compose/<nom-interne-du-service>/code
       docker compose -p <nom-interne-du-service> run --rm \
         -e ADMIN_EMAIL=vous@exemple.sn -e ADMIN_NAME="Votre Nom" \
         setup npx tsx --conditions=react-server scripts/create-admin.ts

8. **Vérifier** : `https://…/api/health` répond `{"status":"ok"}`, puis se connecter sur `/connexion`
   et inviter le client (rôle Rédacteur en chef) depuis **Utilisateurs**.

Limites de cette version : voir « Version d'essai » dans `README.md`.
Les étapes propres à Dokploy (3 à 7) n'ont pas encore été essayées sur un serveur.
