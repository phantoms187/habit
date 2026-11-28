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

## 2. Refresh token — practical sequence

Goal: a long-lived **refresh_token** for your Google account so Habit can mint short-lived access tokens later. You need **`access_type=offline`** and **`prompt=consent`** or Google often omits the refresh token.

Until Habit connect/callback leave **501**, do this by hand (browser + curl) or via [OAuth 2.0 Playground](https://developers.google.com/oauthplayground) (§2.7).

### 2.1 Consent screen (before any authorize URL)

1. **APIs & Services → OAuth consent screen**
2. **User type**
   - **External** — personal Gmail / most cases. App stays in **Testing** until you publish; only **Test users** can consent.
   - **Internal** — Google Workspace org only; all users in that org can consent (no test-user list).
3. If **External + Testing**: **Audience / Test users** → add the exact Google account you will use (e.g. Trip’s Gmail). Skip this and you get `access_denied` / “app not verified” for that user.
4. Confirm scope on the consent screen (or add at authorize time):  
   `https://www.googleapis.com/auth/calendar.events`
5. Leave Publishing status as **Testing** for solo/dev use (no verification needed for test users).

### 2.2 Build the authorize URL

Use your Web client ID and a redirect URI that is **already listed** on the client (local Habit callback below, or Playground’s URI if using §2.7).

```text
https://accounts.google.com/o/oauth2/v2/auth
  ?client_id=YOUR_CLIENT_ID.apps.googleusercontent.com
  &redirect_uri=http%3A%2F%2F127.0.0.1%3A3000%2Fapi%2Fv1%2Fgoogle_calendar%2Fcallback
  &response_type=code
  &scope=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fcalendar.events
  &access_type=offline
  &prompt=consent
  &include_granted_scopes=true
```

| Param | Why |
| --- | --- |
| `scope` | Calendar **events** only |
| `access_type=offline` | Ask for refresh token |
| `prompt=consent` | Force consent UI so refresh token is issued again on re-connect |
| `response_type=code` | Auth-code flow (not implicit) |
| `redirect_uri` | Must match console + later token POST **character-for-character** |

Open that URL in a browser (same Google account as test user). Optional: add `&state=anything-you-choose` and check it comes back on the redirect (CSRF hygiene; Habit will sign state when stubs land).

### 2.3 Consent in the browser

1. Sign in as the test user if prompted.
2. Review scopes → **Allow**.
3. Google redirects to your `redirect_uri` with `?code=...` (and `state` if you sent one).  
   Example:  
   `http://127.0.0.1:3000/api/v1/google_calendar/callback?code=4/0A…&scope=…`  
   Rails may show 501 / connection refused — **that is fine**; you only need the address bar.

### 2.4 Capture the authorization `code`

1. Copy the `code` query value only (URL-decode if needed; stop before `&`).
2. Codes are **one-time** and expire in ~**1 minute** — run the token POST immediately.
3. If you see `error=redirect_uri_mismatch` / `access_denied`, fix console redirect list or test users and restart from §2.2 (do not reuse an old code).

### 2.5 Token POST (exchange code → refresh_token)

```bash
curl -s -X POST https://oauth2.googleapis.com/token \
  -d "code=PASTE_CODE_HERE" \
  -d "client_id=YOUR_CLIENT_ID.apps.googleusercontent.com" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "redirect_uri=http://127.0.0.1:3000/api/v1/google_calendar/callback" \
  -d "grant_type=authorization_code"
```

Successful JSON includes roughly:

- `access_token` — short-lived (~1h); not what you store long-term  
- `expires_in` — seconds  
- **`refresh_token`** — keep this (may be missing if you skipped `prompt=consent` / already granted without offline)  
- `scope`, `token_type`

If there is no `refresh_token`: revoke Habit access at [Google Account → Third-party access](https://myaccount.google.com/permissions), then repeat §2.2 with `prompt=consent`.

### 2.6 Where to paste the refresh token

| Place | When |
| --- | --- |
| **Do not** put it in `GOOGLE_OAUTH_*` env vars | Those are **client** id/secret/redirect only (section 3) |
| **Do not** commit it to git / chat / PR | Secret |
| `google_calendar_connections.refresh_token` for your Habit `users` row | Intended store once sync is real (encrypt before prod) |
| Manual local check today | Rails console after migrate, e.g. attach to your Clerk-backed user: set `refresh_token`, `calendar_id: "primary"` on `GoogleCalendarConnection` — never write secrets into tracked files |
| Playground / password manager (temporary) | OK while testing; delete when moved into DB |

Env vars you **do** set (local `backend/.env` + Render): section 3. Refresh token ≠ client secret.

### 2.7 Shortcut: OAuth Playground

1. [OAuth 2.0 Playground](https://developers.google.com/oauthplayground) → gear → **Use your own OAuth credentials** → Client ID + Secret.  
2. Add your Playground redirect on the Cloud client if Google shows mismatch (Playground documents its redirect URI).  
3. Left: scope `https://www.googleapis.com/auth/calendar.events` → Authorize → Allow.  
4. **Exchange authorization code for tokens** → copy **Refresh token**.  
5. Still paste/store per §2.6 (not into OAuth client env vars).

### 2.8 Gotchas

- **No refresh_token in JSON** — missing `access_type=offline` or `prompt=consent`, or prior grant without offline; revoke and retry.  
- **`redirect_uri_mismatch`** — authorize URL, token POST, and Cloud console URI must match exactly (`127.0.0.1` ≠ `localhost`).  
- **External + Testing + not a test user** — consent fails; add the account.  
- **Code reuse / delay** — `invalid_grant`; get a fresh code.  
- **Wrong Google account** in the browser — wrong calendar later; use the test user you intend.  
- **Publishing to Production** (External) — triggers verification for sensitive scopes; stay on Testing for personal use.  
- **Vercel** — never host client secret or refresh token there; callback is Rails (local/Render).  
- **Habit connect still 501** — expected on PR #41 stubs; manual curl/Playground is the path until OauthClient is implemented.  
- **Access token expiry** — normal; production uses refresh_token → `POST .../token` with `grant_type=refresh_token` (also still stubbed).

### 2.9 Later: app local Connect flow (when stubs land)

1. Set section 3 env with local redirect URI.  
2. Clerk sign-in → `GET /api/v1/google_calendar/connect`.  
3. Consent → callback exchanges code → writes `google_calendar_connections.refresh_token` for `current_user`.  
Until then, use §2.2–2.6 or §2.7.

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
