# SunuShop — Site web

Site vitrine public et autonome de SunuShop. Le dépôt regroupe la présentation
de la marque, les contenus marketing, le SEO, le formulaire de pré-lancement
Resend et les liens vers l’application SunuShop hébergée séparément.

## Démarrage

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Le site démarre sur `http://localhost:3000`. L'application liée doit démarrer
sur l'URL définie par `NEXT_PUBLIC_SUNUSHOP_APP_URL` (par défaut
`http://localhost:3001`).

## Formulaire de pré-lancement

Le formulaire marchand utilise Resend sans CRM :

- l’adresse e-mail est ajoutée aux Contacts Resend ;
- la fiche complète est envoyée à `PRELAUNCH_NOTIFICATION_EMAIL` ;
- `RESEND_PRELAUNCH_SEGMENT_ID` permet, si souhaité, de classer les prospects
  dans un segment Resend.

Copiez les variables de `.env.example` dans `.env.local`, ajoutez votre clé API
et utilisez une adresse d’expédition rattachée à un domaine vérifié dans Resend.

## Déploiement Vercel

Importez le dépôt `kalidoumbengue10-ai/SunuShop-Site-Web` dans Vercel, puis
configurez les variables de `.env.example` dans les environnements souhaités.
Le projet utilise la configuration Next.js standard et ne nécessite ni base de
données ni tâche planifiée.

## Vérifications

```powershell
npm run typecheck
npm run lint
npm run build
```
