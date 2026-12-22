import { existsSync, readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let services;
// Vercel: FIREBASE_SERVICE_ACCOUNT env variable. Local: server/serviceAccountKey.json.
export function getServices() {
  if (services) return services;
  const file = new URL('./serviceAccountKey.json', import.meta.url);
  const json = process.env.FIREBASE_SERVICE_ACCOUNT || (existsSync(file) ? readFileSync(file, 'utf8') : '');
  if (!json) throw new Error('Missing Firebase service account (see README)');
  const app = initializeApp({ credential: cert(JSON.parse(json)) });
  services = { db: getFirestore(app), verify: token => getAuth(app).verifyIdToken(token) };
  return services;
}
