# Thread storefront (React + Express + Firebase)

## Firebase setup (once)
1. console.firebase.google.com: create a project.
2. Authentication > Sign-in method: enable Email/Password.
3. Firestore Database: create database (production mode, region asia-south1). In Rules, paste `firestore.rules` and publish.
4. Project settings > General: add a Web app, copy the config into `.env` (copy `.env.example`).
5. Project settings > Service accounts: Generate new private key, save as `server/serviceAccountKey.json`. Never share or commit it.

## Run (Node 20.19+)
Terminal 1: `cd server`, `npm install`, copy `.env.example` to `.env`, `npm run seed` (once), `npm run dev`
Terminal 2: in the project root, `npm install`, `npm run dev`

## API
GET /api/health, /api/products (public). Needs login: GET/PUT /api/me, GET/POST /api/orders, POST /api/feedback.
