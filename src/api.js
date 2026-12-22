import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut } from 'firebase/auth';

const auth = getAuth(initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}));

export const watchUser = cb => onAuthStateChanged(auth, cb);
export const logout = () => signOut(auth);

export async function login({ name, email, password }) {
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (e) {
    if (!['auth/invalid-credential', 'auth/user-not-found'].includes(e.code)) throw e;
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName: name });
      location.reload(); // so the header shows the new name
    } catch (err) {
      throw err.code === 'auth/email-already-in-use' ? new Error('Wrong password') : err;
    }
  }
}

export async function api(path, method = 'GET', body) {
  const token = await auth.currentUser?.getIdToken();
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Cannot reach the server. Is it running?');
  return data;
}
