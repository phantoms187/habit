# Habit reference docs (repo root)

Plain markdown design / setup / UI notes lived in Project store `docs/`, `internal/`, PR #41 `docs/design/`, and `notes/`. They are copied or moved here so Trip can open them from the Git repo root without digging through app trees.

**Do not treat these as live product docs that must stay in sync with every PR** — they are reference snapshots. Prefer updating the matching root file when a design note changes.

## Inventory → root path

| Topic | Found in | New root file |
| --- | --- | --- |
| Google Calendar two-way sync sketch (Google sign-in auto-connect; no Connect button) | PR #41 | [`google-calendar-sync.md`](google-calendar-sync.md) *(moved)* |
| Google OAuth manual setup (Cloud + refresh token + env names; auto-connect) | PR #41 | [`GOOGLE-OAUTH-SETUP.md`](GOOGLE-OAUTH-SETUP.md) |
| Google Calendar env placement (local vs Render vs Vercel; refresh token ≠ env) | PR #41 | [`GCAL-ENV-PLACEMENT.md`](GCAL-ENV-PLACEMENT.md) |
| Dave / Trip Calendar checklist (manual Cloud, env, Clerk, local user) | PR #41 | [`GOOGLE-CALENDAR-DAVE-CHECKLIST.md`](GOOGLE-CALENDAR-DAVE-CHECKLIST.md) |
| Schedule category chip styling | `notes/category-button-styling.md` (PR #12) | [`schedule-category-button-styling.md`](schedule-category-button-styling.md) *(moved)* |
| Clerk Hobby setup | Project `docs/habit-clerk-setup.md` | [`habit-clerk-setup.md`](habit-clerk-setup.md) |
| Free-tier auth options | Project `docs/habit-auth-options.md` | [`habit-auth-options.md`](habit-auth-options.md) |
| PR split proposal | Project `docs/habit-pr-split-proposal.md` | [`habit-pr-split-proposal.md`](habit-pr-split-proposal.md) |
| Publish path proposal | Project `docs/habit-publish-path-proposal.md` | [`habit-publish-path-proposal.md`](habit-publish-path-proposal.md) |
| Render deploy form | Project `docs/habit-render-deploy-form.md` | [`habit-render-deploy-form.md`](habit-render-deploy-form.md) |
| Vercel setup / deploy | Project `docs/habit-vercel-setup-deploy-report.md` | [`habit-vercel-setup-deploy-report.md`](habit-vercel-setup-deploy-report.md) |
| UI regression report | Project `docs/` + `internal/` | [`habit-ui-regression-report.md`](habit-ui-regression-report.md) |
| Hosting check | Project `internal/habit-hosting-check.md` | [`habit-hosting-check.md`](habit-hosting-check.md) |
| Landing page | Project `internal/` (PR #24) | [`habit-landing-page.md`](habit-landing-page.md) |
| Clickable Habit logo | Project `internal/` | [`clickable-habit-logo.md`](clickable-habit-logo.md) |
| Monthly schedule grid | Project `internal/` (PR #40) | [`monthly-schedule-grid.md`](monthly-schedule-grid.md) |
| Mobile hamburger drawer | Project `internal/` PR #38 notes | [`mobile-sidebar-hamburger.md`](mobile-sidebar-hamburger.md) |
| DayAgenda ↔ ScheduleList style | Project `internal/` (PR #37) | [`dayagenda-schedulelist-style-match.md`](dayagenda-schedulelist-style-match.md) |
| Local calendar date / TZ | Project `internal/` (PR #32 area) | [`habit-local-date-tz-fix.md`](habit-local-date-tz-fix.md) |
| Missing priorities widgets | Project `internal/` | [`missing-priorities-widgets.md`](missing-priorities-widgets.md) |
| Category darker fill | Project `internal/` | [`schedule-category-darker-fill.md`](schedule-category-darker-fill.md) |
| Category polish deploy | Project `internal/` | [`schedule-category-polish.md`](schedule-category-polish.md) |

Also still in-repo (not design notes): root [`README.md`](README.md), [`backend/README.md`](backend/README.md).

## Related PR themes (no separate design file found in git history)

Git history only had markdown under `README.md`, `backend/README.md`, `notes/category-button-styling.md`, and (on this branch) the Google Calendar design doc. Schedule pages (`/schedule`, `/weekly`, `/monthly`, hamburger, Clerk wiring) were documented mainly in Project store notes and PR titles/bodies — those store notes are what landed in the root files above.
