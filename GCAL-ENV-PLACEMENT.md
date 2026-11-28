# Google Calendar env placement (Trip)

Where each Calendar-related value goes. Manual setup flow: [`GOOGLE-OAUTH-SETUP.md`](GOOGLE-OAUTH-SETUP.md). Design: [`google-calendar-sync.md`](google-calendar-sync.md) (Google sign-in **auto-connect**; **no Connect button** for email users). Analysis context: Project store `internal/pr41-gcal-local-vercel-analysis.md`.

**Hosts:** local Rails (`backend/.env`) · Render API (`habit-00to.onrender.com`) · Vercel SPA (`habit-three-delta.vercel.app`) — **no Google secrets on Vercel**.

---

## Placement rules

| Surface | What goes there |
| --- | --- |
| Local `backend/.env` (gitignored; copy from `backend/.env.example`) | All `GOOGLE_*` / `HABIT_DEFAULT_TIME_ZONE` for local Rails |
| Render **Dashboard → Environment** | Same keys for production API + future Cron; set secrets here |
| Repo `render.yaml` | **Do not** put client secret / webhook token as plain `value:` in git. Today yaml only has non-Google keys (`RAILS_ENV`, `DATABASE_URL`, `RAILS_MASTER_KEY` with `sync: false`, etc.). Optional later: declare Google keys with `sync: false` so Blueprint expects Dashboard values — still enter secrets in Dashboard |
| Vercel project env | **None** of the Google vars below. SPA uses `VITE_CLERK_*` / optional `VITE_API_BASE` only |
| Postgres `google_calendar_connections` | **Refresh token** (and access token fields) — not env vars |

---

## Env vars (purpose · local · Render · values)

### `GOOGLE_OAUTH_CLIENT_ID`

| | |
| --- | --- |
| **Purpose** | OAuth Web client ID; authorize URL + token POST |
| **Local** | `backend/.env` |
| **Render** | Dashboard Environment (not committed in `render.yaml` today) |
| **Local value** | Same Cloud client ID string (e.g. `….apps.googleusercontent.com`) |
| **Prod value** | Same client ID (one Web client can list both redirect URIs) |

### `GOOGLE_OAUTH_CLIENT_SECRET`

| | |
| --- | --- |
| **Purpose** | OAuth client secret; token exchange / refresh |
| **Local** | `backend/.env` only |
| **Render** | Dashboard Environment (`sync: false` if ever listed in yaml) |
| **Local / prod values** | Same secret from Cloud Console — never Vercel, never git |

### `GOOGLE_OAUTH_REDIRECT_URI`

| | |
| --- | --- |
| **Purpose** | Must match authorize URL, token POST, and Cloud **Authorized redirect URIs** exactly |
| **Local** | `backend/.env` |
| **Render** | Dashboard Environment |
| **Local value** | `http://127.0.0.1:3000/api/v1/google_calendar/callback` |
| **Prod value** | `https://habit-00to.onrender.com/api/v1/google_calendar/callback` (or current Render host) |
| **Note** | `127.0.0.1` ≠ `localhost`. Not a Vercel `*.vercel.app` URL |

### `GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES`

| | |
| --- | --- |
| **Purpose** | Recurring poll cadence for `GoogleCalendarSchedulePollJob` (default **5**) |
| **Local** | optional in `backend/.env` |
| **Render** | optional Dashboard (and/or Cron schedule every 5 min calling `rake google_calendar:poll`) |
| **Local / prod values** | Usually `5` both places; cron host is Render, not Vercel |

### `GOOGLE_CALENDAR_WEBHOOK_URL` (optional, watch later)

| | |
| --- | --- |
| **Purpose** | Public HTTPS endpoint for Calendar `events.watch` push hints |
| **Local** | Usually unset (no public URL); tunnel only if testing watch |
| **Render** | Dashboard when enabling watch |
| **Local value** | omit or tunnel URL |
| **Prod value** | `https://habit-00to.onrender.com/api/v1/google_calendar/notifications` |

### `GOOGLE_CALENDAR_WEBHOOK_TOKEN` (optional)

| | |
| --- | --- |
| **Purpose** | Shared secret checked on `X-Goog-Channel-Token` |
| **Local / Render** | `.env` / Dashboard — generate a long random string; not in git |
| **Values** | Independent per env if you like; must match what you register with Google watch |

### `HABIT_DEFAULT_TIME_ZONE` (optional)

| | |
| --- | --- |
| **Purpose** | Wall-clock schedule `HH:MM` → Google `dateTime` until per-user TZ exists |
| **Local / Render** | `.env` / Dashboard |
| **Local / prod values** | e.g. `America/Los_Angeles` (stub default if unset) |

### Not Google env (reminder)

| Var / store | Placement |
| --- | --- |
| Clerk / `FRONTEND_ORIGINS` | Existing local + Render (and publishable Clerk on Vercel) — unchanged by Calendar |
| **Refresh token** | See below — **not** an env var |

---

## Refresh token vs OAuth env (differences)

| | OAuth client env (`GOOGLE_OAUTH_*`) | Refresh token |
| --- | --- | --- |
| **What it is** | App credentials (id, secret, redirect) | Per-user grant to call Calendar API offline |
| **How many** | One set per deploy env (local vs Render redirect URI differs) | One per Habit user connection (v1: one row / user) |
| **Where it lives** | `backend/.env` + Render Dashboard | DB column `google_calendar_connections.refresh_token` (encrypt before prod) |
| **Set via** | You paste from Cloud Console | Google sign-in auto-connect (or Playground / curl while stubs 501) — see `GOOGLE-OAUTH-SETUP.md` §2; never a Connect button |
| **On Vercel?** | No | No |
| **In `render.yaml`?** | Prefer Dashboard / `sync: false` only | Never — database only |
| **Poll job** | Needed so `OauthClient.configured?` is true | Needed so schedule poll finds “connected” users; without it → `no_connected_users` noop |
| **Access token** | N/A | Short-lived; optional on same row (`access_token` / `access_token_expires_at`); refreshed from refresh token (still stubbed) |

**Do not** put the refresh token in `GOOGLE_OAUTH_CLIENT_SECRET` or any `GOOGLE_*` env var.

---

## Quick checklist

1. Cloud: enable Calendar API; Web client; both redirect URIs listed.  
2. Local: fill `GOOGLE_OAUTH_*` (+ optional poll/TZ) in `backend/.env`.  
3. Render: same keys in **Dashboard → Environment**; redirect URI = prod HTTPS callback.  
4. Leave `render.yaml` free of secret literals; do not add Google vars to Vercel.  
5. Obtain refresh token for a **Google** Habit user per `GOOGLE-OAUTH-SETUP.md`; store on `google_calendar_connections` — not in env files. Email users stay without a row (no Connect path).
