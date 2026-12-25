# Google Calendar two-way sync (design sketch)

Status: **sketch only** — design notes + thin Rails stubs. Not production sync.

Sync target today: habit **schedule items** ↔ Google Calendar **events**. Todos / notes / focus items are out of scope for v1.

Conflict rule (product): **Google always wins** when the same linked event was edited on both sides since the last successful sync.

---

## Goals

1. **Google signup / sign-in auto-connects Calendar** for that user (per-user OAuth on `primary`). No separate “Connect Google Calendar” control.
2. **Email / password (non-Google) users do not get Calendar sync** and must not see a Connect button or manual OAuth path.
3. Habit create/update/destroy of a schedule item **pushes** to Google when the user has an auto-connected Calendar.
4. Habit **pulls** Google changes (polling first; optional push notifications later).
5. Linked events stay 1:1 via `schedule_items.google_event_id`.
6. On conflict, overwrite habit from Google (never overwrite Google from a stale habit edit).

Non-goals for this sketch: full gem wiring, token encryption at rest, Connect UI, Calendar linking for email-only accounts, background queue in production, multi-calendar, recurring Google events → habit expansion.

---

## OAuth app registration

Register a Google Cloud project OAuth client for habit.

### Console steps

1. [Google Cloud Console](https://console.cloud.google.com/) → create/select project (e.g. `habit-calendar`).
2. **APIs & Services → Library** → enable **Google Calendar API**.
3. **APIs & Services → OAuth consent screen**
   - User type: **External** (or Internal if Workspace-only).
   - App name: Habit
   - Support / developer email: Trip’s contact email
   - Scopes (restricted):  
     - `https://www.googleapis.com/auth/calendar.events`  
     Prefer events-only over full `calendar` unless calendar list is required.
   - Test users: add Trip’s Google account while the app is in Testing.
4. **Credentials → Create credentials → OAuth client ID**
   - Application type: **Web application**
   - Authorized JavaScript origins (SPA, if used later):  
     `http://127.0.0.1:5173`, production Vercel origin
   - Authorized redirect URIs (Rails callback):  
     - Local: `http://127.0.0.1:3000/api/v1/google_calendar/callback`  
     - Prod: `https://<render-host>/api/v1/google_calendar/callback`
5. Copy **Client ID** and **Client Secret** into host env (never commit).

### Env placeholders

See `backend/.env.example`:

| Variable | Purpose |
|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | OAuth client ID |
| `GOOGLE_OAUTH_CLIENT_SECRET` | OAuth client secret |
| `GOOGLE_OAUTH_REDIRECT_URI` | Must match console redirect exactly |
| `GOOGLE_CALENDAR_WEBHOOK_URL` | Optional; public HTTPS URL for Calendar push notifications |
| `GOOGLE_CALENDAR_WEBHOOK_TOKEN` | Shared secret verified on webhook `X-Goog-Channel-Token` |

---

## Who gets Calendar sync

| Sign-in method | Calendar |
| --- | --- |
| **Google** (Clerk social signup / sign-in) | Auto-connect that user’s Calendar (per-user OAuth). No Connect button. |
| **Email / password** (or other non-Google) | **No** Calendar sync. **No** Connect button. Push/pull no-op until they use Google sign-in. |

Clerk remains the Habit identity provider. Calendar tokens are stored per Habit `User` on `google_calendar_connections` (one row per user).

---

## Refresh-token acquisition (path B — Habit Calendar OAuth)

**Removed from product:** `GET /google_calendar/connect`, settings “Connect Calendar”, and any manual OAuth entry for email users.

Clerk stays identity-only (`openid` / email / profile). Habit does **not** read a Calendar grant from Clerk.

### First-time Google setup prompt

1. After Clerk sign-in, Habit checks whether a Google account is associated with the Habit user (`CLERK_SECRET_KEY` Backend API lookup of `external_accounts`).
2. Email-only accounts skip this path: no prompt, no Calendar OAuth.
3. The first time a Google-associated account is set up, and Calendar is not already connected, the SPA prompts: import and sync Google Calendar.
4. If the user accepts, Habit starts its own authorize redirect (`access_type=offline`, `prompt=consent`) against the existing Render callback. The callback stores tokens on `google_calendar_connections`.
5. Later sign-ins do not prompt again. After Calendar is connected, pull runs on load and every 5 minutes. A small refresh-circle icon next to **Schedule** in the navigation bar can also pull immediately. A stale last pull or a legacy plain sync token triggers a full backfill. If Google rejects the stored refresh token, sync returns `reconnect: true` and an authorize URL from the existing Habit Calendar OAuth flow.

### Habit authorize params

Authorize params (when Habit hosts the Google client):

- `client_id` / `redirect_uri` = `GOOGLE_OAUTH_REDIRECT_URI`
- `response_type=code`
- `scope=https://www.googleapis.com/auth/calendar.events`
- `access_type=offline` — **required** for refresh token
- `prompt=consent` — first link / re-grant so Google returns refresh_token
- `state` — signed CSRF + `user_id`

Callback: `GET /api/v1/google_calendar/callback?code=...&state=...` → exchange code → persist connection. Email-only sessions must never trigger this redirect.

### Token refresh

Before Calendar API calls, if access token expired: POST refresh_token → new access_token. On `invalid_grant`, clear connection and require the user to **sign in with Google again** (not a Connect button).

Implemented: `GoogleCalendar::OauthClient` (authorize, exchange, refresh, revoke, store on `google_calendar_connections`).  
Implemented: `GoogleCalendar::AutoConnectFromGoogleSignIn` (Google-account gate + first-time prompt).

---

## Data model (proposed)

### `google_calendar_connections`

| Column | Notes |
|---|---|
| `user_id` | Unique; one connection per user for v1 |
| `refresh_token` | Secret; encrypt before production (`encrypts` / KMS) |
| `access_token` | Short-lived; optional to persist |
| `access_token_expires_at` | |
| `calendar_id` | Default `primary` |
| `sync_token` | Calendar `events.list` incremental sync token |
| `channel_id` / `resource_id` / `channel_expires_at` | Push notification watch channel |
| `last_pulled_at` | Last successful pull |

### `schedule_items` additions

| Column | Notes |
|---|---|
| `google_event_id` | Google event id; unique per user when present |
| `google_etag` | Last known etag from Google |
| `google_synced_at` | Last successful push or pull apply |
| `sync_origin` | `habit` \| `google` — who last wrote the linked pair |
| `suppress_google_push` | In-memory/callback flag pattern: skip push when applying a Google pull (avoid echo) |

Migration stub: `backend/db/migrate/20261128010000_create_google_calendar_sync_sketch.rb`  
(Apply when implementing for real; sketch ships the file so schema intent is in-repo.)

---

## Field mapping

| Habit `ScheduleItem` | Google Calendar event |
|---|---|
| `title` | `summary` |
| `day.date` + `starts_at` / `ends_at` | `start.dateTime` / `end.dateTime` (user TZ) or timed event in America/Los_Angeles until per-user TZ exists |
| blank `ends_at` | start + default duration (e.g. 30m) **or** timed start with end = start (decide in implementation) |
| `category` / `category_color` | optional `extendedProperties.private.habit_category`; `category_color` ↔ Google classic palette (`event.colorId` via `colors.get`, else CalendarList `backgroundColor`) |
| habit id | `extendedProperties.private.habit_schedule_item_id` |
| — | `description` may include “Synced from Habit” for humans |

Stub: `GoogleCalendar::EventMapper`.

Timezone note: schedule items store wall-clock `HH:MM` on a `Day#date` without a user timezone column today. v1 should pick an explicit TZ (env `HABIT_DEFAULT_TIME_ZONE` or user preference later). Documented risk: overnight wake→bed continuum may not map 1:1 to Google all-day semantics — sync **timed** events only in v1.

---

## Push: habit → Google

Trigger after successful schedule item create/update/destroy (controller or model callback → job).

```
ScheduleItemsController#create/update/destroy
  → GoogleCalendarPushJob.perform_later(user_id, schedule_item_id, action)
    → GoogleCalendar::PushHabitEvent.call(...)
```

Behavior:

| Action | Google API |
|---|---|
| create (no `google_event_id`) | `events.insert` → store returned id/etag |
| update (has id) | `events.patch` / `events.update` |
| destroy (has id) | `events.delete` → clear local google fields if soft-delete ever exists; hard delete today |
| update without connection | no-op |
| `suppress_google_push` | no-op (pull path) |

Echo guard: pulls that write habit must set `suppress_google_push` (or compare etag) so the outbound job does not bounce the same change back.

Stubs: `GoogleCalendar::PushHabitEvent`, `GoogleCalendarPushJob`.

---

## Pull: Google → habit

### Option A — Polling (v1 recommended)

**Poll interval: every 5 minutes** (override with `GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES`).

This app has **no Sidekiq**. Recurring poll uses Active Job + host cron / Solid Queue recurring config:

| Piece | Role |
|---|---|
| `GoogleCalendarSchedulePollJob` | Every N minutes: find users with a refresh_token → enqueue per-user poll (or noop / dry-run) |
| `GoogleCalendarPollJob` | One user → `GoogleCalendar::PullChanges` |
| `backend/config/recurring.yml` | Sketch schedule `every 5 minutes` (Solid Queue when enabled) |
| `rake google_calendar:poll` | Local / Render Cron entry (`DRY_RUN=1` for noop path) |

Periodic job per connected user (also on app open / “Sync now”):

1. `events.list` with `syncToken` when present; on `410 Gone`, full sync with `timeMin` window then store new `syncToken`.
2. For each changed event:
   - Match `extendedProperties.private.habit_schedule_item_id` **or** `google_event_id` on habit.
   - If habit-linked and Google changed → **apply Google fields to habit** (Google wins).
   - If Google event deleted → destroy or unlink local item (product choice: destroy linked habit item in v1).
   - If new Google event with no habit link → **optional v1**: create habit schedule item on that date (or ignore until user opts in). Default sketch: **import unknown events** into the day for `start` date so the day view stays complete.
3. Update `last_pulled_at`, `sync_token`.

Stubs: `GoogleCalendar::PullChanges`, `GoogleCalendarPollJob`, `GoogleCalendarSchedulePollJob`.

#### Local run

```bash
cd backend
bundle exec rake google_calendar:poll DRY_RUN=1
# or without dry-run (still noops if no OAuth / no refresh_token rows):
bundle exec rake google_calendar:poll
```

Without OAuth env or connected users the job returns a clear `:noop` summary (does not call Google).

### Option B — Push notifications (follow-on)

1. `events.watch` with `GOOGLE_CALENDAR_WEBHOOK_URL` + channel token.
2. Google POSTs to `POST /api/v1/google_calendar/notifications` (headers only; body empty).
3. Handler verifies channel token → enqueues `GoogleCalendarPollJob` for that user (watch is a hint, not a payload).
4. Renew channel before `channel_expires_at` (~1–7 days).

Webhook does **not** replace incremental list; it only triggers a pull sooner.

---

## Conflict resolution: Google always wins

Definition of conflict: linked pair where habit `updated_at` (or content hash) changed **and** Google `etag` / `updated` changed since `google_synced_at`.

Resolution:

1. Prefer Google event body as source of truth.
2. Apply mapped fields onto the habit `ScheduleItem`.
3. Set `sync_origin = "google"`, refresh `google_etag` / `google_synced_at`.
4. Do **not** push habit’s divergent edit afterward.
5. If a habit edit is in-flight locally when pull runs, still overwrite habit (product rule). Optional later: toast “Updated from Google Calendar”.

Unlinked habit-only edits: push normally.  
Unlinked Google-only events: import or ignore per policy above — not a conflict.

Stub: `GoogleCalendar::ConflictResolver` (always returns `:accept_google`).

---

## API surface (stubs)

**No Connect endpoint.** Auto-connect runs from Google sign-in, not from a user-initiated connect route.

| Method | Path | Role |
|---|---|---|
| GET | `/api/v1/google_calendar/callback` | Habit OAuth code exchange → persist connection (signed `state`; Google users) |
| GET | `/api/v1/google_calendar/import` | First-time Calendar import prompt? (email users → `prompt: false`) |
| POST | `/api/v1/google_calendar/import` | Record first-time decision; Google accept returns Habit authorize URL |
| GET | `/api/v1/google_calendar/status` | Synced? last_pulled_at? (email users → not connected) |
| DELETE | `/api/v1/google_calendar/connection` | Revoke / clear Calendar tokens (optional; re-link by signing in with Google again) |
| POST | `/api/v1/google_calendar/sync` | Pull now for a connected user (no-op if no connection) |
| POST | `/api/v1/google_calendar/notifications` | Google webhook (no Clerk; token header) |
| POST/GET | `/api/v1/google_calendar/cron_pull` | Scheduler pull/poll (`CRON_SECRET` Bearer or `X-Cron-Secret`; no Clerk). Optional `user_id` = rake pull; omit = all connected (sync). Vercel Cron hits SPA `/api/cron/…` which forwards here; Render Cron can curl this or run rake. |

Controller: `callback`, `import`, `status`, and `sync` are implemented. `destroy` / `notifications` still `501`. Former `GET …/connect` **removed**.

Callback auth note: Google’s redirect cannot send the Clerk Bearer header. Validate `state` (must be a Google-linked user). Webhook: verify `X-Goog-Channel-Token` only.

---

## Security & ops

- Store refresh tokens encrypted; redact in logs (`filter_parameter_logging`).
- Never log full OAuth codes or tokens.
- Rate-limit callback / auto-connect; single connection row per user.
- Never offer Calendar OAuth to email-only sessions.
- Render must expose HTTPS webhook URL if using watch.
- Clerk = Habit identity; Google social = gate for Calendar; Calendar API uses per-user tokens on `google_calendar_connections`.

---

## Implementation order (when leaving sketch)

1. Apply migration; encrypt tokens.
2. Path B: keep Clerk Google scopes as identity-only; implement `AutoConnectFromGoogleSignIn` with Habit OauthClient / callback.
3. Prompt Google-associated users once after first setup; **do not** add a Connect button.
4. Wire `PushHabitEvent` + enqueue from `ScheduleItemsController` (skip if no connection).
5. Ship polling pull + Schedule-nav refresh icon / status (“Calendar linked via Google sign-in”).
6. Add watch notifications if polling latency is insufficient.

---

## Stub map (in-repo)

| Path | Role |
|---|---|
| `google-calendar-sync.md` (repo root) | This design |
| `GOOGLE-OAUTH-SETUP.md` / `GCAL-ENV-PLACEMENT.md` | Manual Cloud/env notes (aligned with auto-connect) |
| `REFERENCE-DOCS.md` (repo root) | Index of all root reference docs |
| `backend/app/services/google_calendar/oauth_client.rb` | Real OAuth (exchange/refresh/store); other `*.rb` still stubs |
| `backend/app/jobs/google_calendar_push_job.rb` | Outbound job stub |
| `backend/app/jobs/google_calendar_poll_job.rb` | Per-user inbound poll stub |
| `backend/app/jobs/google_calendar_schedule_poll_job.rb` | Recurring every-5-min fan-out stub |
| `backend/config/recurring.yml` | Solid Queue / cron schedule sketch |
| `backend/lib/tasks/google_calendar.rake` | `rake google_calendar:poll` |
| `backend/app/models/google_calendar_connection.rb` | AR model stub |
| `backend/app/controllers/api/v1/google_calendar_controller.rb` | Callback, import, status, sync live; destroy/notifications → 501 (no connect) |
| `backend/db/migrate/20261128010000_create_google_calendar_sync_sketch.rb` | Schema sketch |
| `backend/.env.example` | Google env placeholders |
| `backend/config/routes.rb` | Google Calendar routes (no connect) |

Stubs intentionally raise / return not-implemented (or `:noop` / `:dry_run`) rather than calling Google.
