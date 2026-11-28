# Habit tracker — PR split proposal

Inspected checkout: `c:\Users\dwd18\Documents\Programming Projects\habit`  
Date: Tuesday, Nov 24, 2026 (America/Los_Angeles)  
Scope: proposal only — no branches, commits, or PRs created.

---

## 1. Branch / worktree / remote

| Item | Value |
|------|--------|
| Current branch | `main` |
| Dirty? | **Yes** — unstaged modifications + untracked files; **nothing staged** |
| Relation to `origin/main` | In sync: **0 ahead / 0 behind** (`ce960e5 Initial commit of Grove, a daily habit tracker.`) |
| Default / tracked remote branch | `origin/main` |
| Remote URL | `https://github.com/phantoms187/grove.git` |

All product work below is **local uncommitted** on `main`. Splitting into PRs will require creating feature branches and committing subsets (not done in this pass).

---

## 2. Changed files (+add / −del)

### Staged

None.

### Unstaged (tracked modifications) — `git diff --numstat`

| +add | −del | File |
|-----:|-----:|------|
| 1 | 1 | `README.md` |
| 16 | 1 | `backend/app/controllers/api/v1/days_controller.rb` |
| 10 | 1 | `backend/app/models/day.rb` |
| 2 | 0 | `backend/config/routes.rb` |
| 14 | 1 | `backend/db/schema.rb` |
| 1 | 1 | `frontend/index.html` |
| 8 | 0 | `frontend/src/api/client.js` |
| 4 | 3 | `frontend/src/components/AppLayout/AppLayout.jsx` |
| 1 | 1 | `frontend/src/components/AppLayout/AppLayout.test.jsx` |
| 1 | 1 | `frontend/src/components/Button/Button.jsx` |
| 31 | 0 | `frontend/src/components/Button/Button.styles.js` |
| 95 | 19 | `frontend/src/components/Dashboard/Dashboard.jsx` |
| 36 | 1 | `frontend/src/components/Dashboard/Dashboard.styles.js` |
| 11 | 16 | `frontend/src/components/DayPicker/DayPicker.jsx` |
| 11 | 2 | `frontend/src/components/DayPicker/DayPicker.styles.js` |
| 5 | 3 | `frontend/src/components/Header/Header.jsx` |
| 1 | 1 | `frontend/src/components/Header/Header.styles.js` |
| 1 | 1 | `frontend/src/components/Header/Header.test.jsx` |
| 2 | 2 | `frontend/src/components/NoteCard/NoteCard.jsx` |
| 43 | 31 | `frontend/src/components/NoteList/NoteList.jsx` |
| 43 | 1 | `frontend/src/components/NoteList/NoteList.styles.js` |
| 13 | 3 | `frontend/src/components/ScheduleItem/ScheduleItem.jsx` |
| 7 | 2 | `frontend/src/components/ScheduleItem/ScheduleItem.styles.js` |
| 1 | 1 | `frontend/src/components/ScheduleItem/ScheduleItem.test.jsx` |
| 172 | 51 | `frontend/src/components/ScheduleList/ScheduleList.jsx` |
| 168 | 3 | `frontend/src/components/ScheduleList/ScheduleList.styles.js` |
| 18 | 6 | `frontend/src/components/ScheduleList/ScheduleList.test.jsx` |
| 2 | 2 | `frontend/src/components/TodoItem/TodoItem.jsx` |
| 15 | 11 | `frontend/src/components/TodoList/TodoList.jsx` |
| 24 | 3 | `frontend/src/components/TodoList/TodoList.styles.js` |
| 1 | 0 | `frontend/src/theme.js` |
| 4 | 0 | `frontend/vite.config.js` |

**Tracked totals:** 32 files, **+762 / −169** (`git diff --stat`).

### Untracked (new) — approximate line counts

