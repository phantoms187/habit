#!/usr/bin/env bash
set -euo pipefail
export HOME=/home/trip
export PATH="/usr/lib/postgresql/12/bin:/usr/bin:/bin"
pg_ctl -D "$HOME/pgdata" status >/dev/null 2>&1 || pg_ctl -D "$HOME/pgdata" -l "$HOME/pg.log" start
pg_isready -h /tmp
