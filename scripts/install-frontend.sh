#!/usr/bin/env bash
set -euo pipefail
export HOME=/home/trip
export PATH="/home/trip/.local/n/versions/node/21.6.0/bin:/home/trip/.local/bin:/usr/bin:/bin"

WORK="/mnt/c/Users/dwd18/Documents/Programming Projects/habit/frontend"
MOD="$HOME/habit-frontend-modules"

mkdir -p "$MOD"
cp "$WORK/package.json" "$MOD/package.json"
cd "$MOD"
rm -rf node_modules
npm install --no-fund --no-audit
rm -rf "$WORK/node_modules"
ln -s "$MOD/node_modules" "$WORK/node_modules"
cp "$MOD/package-lock.json" "$WORK/package-lock.json"
echo "Frontend modules installed at $MOD and linked into the app."
node -e "require('esbuild'); console.log('esbuild ok')"
