import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Vercel: key comes from an environment variable. Local: from the file.
const key = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || readFileSync(new URL('./serviceAccountKey.json', import.meta.url)));
initializeApp({ credential: cert(key) });
export const db = getFirestore();
export const verify = token => getAuth().verifyIdToken(token);
