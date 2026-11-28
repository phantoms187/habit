# READY — PR #37 DayAgenda ≡ ScheduleList style match

**Status:** READY (do not merge)  
**PR:** https://github.com/phantoms187/habit/pull/37  
**Branch:** `cursor/weekly-schedule-page-821f` @ `81e8823`  
**Scope ignored:** mobile-nav

## Findings

| Before | After |
| --- | --- |
| DayAgenda used note-card chrome (`article`, cream surface, `h3` ~1.05rem) | DayAgenda uses shared ScheduleList entry surface + chrome |
| Category was solid fill only | Category gradient fill + outline `CategoryTag` (same as daily) |
| Distinct typography from daily | Same 13px / 700, title above time, MiniActions remove |
| Stack had no Timeline opacity | Stack `opacity: 0.69` matches ScheduleList `Timeline` |

**Shared surface:** `scheduleEntrySurfaceCss` extracted from day-grid `Entry`; flow layout uses new `ScheduleEntryCard` (relative, full width). Day-grid `Entry` keeps absolute geometry and imports the same CSS.

**Not shared (intentional):** DayAgenda has delete only (no edit pencil / event form). Compact mode N/A in stacked week cards.

**Tests:** DayAgenda + WeeklySchedulePage Jest PASS. Pre-existing ScheduleList.test failures on this branch (category tag / hour labels / duplicate Add Event) are unchanged by this commit — verified via stash baseline.

## Files touched (this commit)

- `frontend/src/components/ScheduleList/ScheduleList.styles.js` — `scheduleEntrySurfaceCss`, `ScheduleEntryCard`, `Entry` refactor
- `frontend/src/components/DayAgenda/DayAgendaEntry.jsx` — ScheduleList chrome reuse
- `frontend/src/components/DayAgenda/DayAgenda.styles.js` — Stack opacity; drop note-card styles
- `frontend/src/components/DayAgenda/DayAgenda.test.jsx` — asserts title / time / category tag / remove / description popover
