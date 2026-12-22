import { createApp } from './app.js';
import { db, verify } from './firebase.js';

const port = process.env.PORT || 5000;
createApp(db, verify).listen(port, () => console.log(`API running on http://localhost:${port}`));
