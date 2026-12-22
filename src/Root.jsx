import { useEffect, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import App from './App.jsx';
import { api, configured, watchUser, signIn, signUp, logout } from './api.js';

const put = (key, value) => localStorage.setItem(`thread-${key}`, JSON.stringify(value));
const clearLocal = () => Object.keys(localStorage).filter(key => key.startsWith('thread-')).forEach(key => localStorage.removeItem(key));

// Copy the signed-in user's saved data into the storage the storefront reads on start.
function hydrate(user, state, orders) {
  let owner = null;
  try { owner = JSON.parse(localStorage.getItem('thread-owner')); } catch { /* ignore */ }
  if (owner !== user.uid) clearLocal(); // never show one person's data to another
  put('owner', user.uid);
  put('account', { name: user.displayName || user.email.split('@')[0], contact: user.email });
  const profiles = state.profiles || [];
  const active = profiles.find(p => p.id === state.activeProfileId) || profiles[0] || null;
  put('fit-profiles', profiles);
  put('profile', active);
  put('active-profile', active?.id || 'primary');
  put('saved-looks', state.savedLooks || []);
  put('feedback', state.feedback || []);
  put('cart', state.cart || {});
  put('sizes', state.sizes || {});
  put('wishlist', state.wishlist || []);
  put('recent', state.recent || []);
  put('orders', orders);
}

export default function Root() {
  const [status, setStatus] = useState(configured ? 'loading' : 'unconfigured');
  const [uid, setUid] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [newName, setNewName] = useState(null);

  useEffect(() => {
    if (!configured) return;
    return watchUser(async user => {
      if (!user) { setUid(null); setStatus('signedOut'); return; }
      setStatus('loading');
      try {
        const [state, orders] = await Promise.all([api('/state'), api('/orders')]);
        hydrate(user, state, orders);
        setUid(user.uid);
        setStatus('ready');
      } catch { setStatus('error'); }
    });
  }, [attempt]);

  // A brand-new account gets its display name just after sign-in, so apply it here.
  useEffect(() => {
    if (status !== 'ready' || !newName) return;
    put('account', { name: newName.name, contact: newName.email });
    setNewName(null);
    location.reload();
  }, [status, newName]);

  const onSignOut = async () => { await logout(); clearLocal(); location.assign('/'); };

  if (status === 'ready') return <App key={uid} onSignOut={onSignOut} />;
  if (status === 'signedOut') return <LoginScreen onCreated={setNewName} />;
  return <main className="onboarding-page"><section className="onboarding-card">
    {status === 'loading' && <p>Loading your Thread…</p>}
    {status === 'unconfigured' && <p>Firebase settings are missing. Add the VITE_FIREBASE_ values (see README) and rebuild.</p>}
    {status === 'error' && <><p>We couldn’t load your saved data. Check the server and database settings.</p><button className="pink-button" onClick={() => setAttempt(n => n + 1)}>Try again</button><button onClick={onSignOut}>Sign out</button></>}
  </section></main>;
}

function LoginScreen({ onCreated }) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault();
    setError('');
    const values = { name: name.trim(), email: email.trim(), password };
    try {
      if (creating) { await signUp(values); onCreated(values); }
      else await signIn(values);
    } catch (err) {
      setError({
        'auth/invalid-credential': 'Wrong email or password.',
        'auth/email-already-in-use': 'That email already has an account. Sign in instead.',
        'auth/weak-password': 'Use at least 6 characters for your password.',
      }[err.code] || 'Could not sign in. Please try again.');
    }
  };
  return <main className="onboarding-page"><header className="onboarding-top"><a className="brand" href="#">thread<span>.</span></a><small>Fashion, made personal</small></header><section className="login-layout"><div className="login-visual"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=850&q=82" alt="Fashion editorial"/><div><span>FIND YOUR FEEL-GOOD FIT</span><h1>Style starts<br/>with <em>you.</em></h1></div></div>
    <form className="onboarding-card" onSubmit={submit}><div className="eyebrow">WELCOME TO THREAD</div><h2>{creating ? 'Create account' : 'Sign in'}</h2><p>Get a personal style edit, save your sizes and pick up where you left off.</p>
      {creating && <label>Your name<input required value={name} onChange={e => setName(e.target.value)} autoComplete="name"/></label>}
      <label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email"/></label>
      <label>Password<input required type="password" minLength="6" value={password} onChange={e => setPassword(e.target.value)} autoComplete={creating ? 'new-password' : 'current-password'}/></label>
      {error && <p role="alert">{error}</p>}
      <button className="pink-button">{creating ? 'Create account' : 'Sign in'} <ArrowRight size={15}/></button>
      <button type="button" onClick={() => { setCreating(!creating); setError(''); }}>{creating ? 'I already have an account' : 'New here? Create an account'}</button>
      <div className="onboarding-note"><ShieldCheck size={14}/> Sign-in is handled by Firebase. Checkout is a demo; no payment is taken.</div></form></section></main>;
}
