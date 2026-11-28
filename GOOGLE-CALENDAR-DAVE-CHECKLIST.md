# Dave / Trip — Google Calendar checklist

Your manual steps only (credentials + dashboards). Agent implements OauthClient / auto-connect / sync code.  
**Product:** Calendar links on **Google** Clerk signup/sign-in — **no Connect button** for email users.  
Details: [`GOOGLE-OAUTH-SETUP.md`](GOOGLE-OAUTH-SETUP.md) · [`GCAL-ENV-PLACEMENT.md`](GCAL-ENV-PLACEMENT.md) · [`google-calendar-sync.md`](google-calendar-sync.md)

**Never** paste client secrets or refresh tokens into chat, git, or Vercel.

---

## A. Google Cloud (once)

- [ ] Create/select Cloud project (e.g. `habit-calendar`)
- [ ] Enable **Google Calendar API**
- [ ] OAuth consent screen: External (or Internal if Workspace-only)
- [ ] Scope: `https://www.googleapis.com/auth/calendar.events`
- [ ] While **Testing**: add your Google account under **Test users**
- [ ] Create **Web application** OAuth client (or reuse the one Clerk will use — IDs must match)
- [ ] Authorized redirect URI — **Clerk Google sign-in (Vercel Path C):**  
  `https://habit-three-delta.vercel.app/__clerk/v1/oauth_callback`
- [ ] Authorized redirect URI — **Clerk FAPI** (if not only using proxy):  
  `https://YOUR_INSTANCE.clerk.accounts.dev/v1/oauth_callback`
- [ ] Authorized redirect URI — **Habit Calendar / Rails (local):**  
  `http://127.0.0.1:3000/api/v1/google_calendar/callback`
- [ ] Authorized redirect URI — **Habit Calendar / Rails (Render, when needed):**  
  `https://habit-00to.onrender.com/api/v1/google_calendar/callback`
- [ ] Copy **Client ID** + **Client Secret** (store privately)

---

## B. Local env (`backend/.env` — gitignored)

- [ ] `GOOGLE_OAUTH_CLIENT_ID=…`
- [ ] `GOOGLE_OAUTH_CLIENT_SECRET=…`
- [ ] `GOOGLE_OAUTH_REDIRECT_URI=http://127.0.0.1:3000/api/v1/google_calendar/callback`
- [ ] Optional: `GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES=5`
- [ ] Optional: `HABIT_DEFAULT_TIME_ZONE=America/Los_Angeles`
- [ ] Tell Agent “local Google env is set” (**do not** send secret values)

---

## C. Clerk (Google sign-in → Calendar)

- [ ] Habit Clerk app: enable **Google** social connection
- [ ] Prefer **custom credentials**: paste the Cloud Web client ID + secret from §A
- [ ] Confirm Clerk’s shown Client ID **matches** Google Cloud Credentials (same client)
- [ ] Cloud client lists exact Path C URI:  
  `https://habit-three-delta.vercel.app/__clerk/v1/oauth_callback`
- [ ] Add Calendar scope `calendar.events` (+ offline/refresh if Clerk offers it)
- [ ] **Decide** how refresh tokens are obtained (tell Agent):
  - [ ] **A** — Clerk Google + additional scopes / Backend API
  - [ ] **B** — Silent Habit OAuth bootstrap after Google Clerk sign-in
  - [ ] **C** — A, then B as fallback

### C2. Clean-slate reset if `redirect_uri_mismatch` on Continue with Google

Full narrative: [`GOOGLE-OAUTH-SETUP.md`](GOOGLE-OAUTH-SETUP.md) §4.

- [ ] Copy Clerk Google **Client ID** → open matching Cloud Web client
- [ ] Copy `redirect_uri` from the Google error; confirm it is listed **exactly**
- [ ] Clerk: remove/disable Google → re-add with custom credentials (same Cloud client)
- [ ] Cloud: ensure `https://habit-three-delta.vercel.app/__clerk/v1/oauth_callback` is listed (no trailing slash)
- [ ] Optional: create a **fresh** Web client → new redirects → paste into Clerk (+ Habit `GOOGLE_OAUTH_*` if sharing)
- [ ] Hard-refresh Habit → retry **Continue with Google**
- [ ] Do **not** “fix” Clerk sign-in by pointing Google at `/api/v1/google_calendar/callback`

---

## D. Your existing local Habit user

- [ ] Check Clerk → Users → your account → external accounts: is **Google** linked?
- [ ] If **yes**: after Agent ships auto-connect, sign out → **Continue with Google**; consent Calendar if asked
- [ ] If **email only**: link/sign in with Google (same email preferred) — Calendar will not sync on email/password alone
- [ ] If you need a token **before** auto-connect ships: follow `GOOGLE-OAUTH-SETUP.md` §2 (Playground/curl) → put refresh token on your user’s `google_calendar_connections` row via Rails console only (never commit)

---

## E0. OauthClient only (after P0 lands — before auto-connect / push-pull)

Prereq: §A + §B done; `backend/.env` sourced in the shell that runs Rails.

```bash
cd backend
set -a && source .env && set +a
bundle exec rails db:migrate
bundle exec rails console
```

In console (replace clerk id with yours):

```ruby
user = User.find_by!(clerk_user_id: "user_…")  # or User.first
puts GoogleCalendar::OauthClient.authorization_url_for(user: user)
```

- [ ] Open that URL in a browser → Allow Calendar → land on `/api/v1/google_calendar/callback`
- [ ] Callback JSON shows `connected: true` (not 501)
- [ ] Console: `user.reload.google_calendar_connection` has `refresh_token`, `access_token`, `access_token_expires_at`
- [ ] Optional refresh check: `user.google_calendar_connection.refresh_access_token!` updates `access_token` / expiry
- [ ] Confirm `GoogleCalendar::OauthClient.configured?` → `true` in a shell that sourced `.env`

## E. Local verify (after auto-connect + push/pull)

- [ ] `cd backend && bundle exec rails db:migrate`
- [ ] Sign in with **Google** locally (`http://127.0.0.1:5173`)
- [ ] Confirm a `google_calendar_connections` row exists for your user (refresh_token present)
- [ ] Create/edit a schedule item → appears on Google Calendar
- [ ] Edit that event in Google → run poll / wait → Habit updates (**Google wins**)
- [ ] Optional dry-run check anytime:  
  `cd backend && DRY_RUN=1 bundle exec rake google_calendar:poll`

---

## F. Do not

- [ ] No Connect Calendar button / manual connect for email users
- [ ] No Google **client secret** / refresh token on Vercel
- [ ] No secrets in `render.yaml` git literals (use Render Dashboard when going prod)
- [ ] No refresh token in `GOOGLE_OAUTH_*` env vars (DB column only)
- [ ] No mixing Clerk `__clerk` redirect with Habit Rails Calendar redirect

---

## Done when

You can check A–C, Agent has OauthClient + auto-connect + push/pull, and E shows two-way sync on your local Google user.
