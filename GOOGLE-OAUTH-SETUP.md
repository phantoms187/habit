# Google OAuth setup (manual — Trip)

Concise checklist for Calendar sync. App connect/callback are still stubs (501); use this to register the Cloud project, grab a refresh token, and set env names. Design: [`google-calendar-sync.md`](google-calendar-sync.md).

**Do not commit secrets. Do not put Google client secret on Vercel** (SPA only) — local `backend/.env` and **Render** only.

---

## 1. Google Cloud — enable API + OAuth app

1. [Google Cloud Console](https://console.cloud.google.com/) → create/select project (e.g. `habit-calendar`).
2. **APIs & Services → Library** → enable **Google Calendar API**.
3. **OAuth consent screen**
   - User type: External (or Internal if Workspace-only).
   - App name: Habit; your contact email.
   - Scopes → add:  
     `https://www.googleapis.com/auth/calendar.events`  
     (events only; avoid full `calendar` unless you need calendar list.)
   - While status is **Testing**, add your Google account under **Test users**.
4. **Credentials → Create credentials → OAuth client ID**
   - Type: **Web application**.
   - Authorized JavaScript origins (optional for server redirect flow):  
     `http://127.0.0.1:5173` · `https://habit-three-delta.vercel.app`
   - Authorized redirect URIs (required):  
     - Local: `http://127.0.0.1:3000/api/v1/google_calendar/callback`  
     - Render: `https://habit-00to.onrender.com/api/v1/google_calendar/callback`  
       (or your current Render hostname — must match `GOOGLE_OAUTH_REDIRECT_URI` exactly.)
5. Copy **Client ID** and **Client Secret**.

---

## 2. Refresh token (local flow or Playground)

Needed: `access_type=offline` + `prompt=consent` so Google returns a **refresh_token**.

### A. App local flow (when stubs are implemented)

1. Set local env (section 3) with the local redirect URI.
2. Sign in to Habit (Clerk) → hit Connect (`GET /api/v1/google_calendar/connect`).
3. Consent → callback exchanges `code` → row on `google_calendar_connections.refresh_token`.

Until connect/callback leave 501, use Playground (B) for a manual token.

### B. [OAuth 2.0 Playground](https://developers.google.com/oauthplayground) (manual)

1. Gear → **Use your own OAuth credentials** → paste Client ID + Secret.
2. Select/authorize scope: `https://www.googleapis.com/auth/calendar.events`.
3. Exchange authorization code → copy **Refresh token** (and note access token expires).
4. Keep the refresh token private; later it belongs in DB / encrypted storage, not in git.  
   (Playground redirect is Google’s own URI — fine for obtaining a token; production connect must use Habit’s redirect URIs above.)

---

## 3. Exact env var names (from stubs / `.env.example`)

| Variable | Local | Render |
| --- | --- | --- |
| `GOOGLE_OAUTH_CLIENT_ID` | yes | yes |
| `GOOGLE_OAUTH_CLIENT_SECRET` | yes | yes |
| `GOOGLE_OAUTH_REDIRECT_URI` | `http://127.0.0.1:3000/api/v1/google_calendar/callback` | `https://habit-00to.onrender.com/api/v1/google_calendar/callback` |
| `GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES` | optional (`5`) | optional (`5`) |
| `GOOGLE_CALENDAR_WEBHOOK_URL` | optional (watch later) | optional public HTTPS → `/api/v1/google_calendar/notifications` |
| `GOOGLE_CALENDAR_WEBHOOK_TOKEN` | optional | optional shared secret |
| `HABIT_DEFAULT_TIME_ZONE` | optional (`America/Los_Angeles`) | optional |

Placeholders live in `backend/.env.example`. Copy into local `backend/.env` and Render **Environment** yourself — this doc does not edit those files.

Poll (after OAuth works): `cd backend && bundle exec rake google_calendar:poll` (use `DRY_RUN=1` to skip Google). Recurring: Render Cron every 5 minutes, not Vercel.
