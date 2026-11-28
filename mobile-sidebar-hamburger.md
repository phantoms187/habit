# Mobile sidebar hamburger (reference)

Combined from Project store notes for PR #38 (hamburger drawer + reposition).

## Reposition (beside date / under logo)

# PR #38 — hamburger repositioned under logo / beside date

**Commit:** `1bb00aa` on `cursor/mobile-sidebar-hamburger-86f4`  
**PR:** https://github.com/phantoms187/habit/pull/38 (not merged)

## Change
Mobile header grid areas (≥ leading present, ≤900px) updated from:

```
"leading brand action"
"nav nav nav"
```

to:

```
"brand brand action"
"leading nav nav"
```

Hamburger (`MenuButton` via `Header` `leading` slot) now sits on the date row under Habit, next to DayPicker. Open/close/drawer behavior unchanged.

## File
- `frontend/src/components/Header/Header.styles.js`

## Vite
Already serving `http://10.0.0.140:5173/` (`npx vite --host 0.0.0.0 --port 5173`); HMR applied the styles update. No restart needed.

## Local Vite / LAN check

# PR #38 hamburger not visible on Trip-Desk Vite

## Findings

1. **PR #38 state:** open (not merged). Head `cursor/mobile-sidebar-hamburger-86f4` @ `7843250`. Base `cursor/weekly-schedule-page-821f` (#37) @ `81e8823`. Stacked on #37; do not merge until #37 lands.

2. **Before fix — local checkout + Vite:** both on `#37` base `cursor/weekly-schedule-page-821f` @ `81e8823`. Vite was already `npx vite --host 0.0.0.0 --port 5173` from `frontend/` (PID 1248). PR #38 branch was not present locally until fetch.

3. **Hamburger in working tree (before):** absent. `Header.jsx` had no `leading` slot; `SidebarLayout` was persistent desktop sidebar only. Grep found no hamburger/MenuButton.

4. **Breakpoint (on PR #38):** `MOBILE_NAV_MAX = 900px`. `MenuButton` visible by default, `display: none` at `min-width: 901px`. Drawer/backdrop activate at `max-width: 900px`. So hamburger is intentionally hidden on wider viewports — phone/narrow ≤900px required.

## Root cause

Local Vite served the #37 base branch without PR #38 commits. Not a CSS bug on the hamburger branch.

## Fix applied (no merge, no push to main)

- Fetched + checked out `cursor/mobile-sidebar-hamburger-86f4` @ `7843250` (tracks origin).
- Preserved untracked local work: `.vercel/`, `backend/public/*`, `tmp-vite-build/` (left untracked).
- Restarted Vite: `npx vite --host 0.0.0.0 --port 5173` from `frontend/`.

## READY URL

http://10.0.0.140:5173/ — use viewport ≤900px (or phone) to see the hamburger.
