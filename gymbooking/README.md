# GymBooking API

API de reservation de seances de sport avec AdonisJS v6, MySQL, Lucid, VineJS et authentification par tokens OAT.

## Prerequis

- Node.js 20+
- MySQL 8+

## Installation

```bash
npm install
cp .env.example .env
```

Renseigner ensuite les variables de base de donnees dans `.env`.

## Variables d'environnement

- `TZ`: fuseau horaire, ex: `UTC`
- `PORT`: port HTTP, ex: `3333`
- `HOST`: host HTTP, ex: `localhost`
- `LOG_LEVEL`: niveau de log
- `APP_KEY`: cle applicative Adonis (obligatoire)
- `NODE_ENV`: environnement (`development`, `production`, ...)
- `DB_HOST`: host MySQL
- `DB_PORT`: port MySQL
- `DB_USER`: utilisateur MySQL
- `DB_PASSWORD`: mot de passe MySQL
- `DB_DATABASE`: nom de la base MySQL

## Lancement

```bash
node ace generate:key
node ace migration:run
node ace db:seed
npm run dev
```

## Comptes de test seedes

Mot de passe commun: `Password123!`

- `alice@gymbooking.test`
- `bruno@gymbooking.test`
- `chloe@gymbooking.test`

## Endpoints

### Authentification

- `POST /auth/register`: creer un compte (`name`, `email`, `password`)
- `POST /auth/login`: se connecter (`email`, `password`)
- `POST /auth/logout`: se deconnecter (token requis)
- `GET /auth/me`: consulter son profil (token requis)

### Seances (publique)

- `GET /seances`: liste des seances a venir uniquement, avec coach et places restantes

### Reservations (protege)

- `GET /reservations`: lister mes reservations
- `POST /reservations`: reserver une seance (`seanceId`)
- `DELETE /reservations/:id`: annuler ma reservation

## Regles metier implementees

- Les seances retournees sont uniquement dans le futur
- Chaque seance expose son coach et le nombre de places restantes
- Reservation impossible sur seance passee
- Reservation impossible sur seance complete
- Reservation en double impossible pour un meme adherent
- Un adherent ne peut voir que ses propres reservations
- Un adherent ne peut annuler que ses propres reservations
- Les mots de passe sont hashes en base
- L'email est unique en base

## Codes HTTP utilises

- `200`: lecture reussie (`/seances`, `/reservations`, `/auth/me`, `/auth/login`)
- `201`: creation reussie (`/auth/register`, `/reservations`)
- `204`: suppression/deconnexion reussie (`/reservations/:id`, `/auth/logout`)
- `401`: non authentifie ou identifiants invalides
- `403`: tentative d'annulation d'une reservation d'un autre adherent
- `404`: ressource inexistante (seance ou reservation)
- `409`: conflit metier (email deja utilise, seance complete, reservation en double, seance passee)
- `422`: donnees invalides (validation VineJS, id invalide)

## Collection Bruno

Une collection Bruno est fournie dans le dossier `bruno/`.

Elle couvre:

- le parcours principal complet
- des cas d'erreur (non authentifie, seance complete)

Variables Bruno a renseigner dans `bruno/local.bru`:

- `baseUrl`
- `token`
- `reservationId`
- `fullSeanceId`
