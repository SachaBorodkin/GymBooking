# GymBooking API

API REST de réservation de séances de sport avec AdonisJS v6, MySQL, Lucid ORM, VineJS et authentification par tokens OAT (One-Time Tokens).

## Présentation

Cette API permet aux adhérents d'une salle de sport de quartier :

- Créer un compte et se connecter
- Consulter les séances proposées (publique)
- Réserver une place sur une séance (authentifié)
- Consulter et annuler ses réservations (authentifié)

## Prérequis

- Node.js 20+
- MySQL 8+

## Installation

```bash
# Cloner/télécharger le projet
cd gymbooking

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env
```

Configurer ensuite les variables de base de données dans `.env` selon votre installation MySQL.

## Variables d'environnement

```env
TZ=UTC                    # Fuseau horaire
PORT=3333                 # Port HTTP
HOST=localhost            # Host HTTP
LOG_LEVEL=info            # Niveau de log
APP_KEY=base64:...        # Clé applicative AdonisJS (obligatoire, généré automatiquement)
NODE_ENV=development      # Environnement (development, production, etc.)
DB_HOST=127.0.0.1         # Host MySQL
DB_PORT=3306              # Port MySQL
DB_USER=root              # Utilisateur MySQL
DB_PASSWORD=root          # Mot de passe MySQL
DB_DATABASE=app           # Nom de la base de données
```

## Démarrage

```bash
# Générer la clé applicative (une seule fois)
node ace generate:key

# Exécuter les migrations
node ace migration:run

# Charger les données de test (seeder)
node ace db:seed

# Lancer le serveur en développement
npm run dev
```

Le serveur démarre par défaut sur `http://localhost:3333`

## Comptes de test

Les données de test sont chargées par le seeder. Mot de passe commun : `Password123!`

| Email                 | Mot de passe | Nom          |
| --------------------- | ------------ | ------------ |
| alice@gymbooking.test | Password123! | Alice Dupont |
| bruno@gymbooking.test | Password123! | Bruno Leroy  |
| chloe@gymbooking.test | Password123! | Chloe Moreau |

## Données de test chargées

Le seeder crée automatiquement :

- **3 coachs** : Camille Martin (Cardio), Nora Petit (Yoga), Liam Bernard (Crossfit)
- **10 séances** réparties sur les 14 prochains jours avec différentes capacités
- **1 séance pleine** : "Cardio Intensif" (capacité : 2, réservée par Alice et Bruno)
- **3 adhérents de test** avec des réservations pré-existantes

## Endpoints API

### 🔐 Authentification

| Méthode | Route            | Description          | Auth |
| ------- | ---------------- | -------------------- | ---- |
| POST    | `/auth/register` | Créer un compte      | ❌   |
| POST    | `/auth/login`    | Se connecter         | ❌   |
| POST    | `/auth/logout`   | Se déconnecter       | ✓    |
| GET     | `/auth/me`       | Consulter son profil | ✓    |

**Paramètres d'enregistrement :**

```json
{
  "name": "string (min 2 caractères)",
  "email": "email unique",
  "password": "string (min 8 caractères)"
}
```

**Paramètres de connexion :**

```json
{
  "email": "email@example.com",
  "password": "password"
}
```

**Réponse de login/register :**

```json
{
  "user": {
    "id": 1,
    "name": "Alice Dupont",
    "email": "alice@gymbooking.test",
    "createdAt": "2026-04-28T13:00:00.000Z",
    "updatedAt": "2026-04-28T13:00:00.000Z"
  },
  "token": {
    "type": "bearer",
    "token": "oat_...",
    "expiresIn": null
  }
}
```

### 📅 Séances (Public)

| Méthode | Route      | Description                | Auth |
| ------- | ---------- | -------------------------- | ---- |
| GET     | `/seances` | Lister les séances à venir | ❌   |

**Réponse :**

```json
{
  "data": [
    {
      "id": 1,
      "name": "Cardio Intensif",
      "date": "2026-04-29T09:00:00.000Z",
      "time": "09:00",
      "duration": 60,
      "capacity": 2,
      "remainingSeats": 0,
      "coach": {
        "id": 1,
        "name": "Camille Martin",
        "specialty": "Cardio"
      }
    }
  ]
}
```

**Règles métier :**

- Seules les séances futures sont retournées
- Les places restantes sont calculées dynamiquement

### 🎯 Réservations (Authentifié)

