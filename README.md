# SYNORA Academy

Plateforme indépendante de formation en ligne développée par SYNORA Tech.

## Stack
- Next.js App Router
- TypeScript
- PostgreSQL sur Neon
- CSS responsive

## Démarrage
1. Installer Node.js 20 ou supérieur.
2. Installer les dépendances : `npm install`
3. Copier `.env.example` vers `.env.local`.
4. Ajouter la chaîne de connexion Neon dans `DATABASE_URL`.
5. Lancer : `npm run dev`

## Variables d'environnement
`DATABASE_URL` est réservée au serveur. Ne jamais l'exposer dans une variable `NEXT_PUBLIC_*`, ni la committer dans Git.

## Règles académiques initiales
- Note minimale par défaut : 80/100.
- Frais du certificat SYNORA par défaut : 250 GDS par cours.
- Les administrateurs pourront configurer ces paramètres par cours.
- Les cours partenaires ne peuvent être publiés qu'avec une autorisation écrite couvrant la diffusion et la marque.

## État
Fondation initiale : interface de présentation et schéma SQL de départ. L'authentification, les opérations serveur Neon, les paiements et la génération réelle des certificats restent à intégrer et tester avant production.
