#!/bin/sh
cd "$(dirname "$0")"
[ -f server/serviceAccountKey.json ] || { echo "Put serviceAccountKey.json inside the server folder first."; exit 1; }
npm install && (cd server && npm install && npm run seed) || exit 1
(cd server && npm run dev) &
trap 'kill $!' EXIT
npm run dev -- --open
