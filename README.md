# SunuShop — Site web

Site vitrine public et autonome de SunuShop. Le dépôt regroupe la présentation
de la marque, les contenus marketing, le SEO, et les liens vers l’application
SunuShop hébergée séparément (dont l’inscription marchand).

## Démarrage

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Le site démarre sur `http://localhost:3000`. L'application liée doit démarrer
sur l'URL définie par `NEXT_PUBLIC_SUNUSHOP_APP_URL` (par défaut
`http://localhost:3001`).

## Inscription marchand

Tous les CTA « Devenir marchand » redirigent vers l’application SunuShop
(`NEXT_PUBLIC_SUNUSHOP_APP_URL`), sur la route
`/connexion?profil=vendeur&next=/marchand&mode=inscription`, qui ouvre
directement le formulaire d’inscription marchand puis l’onboarding boutique.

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
