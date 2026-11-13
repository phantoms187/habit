#!/usr/bin/env bash
set -euo pipefail
export HOME=/home/trip
export PATH="/home/trip/.local/n/versions/node/21.6.0/bin:/home/trip/.local/bin:/home/trip/.rbenv/bin:/home/trip/.rbenv/shims:/usr/lib/postgresql/12/bin:/usr/bin:/bin"
eval "$(/home/trip/.rbenv/bin/rbenv init - bash)"

WORK="/mnt/c/Users/dwd18/Documents/Programming Projects/habit"

echo "node=$(command -v node) $(node -v)"
echo "npm=$(command -v npm) $(npm -v)"
echo "ruby=$(command -v ruby) $(ruby -v)"
echo "rails=$(command -v rails)"

pg_ctl -D "$HOME/pgdata" status >/dev/null 2>&1 || pg_ctl -D "$HOME/pgdata" -l "$HOME/pg.log" start
pg_isready -h /tmp

echo "=== Bundling Rails ==="
cd "$WORK/backend"
bundle install
bundle exec rails db:prepare
bundle exec rails db:seed

echo "=== Installing frontend deps ==="
cd "$WORK/frontend"
npm install --no-fund --no-audit

echo "=== Bootstrap complete ==="
