# Habit — current project context

Baseline: main at [fe86615](https://github.com/phantoms187/habit/commit/fe866154412407a74f77fa0eb2b8182f42ec7954), merged PRs #132 and #133 on December 28, 2026 (Pacific time). This is a repository-derived snapshot, not Cursor's private chat history or local working tree. Refresh against current main and active PRs before relying on it. Android mobile/phone parity work is in progress on a task branch; treat current `android/` source as authoritative for native behavior.

## Product and architecture

Habit is a daily habit tracker/planner with dashboard and schedule views, an earthy dark forest green palette and an Android client optimized for the BOOX Note Air 6 C color e-paper tablet. Web and Android use the same Rails API and per-user Postgres data.

| Area | Current implementation |
| --- | --- |
| Web | `frontend/`: React 18, Vite 4.5, React Router 6, styled-components 5, Clerk React 6, Jest 29 + Testing Library, Storybook 7.6. JavaScript/JSX. Node >=20.9 per package.json; use the committed npm lockfile and npm commands. |
| API | `backend/`: Rails 8.1, PostgreSQL, Puma, rack-cors, JWT validation with Clerk JWKS/RS256. |
| Native | `android/`: native Kotlin (not a webview), Gradle 9.5.1, SDK 36/min 24, JVM target 17, high-contrast e-paper UI. Android Studio JBR 25 or WSL OpenJDK 17. |
| Hosting | Vercel SPA at https://habit.dwdavis187.dev; Rails API at https://habit-00to.onrender.com/api/v1; Render PostgreSQL. `render.yaml` describes a free web/database blueprint, boot-time migrations and optional paid five-minute cron. `frontend/vercel.json` has a daily cron forwarder. Actual remote service settings are not verified. |
| Auth | Clerk sign-in/sign-up, protected dashboard and schedule routes, Clerk Bearer session token to API, server-side per-user isolation. Google-associated users may separately authorize Google Calendar through Habit OAuth; email-only accounts never receive that prompt. Shared demo login is `GET /api/habit-demo` on the Habit Vercel project (`frontend/api/habit-demo.js`): rate-limited mint of a 60s Clerk sign-in token for `HABIT_DEMO_USER_ID`, then 302 to `/sign-in?__clerk_ticket=…`. Sample rows: `rake demo:seed` / `demo:reset` for Habit local today. Mint cannot reach Postgres; Rails refreshes that demo user's today on the first authenticated API request when Render has `HABIT_DEMO_USER_ID`. |

## Where to read and change code

- `frontend/src/App.jsx`: landing, sign-in/up, protected `/dashboard/:view`, `/schedule/:view`, and `/journal/:view`; daily/weekly/monthly aliases redirect to their corresponding views. `AuthTokenBridge`, `GoogleCalendarImportPrompt`, `DashboardPage`, `SchedulePage`, `JournalPage`.
- Frontend components have their own folder, associated styled-components file, Jest test and Storybook story per README convention. Preserve the established responsive and category-color design.
- `frontend/src/components/EventTimeFields/`: shared start time, end time and optional duration fields for web event forms. A duration disables the end field and computes `ends_at`; the API still stores only `starts_at` and `ends_at`.
- Daily schedule layout above 900px gives the schedule two thirds of the width and reusable events one third. Event cards keep time and category beside the title on the left and actions on the right; weekly cards put actions in the top right quarter. `Header` shows the period year above the date above 900px and beside the logo on smaller screens, except on the weekly schedule and journal. Android mirrors the phone/mobile schedule: stacked reusable events, duration on event forms, inline time and category, weekly/monthly today border, click-to-daily, and days-until counts from the selected day.
- `backend/config/routes.rb`: API under `/api/v1`; `GET days/:date`; create/update/delete todos, schedule items and notes; create/delete focus items; CRUD recordings (including an audio endpoint), reusable events, days-until entries, dogs and times-this-month entries; journal entries at `GET journal_entries?start=&end=`, `POST journal_entries` and `PATCH journal_entries/:id` (several entries per user per day); weekly journal notes at `index`/`create`/`destroy` on `journal_notes` and monthly journal notes on `journal_month_notes`. Health: `/up`.
- `backend/db/schema.rb`: Rails migration version 2026_12_29_070000. Users are keyed by unique Clerk user ID; days have unique user/date; todos, notes, focus items and schedule items belong to days; recordings, reusable events, dogs, days-until, monthly counters, and journal entries belong to users. Journal entries store a `title` and `body` per user and date. `journal_notes` store weekly journal notes per user and `week_start`, apart from schedule `notes`, and `journal_month_notes` store monthly journal notes per user and `month_start`. Calendar connections are unique per user; schedule items carry category/color and Google event metadata. `schedule_items.daily_task` (default false) marks a daily task: it appears only on the daily schedule, and the web and Android weekly/monthly views filter it out. The API still returns every schedule item for a day. `reusable_events` stores per-user event templates (title, category, color, daily_task defaulting to true); the web and Android daily views copy one into a schedule item at a chosen time. Never edit schema directly; use migrations.
- `backend/app/controllers/api/v1/google_calendar_controller.rb`, `backend/app/services/google_calendar/`, and calendar jobs: import prompt, callback, status, sync, cron pull, event mapping/push/pull.
- `android/README.md`: native build and local configuration, device-specific constraints.
- `REFERENCE-DOCS.md` indexes historical design/hosting/setup notes; those are snapshots, not authoritative live specs. `BACKLOG.md` is the existing feature backlog.

## Existing progress and latest development

The web weekly dashboard (`/dashboard/weekly`, `frontend/src/components/WeeklyBoard/`) opens with a review of last week: "Big wins" and "How I'll improve" entry lists, followed by a planning section with Personal, Work, Family and Dogs entry lists (`frontend/src/components/WeekPlanColumns/`). Planning entries use the `plan_*` kinds. Entries belong to the user's `weeks` row for the displayed Sunday-start week and are stored in `week_review_items`. API: `GET weeks/:week_start`, `POST week_review_items`, `DELETE week_review_items/:id`. Android does not show this review yet.

Recent merged work (not a claim that every feature has been production-tested):
- [#116](https://github.com/phantoms187/habit/pull/116): compact edge-to-edge monthly calendar for viewports <=900px; preserves full month grid on larger screens; reuses shared mobile viewport hook.
- [#115](https://github.com/phantoms187/habit/pull/115): responsive day-card activity format. Desktop retains time/category/action controls; mobile displays title and color with expand-to-details, while create form retains time/category.
- [#114](https://github.com/phantoms187/habit/pull/114): overnight Google Calendar events retain actual start/end clock values on the start day and display next-day ranges. Do not restore the superseded 23:59 clamp.
- [#113](https://github.com/phantoms187/habit/pull/113): day-card activity detail and all-day UI. Rails `ScheduleItem` treats blank start/end as all-day sentinel 00:01–23:58, validates HH:MM, allows overnight end clocks.
- Earlier repository work includes daily/weekly/monthly dashboard and schedule, categories and colors, recordings, countdown and monthly counters, dogs, Google Calendar integration, and native Android screens. Review source before assuming parity across platforms.

At this baseline GitHub reported CI success and Vercel success; open PR and issue searches returned none before the context PR. Tests were not independently executed here.

## Google Calendar: current versus historical design

The root README still calls the integration a sketch, but current Rails code implements OAuth, first-time import decision, status, sync, initial pull after callback, push service and scheduled pulls. Don't assume all endpoints are stubs.
- Google Clerk identity stays separate from Habit Calendar OAuth. Google-associated accounts receive a one-time import/sync decision; no generic Connect button for email-only users.
- Pull enumerates calendars, paginates events, stores per-calendar sync tokens as JSON, does full backfill for stale/legacy tokens, handles expired tokens, maps event/category colors; Google wins on pull. Push service targets the connection's configured calendar and suppresses echo writes.
- Daily tasks (`schedule_items.daily_task`) are excluded from the create/update push to Google Calendar. Habit has no event recurrence; each schedule item maps to one Google event. A Google event linked before an item became a daily task stays linked, and deleting that item in Habit still deletes it. Clearing `daily_task` resumes the push.
- `DELETE google_calendar/connection` and `POST google_calendar/notifications` are still explicitly not implemented. `BACKLOG.md` lists webhook-driven push notifications as an alternative to polling. Host cron configuration does not prove background polling is operational.
- Each create/update push sends one Google request and stores the returned event id. Pushes for the same schedule item are serialized with a Postgres advisory lock, and an already linked item is patched instead of inserted again. A cancelled Google event does not remove an item that is linked to a different event id.
- Potential follow-up to investigate (not a confirmed bug): multi-calendar imports versus push service's configured-calendar target; token storage/encryption and scoped event identity should be reviewed before broadening sync. Validate with isolated test data, not production calendars.

## Local development and validation

Follow root README and Android README. Usual WSL setup:

```bash
# backend (start local PostgreSQL first)
cd backend
bundle install
bundle exec rails db:prepare
bundle exec rails server -b 0.0.0.0 -p 3000
# backend tests
bundle exec rails test
```

```bash
# from repo root; WSL helper installs frontend deps
python3 scripts/install_frontend.py
cd frontend
npm run dev
npm test -- --runInBand
npm run build
npm run storybook
```

Vite runs on port 5173, Rails 3000, Storybook 6006. Android builds: from root `bash scripts/android-wsl.sh` or Windows `powershell -File scripts/android-wsl.ps1`; see platform README for key/API config. Check the active branch's scripts and CI workflow before running commands. Use example env files; configure real secrets only in local ignored files or host secret stores, never in Git or shared assistant notes.

## Concurrent work and handoff

Use [AGENTS.md](AGENTS.md) for shared working rules. Keep `BACKLOG.md` for actual prioritized backlog, `REFERENCE-DOCS.md` for archived design notes and this file for concise verified current state. Each assistant should update relevant context after significant merged changes, and include branch/commit, tests, outstanding work and next step in its PR or handoff. No automatic Cursor-chat synchronization is configured.
