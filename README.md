# TaskFlow

Application web collaborative de gestion de projets et de tickets développée avec **NestJS**, **React (TypeScript)** et **MongoDB**.

## Stack technique & Base de données

- **Backend :** NestJS, Mongoose (ODM), JWT, Argon2, Nodemailer
- **Frontend :** React, TypeScript, Tailwind CSS, shadcn/ui
- **Base de données :** MongoDB 7 (configuré en **replica set à un seul nœud `rs0`** pour supporter les transactions multi-documents) & Mailpit (tests emails)

### Modèle de données MongoDB
- **`users`** : profils utilisateurs et hash de mot de passe (index unique sur `email`).
- **`projects`** : projets avec tableau **`members` embarqué** (`userId`, `role`, `joinedAt`).
- **`tickets`** : tickets référençant `projectId`, `creatorId` et un tableau d'identifiants `assignees`.
- **`comments`** : commentaires référençant `ticketId` et `authorId`.
- **`passwordresettokens`** : jetons de réinitialisation hashés avec **index TTL** (`expireAfterSeconds: 0` sur `expiresAt`).

## Installation et démarrage

### 1. Variables d'environnement
Configure `backend/.env` :
```env
MONGO_URI="mongodb://localhost:27017/taskflow?replicaSet=rs0"
JWT_SECRET="votre_secret_jwt"
FRONTEND_URL="http://localhost:5173"
SMTP_HOST="localhost"
SMTP_PORT=1025
```

### 2. Infrastructure Docker (MongoDB Replica Set + Mailpit)
```bash
docker compose up -d
```
Vérifie que le replica set est actif :
```bash
docker exec -it taskflow-mongo mongosh --eval "rs.status().ok"
# Doit renvoyer 1. Sinon, initialise-le manuellement :
# docker exec -it taskflow-mongo mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
```
- **MongoDB Compass :** `mongodb://localhost:27017/?replicaSet=rs0` (ou `mongodb://localhost:27017/?directConnection=true`)
- **Interface Mailpit :** `http://localhost:8025`

### 3. Lancer le backend et le frontend
```bash
# Terminal 1 : Backend (http://localhost:3000/api)
cd backend
npm install
npm run start:dev

# Terminal 2 : Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

## Documentation API & Tests
La collection Postman complète est disponible dans `docs/postman_collection.json`.