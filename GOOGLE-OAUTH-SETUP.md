# Google OAuth setup (manual — Trip)

Concise checklist for Calendar sync. **Product:** Google Clerk signup/sign-in **auto-connects** that user’s Calendar (per-user OAuth). **No Connect button**; email/password users do not link Calendar. Auto-connect / callback stubs are still 501 — use this to register the Cloud project, grab a refresh token for Google users, and set env names. Design: [`google-calendar-sync.md`](google-calendar-sync.md).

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

Goal: a long-lived **refresh_token** for the **Google** account you sign into Habit with, so Habit can mint short-lived access tokens later. Production will obtain this during **Google signup/sign-in** (Clerk + Calendar scopes / silent bootstrap) — **not** via a Connect button.

You need **`access_type=offline`** and **`prompt=consent`** or Google often omits the refresh token.

`GoogleCalendar::OauthClient` is implemented (authorize URL, code exchange, refresh, revoke, persist on `google_calendar_connections`). Preferred local path: rails console → `OauthClient.authorization_url_for(user:)` → browser consent → `GET …/callback` stores tokens. Until **auto-connect** ships, you can still use hand curl / [OAuth 2.0 Playground](https://developers.google.com/oauthplayground) (§2.7) for a Google-linked Habit user only.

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
- **`redirect_uri_mismatch` (Habit Calendar client)** — authorize URL, token POST, and Cloud console URI must match exactly (`127.0.0.1` ≠ `localhost`).  
- **`redirect_uri_mismatch` (Clerk Google sign-in)** — different URI than Habit’s Rails callback; see **§4** clean-slate.  
- **External + Testing + not a test user** — consent fails; add the account.  
- **Code reuse / delay** — `invalid_grant`; get a fresh code.  
- **Wrong Google account** in the browser — wrong calendar later; use the test user you intend.  
- **Publishing to Production** (External) — triggers verification for sensitive scopes; stay on Testing for personal use.  
- **Vercel** — never host Google **client secret** or refresh token there; Calendar API secrets stay on Rails. Clerk Google **sign-in** still needs the correct **`/__clerk/...`** redirect on the Cloud client (§4).  
- **Auto-connect still stubbed** — `AutoConnectFromGoogleSignIn` remains NotImplemented; use OauthClient console + callback (§E0 in Dave checklist) or curl/Playground until Clerk auto-connect lands.  
- **No Connect UI** — do not add a Connect Calendar button for email users; they stay unsynced.  
- **Access token expiry** — normal; `OauthClient.refresh_and_store!` / `connection.refresh_access_token!` POSTs `grant_type=refresh_token` and updates the row.

### 2.9 Later: Google sign-in auto-connect (when stubs land)

1. Clerk: enable Google social + Calendar `calendar.events` scopes (offline if available).  
2. Set section 3 env (redirect URI for silent bootstrap fallback).  
3. User **Continues with Google** → Habit runs `GoogleCalendar::AutoConnectFromGoogleSignIn` → upserts `google_calendar_connections` for that user.  
4. Optional fallback only: one automatic authorize→`/google_calendar/callback` after Google sign-in (signed `state`) — still not a Connect button.  
Until then, use §2.2–2.6 or §2.7 for a Google user’s token.

---

## 4. Clean-slate: Clerk + Google `redirect_uri_mismatch`

Two different Google redirect URIs show up in this stack. Mixing them causes **`redirect_uri_mismatch`**.

| Flow | Who owns the OAuth client | Redirect Google must allow (exact) |
| --- | --- | --- |
| **Clerk “Continue with Google”** (sign-in) | Client ID shown in **Clerk → Google** (often custom credentials) | **Path C (Vercel):** `https://habit-three-delta.vercel.app/__clerk/v1/oauth_callback` |
| | | **Clerk FAPI (no proxy):** `https://YOUR_INSTANCE.clerk.accounts.dev/v1/oauth_callback` |
| | | **Local Path C** (if `VITE_CLERK_PROXY_URL=/__clerk`): `http://127.0.0.1:5173/__clerk/v1/oauth_callback` |
| **Habit Calendar bootstrap / curl** (later auto-connect fallback) | `GOOGLE_OAUTH_*` in `backend/.env` | `http://127.0.0.1:3000/api/v1/google_calendar/callback` (local) · Render host `/api/v1/google_calendar/callback` (prod) |

Habit’s SPA on Vercel uses Path C (`frontend/middleware.js` → `/__clerk`). For production Google **sign-in**, the Cloud client Clerk uses must list the **`…/__clerk/v1/oauth_callback`** URI — **not** only the Rails Calendar callback.

### Reset checklist (do in order)

1. **Verify Clerk’s Google client ID**  
   Clerk Dashboard → **User & authentication → Social connections → Google** → open settings / custom credentials. Copy the **Client ID**. In [Google Cloud → Credentials](https://console.cloud.google.com/apis/credentials), open the matching **Web client** (IDs must match character-for-character).
2. **Note which redirect Google is complaining about**  
   From the error URL / Google error page, copy the `redirect_uri=` value. That exact string must appear under **Authorized redirect URIs** on **that** Web client.
3. **Re-add Google provider in Clerk (clean slate)**  
   - Disable/remove **Google** on the Clerk social connections list (confirm).  
   - Re-enable **Google**.  
   - Prefer **custom credentials**: paste the same Client ID + Secret from the Cloud Web client you just verified.  
   - Save; wait a minute for Clerk to pick up changes.
4. **Set exact Vercel `__clerk` callback on that Cloud client**  
   Under **Authorized redirect URIs**, add (no trailing slash, https, correct host):  
   `https://habit-three-delta.vercel.app/__clerk/v1/oauth_callback`  
   Also add FAPI and/or local proxy URIs you actually use (table above). Keep Habit Calendar Rails URIs on the same or a separate client as needed — do not replace `__clerk` with `/api/v1/google_calendar/callback` for Clerk sign-in.
5. **Optional: fresh OAuth Web client**  
   If IDs are tangled (old Clerk-managed client vs Habit client): create a **new** Web application client → add all needed redirects (`__clerk` + Rails Calendar if sharing) → paste **new** ID/secret into Clerk Google custom credentials **and** into local `GOOGLE_OAUTH_*` only if this client is also used for Calendar bootstrap → delete or stop using the old client for Habit.
6. **Retry**  
   Hard-refresh Habit → **Continue with Google**. If still mismatch, compare the error’s `redirect_uri` to Cloud again (typo, `www`, http/https, trailing slash, wrong Vercel preview host).

### Quick “do not mix”

- Clerk sign-in ≠ `…/api/v1/google_calendar/callback`  
- Calendar env `GOOGLE_OAUTH_REDIRECT_URI` ≠ `…/__clerk/v1/oauth_callback`  
- Preview deployments (`*.vercel.app` other than production) need their own `__clerk` URI listed if you sign in there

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
