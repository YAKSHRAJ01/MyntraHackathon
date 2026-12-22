# Thread storefront (React + Express + Firebase, deployable on Vercel)

## Firebase (once)
1. In the Firebase console, enable Authentication > Email/Password and create a Firestore database.
2. Publish `firestore.rules` (the browser never touches the database directly).
3. Project settings > Service accounts > Generate new private key. Keep it secret.

## Run locally (Node 22+)
1. `cp .env.example .env` and fill in the four VITE_FIREBASE_ values.
2. Save the private key as `server/serviceAccountKey.json`.
3. `npm ci` then `npm run dev`, and open http://localhost:5173

## Deploy to Vercel
1. Add these environment variables in Project Settings: the four VITE_FIREBASE_ values,
   `FIREBASE_SERVICE_ACCOUNT` (the whole key file contents), and optionally `OPENAI_API_KEY`.
2. `npx vercel` for a preview, `npx vercel --prod` to publish.
3. In Firebase > Authentication > Settings > Authorized domains, add your Vercel domain.
