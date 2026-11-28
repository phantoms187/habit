# Habit UI regression investigation (Sheila → Trip)

Compared `ce960e5` (pre-PR Grove baseline) → `origin/main` (`b1a6ecf`, post eight PRs). **No reverts.**

Evidence:
- Git diffs on frontend components/styles
- Live check: WSL Vite at `:5173` vs on-disk `main`
- Screenshot: `media/habit-main-ui-fresh.png` (what Chrome actually rendered from `:5173`)

## Executive finding

Two separate problems:

1. **Code on `main` really does change the day board a lot** (denser grid, custom TimePicker, EntryLists, bare `+`/`×` glyphs, Notes/Schedule rewrite). Several of those changes are likely what Trip means by “worse.”
2. **Trip-Desk’s running Vite is still serving the pre-PR Grove UI**, even though the Windows/WSL disk files are already Habit/`main`. Live transform of `Header.jsx` still has `title = "Grove"` while disk has `"Habit"`. So a hard refresh of the current tab can show the *old* app, not the merged work.

---

## A. Live preview mismatch (environment)

| Check | Result |
|-------|--------|
| Disk `Header.jsx` | `title = "Habit"`, mark `H`, action slot |
| Vite `GET /src/components/Header/Header.jsx` | still `title = "Grove"`, mark `G` |
| Disk `Dashboard.jsx` | EntryList + focus slots + updateDay |
| Vite Dashboard module | old 3-card Todo/Schedule/Notes only |
| Screenshot `:5173` | Grove header, native `type="time"`, “Add block”, Today beside date |

**Likely cause:** Vite started under WSL against `/mnt/c/...` before/during the merge; Windows FS events + polling did not invalidate transforms. `vite.config.js` now has `watch.usePolling`, but the long-lived process may predate that or still be stuck.

**What Trip needs to see true `main` UI:** restart Vite (and ideally Rails) from the current `habit/frontend` tree, then hard-refresh Chrome. Sheila did not restart servers in this pass (investigation only).

---

## B. Real regressions in `main` code (vs `ce960e5`)

### 1. Day board layout overcrowding — high impact

**Files:** `frontend/src/components/Dashboard/Dashboard.jsx`, `Dashboard.styles.js`

**Before:** simple 3-column board — Todo | Schedule | Notes (`repeat(3, minmax(0, 1fr))`).

**After:** 4-column CSS grid with six cards:

- Excitement + Exercise (row 1)
- Priorities (cols 1–3) + Schedule spanning `grid-row: 2 / 4` (cols 3–5)
- Todos under Priorities
- Notes full width at bottom

**Why it looks worse:** first viewport is busier; Notes are pushed down; Priorities and Tasks compete (similar “list of things to do”); Schedule column is tall/narrow beside stacked left cards. Introduced mainly by PR #7 / #9 layout polish + EntryLists.

### 2. Schedule UX rewrite + dead `ScheduleItem` — high impact

**Files:** `ScheduleList/ScheduleList.jsx`, `ScheduleList.styles.js`; orphaned `ScheduleItem/*`

**Before:** clear list of `ScheduleItem` rows + native `type="time"` inputs + “Add block”.

**After:** custom timeline (wake/bed markers), click-to-open popover entries, custom `TimePicker`, heavier add form (title row + two TimePickers + description textarea).

**Likely cause:** PR #3 TimePicker/wake-bed UI replaced the simpler schedule card wholesale. `ScheduleItem` is still in the tree (and still has `×` remove styling) but **is no longer imported by `ScheduleList`** — polish landed on a component the live schedule no longer uses.

### 3. Event description is broken (UI lies) — high impact / behavior

**Files:** `ScheduleList.jsx` (sends `description`); backend `schedule_items_controller.rb` permits only `:title, :starts_at, :ends_at`; `ScheduleItem` model/payload/schema have **no** `description`.

**Symptom:** user can fill “Event description”; create still succeeds for title/times; popover always shows **“No description yet.”**

