import express from 'express';
import { PRODUCTS, salePrice } from '../shared/products.js';
import { answerAda } from './ada.js';

const text = (value, max = 200) => String(value ?? '').trim().slice(0, max);
const array = (value, max) => (Array.isArray(value) ? value.slice(0, max) : []);
const sizeFor = (product, size) => (product.oneSize ? 'One size' : ['S', 'M', 'L', 'XL'].includes(size) ? size : 'M');

// Returns only real products with sensible quantities.
function cleanCart(cart) {
  const out = {};
  for (const [id, qty] of Object.entries(cart || {}))
    if (PRODUCTS.some(p => p.id === Number(id)) && Number.isInteger(qty) && qty > 0) out[id] = Math.min(qty, 10);
  return out;
}

export function createApp(getServices) {
  const app = express();
  app.use(express.json({ limit: '500kb' }));

  app.get('/api/health', (req, res) => res.json({ ok: true, aiConfigured: Boolean(process.env.OPENAI_API_KEY) }));

  // Everything below needs a signed-in user.
  app.use('/api', async (req, res, next) => {
    const { db, verify } = getServices(); // throws (500) if the server is not configured
    req.db = db;
    try {
      req.uid = (await verify((req.headers.authorization || '').replace('Bearer ', ''))).uid;
    } catch {
      return res.status(401).json({ error: 'Please sign in again' });
    }
    next();
  });

  const user = req => req.db.collection('users').doc(req.uid);

  app.get('/api/state', async (req, res) => res.json((await user(req).get()).data() || {}));

  app.put('/api/state', async (req, res) => {
    const b = req.body || {};
    // Stored as plain JSON data; size is capped by the request limit above.
    await user(req).set({
      profiles: array(b.profiles, 4), activeProfileId: b.activeProfileId ? text(b.activeProfileId, 60) : null,
      savedLooks: array(b.savedLooks, 100), feedback: array(b.feedback, 500),
      cart: cleanCart(b.cart), sizes: Object.fromEntries(Object.entries(b.sizes || {}).slice(0, 100).map(([id, s]) => [id, text(s, 10)])),
      wishlist: array(b.wishlist, 100).filter(Number.isInteger), recent: array(b.recent, 10).filter(Number.isInteger),
      updatedAt: new Date().toISOString(),
    });
    res.json({ ok: true });
  });

  app.post('/api/orders', async (req, res) => {
    const b = req.body || {};
    const name = text(b.name), address = text(b.address, 400), city = text(b.city);
    const phone = text(b.phone), pin = text(b.pin);
    if (!name || !address || !city || !/^\d{10}$/.test(phone) || !/^\d{6}$/.test(pin))
      return res.status(400).json({ error: 'Check your delivery details' });
    const cart = cleanCart(b.cart);
    if (!Object.keys(cart).length) return res.status(400).json({ error: 'Your bag is empty' });
    // Prices come from the server's catalog, never from the browser.
    const items = Object.entries(cart).map(([id, qty]) => {
      const product = PRODUCTS.find(p => p.id === Number(id));
      return { productId: product.id, qty, size: sizeFor(product, b.sizes?.[id]), price: salePrice(product) };
    });
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const total = subtotal - (b.coupon && subtotal >= 2500 ? 250 : 0);
    const ref = req.db.collection('orders').doc();
    const order = {
      uid: req.uid, id: `TH${ref.id.slice(0, 6).toUpperCase()}`, createdAt: new Date().toISOString(),
      status: 'Order confirmed · Demo', items, total, name, phone, payment: text(b.payment, 40),
      address: `${address}, ${city} · ${pin}`,
    };
    await ref.set(order);
    res.status(201).json(order);
  });

  app.get('/api/orders', async (req, res) => {
    const snap = await req.db.collection('orders').where('uid', '==', req.uid).get();
    res.json(snap.docs.map(d => d.data()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  });

  app.post('/api/ada', (req, res) => answerAda(req.body || {}, res, req.uid));

  app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));
  app.use((err, req, res, next) => { console.error(err.message); res.status(err.status || 500).json({ error: 'Server error' }); });
  return app;
}
