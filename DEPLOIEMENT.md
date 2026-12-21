# Mise en production sur o2switch

## Méthode normale : automatique via GitHub

Chaque push sur la branche `main` du dépôt GitHub `hyverr-site` lance le workflow
`.github/workflows/deploy.yml`, qui installe les dépendances, exécute `npm run build` et envoie
`dist/` sur o2switch en FTPS (seuls les fichiers modifiés sont transférés). Le site est à jour en
une à deux minutes. Suivi et relance manuelle : onglet **Actions** du dépôt.

Mise en place (une seule fois) :

1. cPanel o2switch > **Comptes FTP** : créer un compte dédié (ex. `deploy@hyverr.fr`) dont le
   dossier est `public_html` (le dossier du domaine hyverr.fr).
2. GitHub > dépôt > Settings > Secrets and variables > Actions > **New repository secret** :
   `FTP_SERVER` (serveur FTP indiqué dans cPanel), `FTP_USERNAME`, `FTP_PASSWORD`.
3. Onglet Actions > « Déploiement o2switch » > **Run workflow** pour le premier envoi.

Le workflow ne supprime sur le serveur que les fichiers qu'il a lui-même envoyés (il garde un
fichier d'état `.ftp-deploy-sync-state.json` dans `public_html`, à ne pas effacer).

## Méthode manuelle (secours)

### 1. Construire le site

```
npm install        # une fois, pour les nouvelles dépendances (polices, sitemap)
npm run build      # génère le dossier dist/
```

### 2. Envoyer les fichiers

Copier **le contenu** de `dist/` (pas le dossier lui-même) dans `public_html/` du domaine
hyverr.fr, via le gestionnaire de fichiers cPanel ou en FTP. Inclure les fichiers cachés :
`.htaccess` gère le HTTPS, la page 404 et le cache.

## 3. Avant la première mise en ligne

- Compléter les champs `[À COMPLÉTER]` de `src/pages/mentions-legales.astro`, puis reconstruire.
- Activer le certificat SSL (Let's Encrypt) dans cPanel si ce n'est pas déjà fait.
- **E-mails du formulaire** : `contact.php` envoie depuis `site@hyverr.fr` via o2switch.
  La messagerie étant chez Microsoft 365, ajouter o2switch à l'enregistrement SPF du domaine,
  sinon les demandes risquent d'arriver en indésirables. Exemple :
  `v=spf1 include:spf.protection.outlook.com include:_spf.o2switch.net ~all`
  (vérifier la valeur exacte dans la documentation o2switch). Faire un envoi de test.

## 4. Après la mise en ligne

- Déclarer le site dans Google Search Console et soumettre `https://hyverr.fr/sitemap-index.xml`.
- Créer ou mettre à jour la fiche Google Business Profile (référencement local).
- Vérifier l'aperçu de partage (LinkedIn Post Inspector) : image `og-hyverr.png`.
