# Habit landing page (HTA-55)

- Branch: `cursor/habit-landing-daily-0250`
- PR: https://github.com/phantoms187/habit/pull/24
- Soft F5 on Habit Chrome tab (`http://127.0.0.1:5173/`) after ship

## Routing

| Path | Screen |
|------|--------|
| `/` | Landing — “Welcome to Habit”, view dropdown default **daily** |
| `/daily` | Existing Dashboard (unchanged) |
| other | Redirect to `/` |

## Files

- `frontend/src/App.jsx` — BrowserRouter routes
- `frontend/src/components/Landing/*` — landing UI + test
- `frontend/package.json` / lock — `react-router-dom`
