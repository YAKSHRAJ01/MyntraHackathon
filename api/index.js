import { createApp } from '../server/app.js';
import { getServices } from '../server/firebase.js';

export default createApp(getServices);
