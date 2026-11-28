# Monthly schedule calendar grid

## READY

- **PR:** https://github.com/phantoms187/habit/pull/40
- **Branch:** `cursor/monthly-schedule-grid-95ac` (not merged)
- **Route:** `/monthly-schedule` (auth-gated like other schedule pages)

## Created / changed

| Area | Path |
|---|---|
| Page | `frontend/src/components/MonthlySchedulePage/` |
| Month nav | `frontend/src/components/MonthPicker/` |
| Month utils | `frontend/src/utils/localDate.js` |
| Route | `frontend/src/App.jsx` → `/monthly-schedule` |
| Sidebar | `frontend/src/components/SidebarLayout/SidebarLayout.jsx` — nest `schedule` under monthly |

## Behavior

- Sun–Sat **calendar grid** of day cells for the current month (padding cells for adjacent months, muted, no entries).
- Header `MonthPicker` + Today → current month start.
- In-cell entries use `DayAgendaEntry` (ScheduleList entry surface); delete refreshes the month.
- Loads in-month days via existing `fetchDay` (parallel).