**Likely cause:** frontend shipped description UI without a matching migration/API field (PR #3).

### 4. Bare bark `+` / `×` glyphs replace clear actions — medium/high visual

**Files:** `Button/Button.styles.js` (`icon` / `remove` → 1×1rem, transparent, no hover contrast); consumers in `TodoList.jsx`, `TodoItem.jsx`, `EntryList.jsx`, `NoteCard.jsx`, `ScheduleList.jsx`.

**Before:** Todo delete was labeled ghost “Remove”; add was primary “Add”.

**After:** tiny bark glyphs, hard to see/hit, no color change on hover (`color: bark` stays bark).

**Likely cause:** intentional glyph pass folded into PR #3/#6/#9; reads as unfinished vs previous pill CTAs.

### 5. Todo / EntryList add affordance weakened — medium

**Files:** `TodoList.jsx`, `EntryList.jsx`, `TodoList.styles.js`, `EntryList.styles.js`

Labeled primary **Add** → bare `+` icon beside input. Same pattern on three new EntryList cards. Less scannable than pre-PR forms.

### 6. DayPicker chrome thinned — medium

**Files:** `DayPicker.jsx`, `DayPicker.styles.js`; `Header.jsx` / `AppLayout.jsx`

**Before:** Previous / date / Next plus prominent **Today** in the date row (`Wrapper` + flex controls).

**After:** Today moved to header as `variant="header"`; DayPicker only Prev/Next in a 3-column grid. Date chrome feels emptier; Today is farther from the date label (PR #9).

### 7. Notes card layout shift — medium

**Files:** `NoteList.jsx`, `NoteList.styles.js`

**Before:** single-column Card (`title`/`subtitle` props) with stack + form.

**After:** two-column `Layout` (intro rail + content), title composed manually from `Card.styles`. On wide screens Notes can look sparse/misaligned vs the old solid card stack (PR #9 polish).

### 8. Odd wake/bed defaults visible in UI — low/medium

**Files:** migration `20261125020000_add_bounds_to_days.rb`, `Day` defaults, `Dashboard.jsx` fallbacks `"07:11"` / `"00:11"`.

Shows on every day as inline wake/bed TimePickers. Looks accidental vs clean hours (PR #5/#3).

### 9. Invalid HTML around wake/bed controls — low (layout/a11y risk)

**File:** `ScheduleList.styles.js` — `Marker = styled.p` wrapping interactive `TimePicker` (inputs/buttons). Interactive content inside `<p>` is invalid and can confuse layout/accessibility.

### 10. Three new EntryLists + Tasks = conceptual clutter — product/visual

**Files:** `EntryList/*`, `Dashboard.jsx`

Excitement / Exercise / Priorities are new (PR #6) and sit above Tasks. Priorities vs Tasks especially overlap mentally; board feels heavier even when empty.

### 11. Custom TimePicker complexity vs native time — mixed

**Files:** `TimePicker/TimePicker.jsx`, `TimePicker.styles.js`

Replaces browser time inputs with draft parsing (`formatTypedTime` / `parseTime`), inline wake/bed, and dropdown columns. More moving parts; empty draft / invalid parse snaps back; denser than native `--:--` fields. Power/flexibility tradeoff that can feel fussier (PR #3).

---

## C. What does *not* look like a CSS “break”

- Theme tokens (`theme.js` rose add) are additive.
- Header sage subtitle color change is minor.
- Rebrand Grove→Habit itself is intentional (PR #2), not a regression — though live Vite still showing Grove is a **serve** bug, not a git bug.

---

## D. Mapping to PRs

| Area | Main PRs | Primary files |
|------|----------|---------------|
| Layout denser | #7, #9 | `Dashboard.jsx`, `Dashboard.styles.js` |
| TimePicker / schedule rewrite | #3 | `TimePicker/*`, `ScheduleList.*` |
| Description dead | #3 (+ missing backend) | `ScheduleList.jsx` vs `schedule_items_controller.rb` |
| Glyph +/× | #3, #6, #9 | `Button.styles.js`, list item components |
| EntryLists | #6 | `EntryList/*`, Dashboard slots |
| Today → header / DayPicker | #9 | `Header.jsx`, `DayPicker.*`, `AppLayout.jsx` |
| Notes two-column | #9 | `NoteList.*` |
| Wake/bed defaults | #5 | migration + Day + Dashboard fallbacks |

---

## E. Suggested fix order (for a later task — not done here)

1. Restart Vite on Trip-Desk so preview matches `main`.
2. Either wire `description` end-to-end or remove description UI/popover.
3. Soften board density (fewer simultaneous cards / simpler grid closer to 3-up).
4. Restore clearer Add/Remove affordances (or larger hit targets than 1rem glyphs).
5. Revisit Schedule: keep TimePicker/wake-bed but consider bringing back `ScheduleItem`-style rows for readability.
6. Change wake/bed defaults away from `:11`.

## Media

- `C:\Users\dwd18\AppData\Local\Cursor\AgentStores\cursor_agent_stores\bc-42c705b1-f0f4-4c3b-931e-37b35d4ec64f\files\media\habit-main-ui.png`
- `...\media\habit-main-ui-fresh.png` — current `:5173` capture (stale Grove UI)
