# SYNORA Academy

Plateforme indépendante de formation en ligne développée par SYNORA Tech.

## Stack
- Next.js 16 App Router
- React 19 + TypeScript
- PostgreSQL sur Neon
- Neon Managed Auth (Better Auth)
- CSS responsive

## Environnements
- Dépôt : https://github.com/dorcekervensky06-rgb/synora-academy
- Base Neon : `synora-academy` (branche stable `main` + branche de travail `staging`, base `synora_academy`)
- Ne jamais réutiliser les bases de SYNORA Digital.

## Démarrage
1. Installer Node.js 20.9+.
2. Installer les dépendances : `npm install`.
3. Copier `.env.example` vers `.env.local`.
4. Renseigner `DATABASE_URL`, `NEON_AUTH_BASE_URL` et `NEON_AUTH_COOKIE_SECRET`.
5. Lancer : `npm run dev`.

## Authentification et rôles
- Inscription/connexion par e-mail et mot de passe.
- Vérification de l’adresse par code OTP.
- Le profil étudiant est créé au premier accès à l’espace étudiant.
- L’espace admin vérifie le rôle côté serveur : `admin` ou `super_admin`.
- Après création du compte du fondateur, exécuter une fois `database/bootstrap-admin.sql` pour attribuer le rôle super administrateur.

## Règles académiques initiales
- Note minimale par défaut : 80/100.
- Frais du certificat SYNORA par défaut : 250 GDS par cours.
- Les administrateurs pourront configurer ces paramètres par cours.
- Les cours partenaires ne peuvent être publiés qu'avec une autorisation écrite couvrant la diffusion et la marque.

## Vérifications automatiques
Un workflow GitHub Actions est configuré pour ESLint et `next build`. Aucun résultat d’exécution n’a encore été retourné par GitHub.

## État réel du projet
La base PostgreSQL et Neon Auth sont provisionnés. Le schéma initial est appliqué sur `main`, puis cloné vers `staging`. Les six catégories initiales sont créées sur la base. Le dépôt contient maintenant l’interface de base, les routes d’authentification, la création automatique des profils étudiants et une vérification serveur du rôle administrateur.

Le catalogue dynamique, les opérations CRUD de l’administration, les inscriptions aux cours, les évaluations, les paiements, les certificats et les tests de bout en bout restent à construire et valider avant production.

## Sécurité
- `DATABASE_URL` et `NEON_AUTH_COOKIE_SECRET` sont des secrets serveur.
- Ne jamais les mettre dans une variable `NEXT_PUBLIC_*`, dans Git ou dans une capture d’écran.
- Les cours partenaires doivent respecter les accords de diffusion et les droits de marque.
- Le tarif de 250 GDS ne s’applique pas automatiquement aux cours partenaires.
