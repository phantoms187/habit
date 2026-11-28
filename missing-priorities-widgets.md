# Missing priorities / exercise widgets (Sheila → Trip)

Checked: Tuesday, Nov 24, 2026 (America/Los_Angeles)  
Repo worktree: `c:\Users\dwd18\Documents\Programming Projects\habit`  
No deletes/reverts.

## Short answer

The priorities / exercise / excitement widgets **are on `main` and committed**. Trip’s `:5173` UI is missing them because **Vite is still serving a stale pre-merge `Dashboard.jsx`**, not because the code was never landed or is uncommitted. API data for **2026-11-25** includes those focus items; the stale frontend never mounts `EntryList`, so the data never appears.

## Where the widget code is

| Piece | Location | Status |
|-------|----------|--------|
| Shared list UI | `frontend/src/components/EntryList/EntryList.jsx` (+ `.styles.js`) | On disk; on `origin/main` |
| Wired as **Priorities** / **Exercise** / excitement | `frontend/src/components/Dashboard/Dashboard.jsx` | Imports `EntryList`; slots `PrioritiesSlot`, `ExerciseSlot`, `ExcitementSlot` |
| Grid slots | `frontend/src/components/Dashboard/Dashboard.styles.js` | `PrioritiesSlot`, `ExerciseSlot`, … |
| API client | `frontend/src/api/client.js` | `createFocusItem` / `deleteFocusItem` |
| Backend data | `focus_items` + `Day#payload` → `priorities` / `exercises` / `excitements` | Live on `:3000` |

### Commit / PR

- Introduced in commit **`093719f`** — *Add excitement, exercise, and priority entry lists*
- That was **proposal PR6 / GitHub [#7](https://github.com/phantoms187/habit/pull/7)** in the eight-PR stack (also touched later by `#9` polish commit `635a232` on Dashboard)
- Ancestor of **`origin/main`** (`b1a6ecf`); **not** sitting only on a feature branch
- Worktree: **`main`**, clean (`## main...origin/main`), nothing uncommitted for these files

## Data exists (API)

`GET http://127.0.0.1:3000/api/v1/days/2026-11-25` includes:

- `excitements`: e.g. “Morning Light!”
- `exercises`: “Climb”, “Skate”
- `priorities`: “Mia and Donny!”

So the backend and DB are fine for today (2026-11-25).

## What `:5173` is actually serving

Vite process (WSL):

```text
node .../habit/frontend/node_modules/.bin/vite --host 127.0.0.1 --port 5173
started ~ Tue Nov 24 15:22:54 2026
```

Disk `Dashboard.jsx` mtime: **21:58** (after that start — post-merge pull).

| Probe | Result |
|-------|--------|
| Disk Dashboard | Has `EntryList`, priorities/exercise slots |
| `GET :5173/.../Dashboard.jsx` (transform) | **Old module** — only `TodoList` / `ScheduleList` / `NoteList` style board; **no** `EntryList` |
| `GET :5173/.../Header.jsx` | Still **`title = "Grove"`** (disk is `"Habit"`) |
| `GET :5173/.../EntryList/EntryList.jsx` | HTTP **200** (file readable) but **nothing imports it** in the stale Dashboard graph |

Root: **same repo path**, but **stale Vite transform cache / failed HMR** across the Windows→WSL mount after `git pull` of the eight PRs. New files can be fetched; already-open modules like `Dashboard.jsx` / `Header.jsx` were not invalidated.

## What likely happened

1. Eight PRs merged; widgets landed on `main` via `#7` (`093719f`).
2. Trip (or an earlier session) left Vite running from **15:22**, before/during the merge wave.
3. Worktree updated on disk (~21:58); polling/HMR did not refresh the in-memory Dashboard/Header modules.
4. Chrome at `:5173` still runs the **old Grove 3-card UI**, which never reads `day.priorities` / `day.exercises`, so focus data from the API is invisible even though it exists.

## Fix (for Trip / a later task — not done here)

Restart the Vite dev server (and hard-refresh Chrome) from  
`.../habit/frontend` so it reloads `Dashboard.jsx` with `EntryList`. No code revert needed for this specific “missing widgets” symptom.
