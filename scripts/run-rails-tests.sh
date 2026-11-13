#!/usr/bin/env bash
set -euo pipefail
export HOME=/home/trip
export PATH="/home/trip/.rbenv/shims:/home/trip/.rbenv/bin:/usr/lib/postgresql/12/bin:/usr/bin:/bin"
WORK="/mnt/c/Users/dwd18/Documents/Programming Projects/habit/backend"
cd "$WORK"
bundle exec rails test
