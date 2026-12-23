import { createApp } from '../server/app.js';
import { db, verify } from '../server/firebase.js';

export default createApp(db, verify);