| Méthode | Route               | Description             | Auth |
| ------- | ------------------- | ----------------------- | ---- |
| GET     | `/reservations`     | Lister mes réservations | ✓    |
| POST    | `/reservations`     | Réserver une séance     | ✓    |
| DELETE  | `/reservations/:id` | Annuler une réservation | ✓    |

**Créer une réservation :**

```json
{
  "seanceId": 2
}
```

**Réponse :**

```json
{
  "data": {
    "id": 4,
    "userId": 1,
    "seanceId": 2,
    "createdAt": "2026-04-28T13:30:00.000Z",
    "updatedAt": "2026-04-28T13:30:00.000Z",
    "seance": {
      "id": 2,
      "name": "Yoga Débutant",
      "date": "2026-04-30T10:00:00.000Z",
      "time": "10:00",
      "duration": 60,
      "capacity": 15,
      "coach": {
        "id": 2,
        "name": "Nora Petit",
        "specialty": "Yoga"
      }
    }
  }
}
```

**Règles métier appliquées :**

- Un adhérent ne peut pas réserver une séance déjà passée
- Un adhérent ne peut pas réserver une séance complète
- Un adhérent ne peut pas réserver deux fois la même séance
- L'adhérent ne peut voir que ses propres réservations
- L'adhérent ne peut annuler que ses propres réservations

## Codes HTTP utilisés

| Code | Signification        | Cas d'utilisation                                                         |
| ---- | -------------------- | ------------------------------------------------------------------------- |
| 200  | OK                   | GET réussi (séances, réservations, profil, login)                         |
| 201  | Created              | POST réussi (enregistrement, réservation)                                 |
| 204  | No Content           | DELETE/logout réussi (pas de body)                                        |
| 400  | Bad Request          | Données invalides (malformées)                                            |
| 401  | Unauthorized         | Non authentifié OU identifiants invalides                                 |
| 403  | Forbidden            | Tentative d'annuler la réservation d'un autre adhérent                    |
| 404  | Not Found            | Ressource inexistante (séance, réservation)                               |
| 409  | Conflict             | Email déjà utilisé, séance complète, réservation en double, séance passée |
| 422  | Unprocessable Entity | Validation échouée (VineJS), ID invalide                                  |

## Architecture

### Models

- **User** : Adhérent avec authentification OAT
- **Coach** : Coach référencé par les séances
- **Seance** : Séance avec date, capacité, coach
- **Reservation** : Associe un adhérent à une séance (unique par user_id + seance_id)

### Validation

- VineJS pour toutes les validations d'entrée
- Schéma de validation dans `app/validators/`

### Sécurité

- Mots de passe hashés avec Scrypt
- Email unique en base de données
- Authentification par tokens OAT
- Transactions pour prévenir les race conditions sur les réservations
- Foreign keys avec contraintes

### Base de données

- MySQL 8+ avec contraintes d'intégrité
- Unique constraints sur (user.email, reservation.user_id + seance_id)
- Migrations versionnées avec Lucid

## Collection Bruno

Une collection Bruno complète est fournie dans le dossier `bruno/` pour tester l'API.

**Pour utiliser la collection :**

1. Ouvrir Bruno ou le télécharger depuis https://www.usebruno.com/
2. Ouvrir la collection : `bruno/bruno.json`
3. Configurer les variables dans `bruno/local.bru` :
   - `baseUrl` : URL de l'API (ex: `http://localhost:3333`)
   - `token` : À définir après un login (sera auto-défini après 03-login.bru)
   - `reservationId` : À définir avec l'ID d'une réservation
   - `fullSeanceId` : ID de la séance complète (ID 1 après seed)

**Requêtes incluses :**

1. Consulter les séances (public)
2. S'enregistrer
3. Se connecter
4. Consulter son profil
5. Créer une réservation
6. Lister ses réservations
7. Annuler une réservation
8. Se déconnecter
9. Tester erreur : séance complète
10. Tester erreur : sans authentification

## Scripts npm

```bash
npm run dev        # Démarrage développement avec HMR
npm run build      # Compilation TypeScript
npm run typecheck  # Vérification des types
npm run lint       # Vérification du code (ESLint)
npm run format     # Formatage du code (Prettier)
npm test           # Exécuter les tests
```

## Technologies utilisées

- **Framework** : AdonisJS v6
- **Database** : MySQL 8+
- **ORM** : Lucid
- **Validation** : VineJS
- **Authentication** : OAT (One-Time Tokens)
- **Password Hashing** : Scrypt
- **TypeScript** : TypeScript 5.8
