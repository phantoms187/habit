# Habit

A daily habit tracker with a React frontend, a Rails API, and PostgreSQL. Each day has a todo list, a schedule, notes, and journal entries. The UI uses an earthy palette centered on dark forest green.

## Project layout

- `backend/` — Rails 8 API
- `frontend/` — React + Vite, styled-components, Jest, and Storybook
- `android/` — native Kotlin client for BOOX Note Air 6 C, calling the Rails API
- `scripts/` — helpers for WSL Postgres, Rails, and the frontend

Every frontend component lives in its own folder with:

- the component
- a styled-components file
- a Jest test
- a Storybook story

## Prerequisites

This app is set up to run in Ubuntu on WSL, which already has Ruby, Rails, Node, and PostgreSQL on this machine.

- Ruby 3.2 and Rails 8.1
- PostgreSQL 12+
- Node 18+ (Node 21 works)

Start the local Postgres cluster before Rails:

```bash
export PATH="/usr/lib/postgresql/12/bin:$PATH"
pg_ctl -D "$HOME/pgdata" -l "$HOME/pg.log" start
```

If you use a normal Postgres install, set `DB_HOST=localhost` (and username/password as needed).

## Backend

```bash
cd backend
bundle install
bundle exec rails db:prepare
bundle exec rails db:seed
bundle exec rails server -b 0.0.0.0 -p 3000
```

API examples:

- `GET /api/v1/days/2026-11-13`
- `GET /api/v1/weeks/2026-11-08`
- `POST /api/v1/week_review_items` with `{ "week_start": "2026-11-08", "week_review_item": { "kind": "big_win", "title": "Finished the book" } }` (`kind` is `big_win`, `improvement`, or `plan_personal`, `plan_work`, `plan_family`, `plan_dogs`)
- `POST /api/v1/todos` with `{ "date": "2026-11-13", "todo": { "title": "Walk" } }`
- `POST /api/v1/schedule_items` with `{ "date": "...", "schedule_item": { "title": "Deep work", "starts_at": "09:00", "ends_at": "11:30" } }`
- `POST /api/v1/notes` with `{ "date": "...", "note": { "title": "Intention", "body": "..." } }`
- `GET /api/v1/journal_entries?start=2026-11-09&end=2026-11-15`
- `POST /api/v1/journal_entries` with `{ "journal_entry": { "date": "2026-11-13", "title": "Quiet morning", "body": "..." } }`
- `PATCH /api/v1/journal_entries/:id` with `{ "journal_entry": { "title": "Slow morning", "body": "..." } }`
- `GET /api/v1/journal_notes?week_start=2026-11-08`
- `POST /api/v1/journal_notes` with `{ "journal_note": { "week_start": "2026-11-08", "title": "Focus", "body": "..." } }`
- `DELETE /api/v1/journal_notes/:id`
- `GET /api/v1/journal_month_notes?month_start=2026-11-01`
- `POST /api/v1/journal_month_notes` with `{ "journal_month_note": { "month_start": "2026-11-01", "title": "Theme", "body": "..." } }`
- `DELETE /api/v1/journal_month_notes/:id`

## Auth (Clerk Hobby)

Sign-in uses [Clerk](https://clerk.com). Copy placeholders from `frontend/.env.example` and `backend/.env.example`, then follow [`habit-clerk-setup.md`](habit-clerk-setup.md) (create the Clerk app, paste keys into Vercel / Render / local env).

Without `VITE_CLERK_PUBLISHABLE_KEY`, the SPA shows a clear config error instead of crashing. Without `CLERK_ISSUER`, the API returns **503** with a config message.

### Shared demo login

`GET https://habit.dwdavis187.dev/api/habit-demo` is a Vercel function (`frontend/api/habit-demo.js`). It rate-limits, mints a 60-second Clerk sign-in token for one server-side user id, and 302s to `https://habit.dwdavis187.dev/sign-in?__clerk_ticket=…` with `Cache-Control: no-store`. The Habit SignIn widget consumes that ticket and opens `/dashboard`. Use a signed-out browser; an existing Habit session can skip the ticket.

This is a **shared demo account**. Every visitor sees and can edit the same sample data. Hobby Clerk sessions last **7 days**. The Clerk secret key can mint a token for any user, so it stays server-only on the Habit Vercel project. The mint route ignores any client-supplied user id, applies per-IP and global caps, and expires unused tickets after 60 seconds. Sample rows for the Clerk demo user: `HABIT_DEMO_USER_ID=user_… bundle exec rake demo:seed` (or `demo:reset` to replace only that user’s rows). Seed and reset date those rows for Habit's local today (`HABIT_DEFAULT_TIME_ZONE`, default `America/Los_Angeles`), not UTC and not a fixed calendar date. The mint route cannot reach Postgres. After demo sign-in, the first authenticated Rails request for that Clerk user refreshes today's three todos, three schedule items, note, and priority. Set the same `HABIT_DEMO_USER_ID` on Render. Other users are never rewritten. `user_seed_local_demo` is local seed data, not a Clerk user.

## Reference docs (repo root)

Design and setup notes live as plain markdown at the repository root. Index: [`REFERENCE-DOCS.md`](REFERENCE-DOCS.md).

## Google Calendar sync (sketch)

Design notes and thin Rails stubs for two-way Calendar sync: **Google Clerk signup/sign-in auto-connects** that user’s Calendar (per-user OAuth); **no Connect button** for email users. Push on schedule-item changes, pull every **5 minutes** / watch, Google-wins conflicts: [`google-calendar-sync.md`](google-calendar-sync.md). Not production sync yet — endpoints return 501. Local poll: `cd backend && bundle exec rake google_calendar:poll DRY_RUN=1`.

## Frontend

From WSL, install packages (this avoids Windows filesystem issues with native modules):

```bash
python3 scripts/install_frontend.py
cd frontend
npm run dev
```

The Vite dev server runs at `http://127.0.0.1:5173` and proxies `/api` to Rails on port 3000. Protected routes (`/daily`) redirect to `/sign-in` when signed out.

```bash
npm test
npm run storybook
```

Storybook runs at `http://localhost:6006`.

## Android

The native client lives in `android/`. Copy `android/local.properties.example` to `android/local.properties` and set the Clerk publishable key plus the Rails API base. See [`android/README.md`](android/README.md).

Local Android builds run in WSL with the WSL OpenJDK 17:

```bash
bash scripts/android-wsl.sh
```

From Windows:

```powershell
powershell -File scripts/android-wsl.ps1
```