| ~lines | Path | Notes |
|-------:|------|--------|
| 18 | `backend/app/controllers/api/v1/focus_items_controller.rb` | new |
| 22 | `backend/app/models/focus_item.rb` | new |
| 11 | `backend/db/migrate/20261125020000_create_focus_items.rb` | new |
| 8 | `backend/db/migrate/20261125030000_add_bounds_to_days.rb` | new |
| 63 | `frontend/src/components/EntryList/EntryList.jsx` | new |
| 39 | `frontend/src/components/EntryList/EntryList.styles.js` | new |
| 1 | `frontend/src/components/TimePicker/index.js` | new |
| 226 | `frontend/src/components/TimePicker/TimePicker.jsx` | new |
| 138 | `frontend/src/components/TimePicker/TimePicker.styles.js` | new |
| 285 | `figma/habit-day-wireframe/code.js` | new |
| 11 | `figma/habit-day-wireframe/manifest.json` | new |
| 43 | `figma/habit-day-wireframe/register.mjs` | new |
| 15 | `scripts/ensure_postgres.py` | new |
| 0 | `notes.txt` | empty local scratch — **do not ship** |

---

## 3. One-line summaries (grouped)

### A. Local / machine tooling
- **`frontend/vite.config.js`** — enable FS polling for Vite file watching (useful on some VMs / network FS).
- **`scripts/ensure_postgres.py`** — start a local Postgres data dir if down (machine-specific paths under `/home/trip`).
- **`notes.txt`** — empty; leave out of git.

### B. Product rename Grove → Habit
- **`README.md`**, **`frontend/index.html`**, **`Header.jsx` (+ tests/styles)** — retitle brand to Habit / “H” mark / new subtitle.

### C. Backend: day wake/bed bounds
- **`db/migrate/..._add_bounds_to_days.rb`** + **`schema.rb` (days columns)** — add `wake_at` / `bed_at` strings with defaults.
- **`Day` model** — validate HH:MM; include bounds in JSON payload (also wires focus associations — see D).
- **`DaysController`** + **`routes` PATCH** — `update` for permitting `wake_at` / `bed_at`.

### D. Backend: focus items (excitement / exercise / priority)
- **`db/migrate/..._create_focus_items.rb`** + **`schema.rb` (focus_items)** — new table keyed to `days`.
- **`FocusItem` model** + **`FocusItemsController`** + **`routes`** — create/destroy API; kinds `excitement` / `exercise` / `priority`.
- **`Day#payload`** — expose `excitements`, `exercises`, `priorities` collections.

### E. Frontend API client
- **`frontend/src/api/client.js`** — `updateDay`, `createFocusItem`, `deleteFocusItem`.

### F. TimePicker + schedule day bounds UX
- **`TimePicker/`** — new clock UI (inline + picker) with `formatClock`.
- **`ScheduleList` (+ styles/tests)** — wake/bed TimePickers, richer add form, clock formatting for items.
- **`ScheduleItem` (+ styles/test)** — small presentation tweaks for the new schedule card.
- **`Dashboard`** — pass wake/bed + `updateDay` into `ScheduleList` (same file also hosts focus UI — see G/H).

### G. Focus EntryLists UX
- **`EntryList/`** — reusable titled list + add/remove for focus kinds.
- **`Dashboard` (+ styles)** — Excitement / Exercise / Priorities slots wired to focus API.
- **`theme.js`** — add `rose` token used by new UI.

### H. Day board layout / chrome polish
- **`AppLayout`**, **`Header`** — optional header `action` slot; Today button moved into header.
- **`DayPicker`** — drop Today control / simplify wrapper styles.
- **`Button` styles** — new variants (e.g. header / compact) supporting chrome above.
- **`TodoList` / `TodoItem` / `NoteList` / `NoteCard` (+ styles)** — list/card UI alignment with the redesigned board.
- **`Dashboard.styles`** — CSS grid slots for excitement, exercise, priorities, schedule, todos, notes.

### I. Design artifact (optional product PR)
- **`figma/habit-day-wireframe/`** — Figma plugin scaffolding the day-view wireframe (not runtime app code).

---

## 4. Proposed pull requests

> Goal: reviewable slices for `phantoms187/grove`. Prefer stacked PRs where frontend depends on API. `Dashboard.jsx` currently mixes focus + wake/bed + layout — call that out in PR descriptions and prefer stacking over one mega-diff.

