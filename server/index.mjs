// Local API server (on Vercel, api/index.js is used instead).
import { existsSync } from 'node:fs';
import { createApp } from './app.js';
import { getServices } from './firebase.js';

if (existsSync('.env')) process.loadEnvFile('.env');
const port = Number(process.env.API_PORT || 3001);
createApp(getServices).listen(port, '127.0.0.1', () => console.log(`API running on http://localhost:${port}`));
