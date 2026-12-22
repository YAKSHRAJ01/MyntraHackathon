import { spawn } from 'node:child_process';

const api = spawn(process.execPath, ['server/index.mjs'], { stdio:'inherit', env:{ ...process.env, API_PORT:process.env.API_PORT || '3001' } });
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '0.0.0.0'], { stdio:'inherit', env:{ ...process.env, API_PORT:process.env.API_PORT || '3001' } });
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  api.kill();
  vite.kill();
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
api.on('exit', code => { if (!stopping && code) { console.error(`API server exited with code ${code}`); stop(); process.exitCode = code; } });
vite.on('exit', code => { if (!stopping) { stop(); process.exitCode = code || 0; } });