### PR1 — Local Vite / Postgres helpers
**Title:** Add local Vite polling and Postgres ensure script  
**Overview:** Ships `vite.config.js` watch polling and `scripts/ensure_postgres.py` only. Isolated from product behavior; reviewers can skip if machine-specific. **Exclude** `notes.txt`.

### PR2 — Rename Grove → Habit
**Title:** Rebrand product name from Grove to Habit  
**Overview:** README title, HTML document title, and Header brand mark/copy. Pure naming; no schema or feature risk. Can land in parallel with PR1.

### PR3 — Day wake/bed bounds API
**Title:** Persist wake and bed times on days  
**Overview:** Migration `add_bounds_to_days`, Day validations/payload fields, `PATCH days/:date`, and matching `schema.rb` days columns. Foundation for schedule bounds UI. Keep focus_items out of this PR if splitting backend (update `Day` carefully so focus associations land in PR4).

### PR4 — Focus items API
**Title:** Add focus items API (excitement, exercise, priority)  
**Overview:** `focus_items` migration/model/controller/routes and Day payload collections. Stacks on PR3 so `schema.rb` and `Day` evolve once per land. No frontend required to merge if API is tested independently.

### PR5 — TimePicker and schedule wake/bed UI
**Title:** Add TimePicker and editable wake/bed on the schedule  
**Overview:** New `TimePicker` component; ScheduleList/Item updates; client `updateDay`; Dashboard wiring for wake/bed. Depends on PR3. Can temporarily leave focus slots out of Dashboard if stacking before PR6.

### PR6 — Focus EntryLists on the day board
**Title:** Add excitement, exercise, and priority entry lists  
**Overview:** New `EntryList`, client focus helpers, Dashboard slots + styles, `theme.rose`. Depends on PR4 (and typically lands after PR5 so Dashboard only rebases once).

### PR7 — Header Today action and list chrome polish
**Title:** Move Today into header and polish day-board lists  
**Overview:** AppLayout/Header action slot, DayPicker simplification, Button variants, Todo/Note list visual updates, remaining Dashboard grid polish. Natural follow-on to PR5–PR6 chrome; can fold into PR6 if Dave wants fewer PRs.

### PR8 (optional) — Figma day wireframe plugin
**Title:** Add Figma habit day-view wireframe plugin  
**Overview:** `figma/habit-day-wireframe/*` only. Independent of Rails/React runtime; ship separately or keep local if the repo should stay app-only.

### Leaner alternative (3–4 PRs)
If Dave prefers fewer reviews:
1. **Tooling + rename** (PR1∪PR2)  
2. **Backend day bounds + focus items** (PR3∪PR4)  
3. **Frontend day-view redesign** (PR5∪PR6∪PR7 — TimePicker, EntryLists, layout)  
4. **Optional Figma** (PR8)

---

## 5. Dependencies / landing order

```text
PR1 (tooling) ──────────────────────────────┐
PR2 (rename)  ──────────────────────────────┤ (independent; either order / parallel)
                                            ▼
PR3 (wake/bed API) ──► PR4 (focus API) ──► PR5 (TimePicker + wake/bed UI)
                                              │
                                              └──► PR6 (EntryLists / focus UI) ──► PR7 (header/list polish)

PR8 (Figma) — anytime; no code dependency
```

**Hard dependencies**
- PR5 needs PR3 (`updateDay` / wake_at / bed_at).
- PR6 needs PR4 (focus_items endpoints + day payload keys).
- PR7 soft-depends on PR5–PR6 (touches shared layout/Dashboard/Button).

**Coupling note:** `backend/db/schema.rb` and `frontend/src/components/Dashboard/Dashboard.jsx` span multiple proposed PRs — when splitting commits, regenerate or hand-edit `schema.rb` per migration land, and stage Dashboard edits in PR order (wake/bed first, then focus slots, then chrome).

**Do not include:** empty `notes.txt`. Review `scripts/ensure_postgres.py` paths (`/home/trip/...`) before merging — may be environment-specific.

---

## Inspection commands used

- `git branch --show-current` / `git status -sb` / `git remote -v`
- `git rev-list --left-right --count origin/main...HEAD`
- `git diff --numstat` / `git diff --stat` / `git diff --cached --numstat` (empty)
- Line counts on untracked files via PowerShell `Measure-Object -Line`
