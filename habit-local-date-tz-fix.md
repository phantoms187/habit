# Habit “next day” vs Pacific local date

**When:** 2026-11-27 ~5:10 PM America/Los_Angeles  
**PR:** https://github.com/phantoms187/habit/pull/32 (branch `cursor/local-date-tz-821f`)

## Bug

Dashboard “today” used:

```js
new Date().toISOString().slice(0, 10)
```

`toISOString()` is always **UTC**. After ~4:00 PM PST / ~5:00 PM PDT, UTC calendar date is already the **next** day, so Habit showed tomorrow for Pacific users.

DayPicker prev/next had the same trap: shift in local time, then `toISOString().slice(0, 10)`.

## Fix

| File | Behavior |
| --- | --- |
| `frontend/src/utils/localDate.js` | `localIsoDate` / `shiftLocalIsoDate` / `parseLocalIsoDate` / `formatLocalIsoDate` using **browser local** `getFullYear` / `getMonth` / `getDate` (and local midnight for shifts) |
| `Dashboard.jsx` | `today = localIsoDate()` for init + “Today” button |
| `DayPicker.jsx` | prev/next + label via local helpers |
| `utils/localDate.test.js` | late local evening ≠ UTC slice; shift across month boundary |

API still keys days by `YYYY-MM-DD` strings; only how “current” / adjacent dates are chosen changes. Streak/day payloads unchanged.

## Verify

- Unit tests: `localDate` + `DayPicker` pass.
- Manual: in America/Los_Angeles evening, header date / Today should match the wall clock date, not UTC.
