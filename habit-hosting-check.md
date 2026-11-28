# Habit hosting check (Sheila → Trip)

Repos: `c:\Users\dwd18\Documents\Programming Projects\habit`  
Remote: https://github.com/phantoms187/habit (`main` @ `b1a6ecf`)  
Checked: Tuesday, Nov 24, 2026 (America/Los_Angeles)

## Verdict

**Cannot redeploy a hosted habit app to latest `main` — there is no hosting configuration or cloud deployment for this repo under Trip’s control.**

Sheila did **not** change any hosting. Chrome on Trip-Desk was opened to the **local** running app instead (see below).

## What was found

| Item | Result |
|------|--------|
| Deploy configs (Dockerfile, Procfile, `vercel.json`, `fly.toml`, `render.yaml`, `netlify.toml`, `heroku.yml`, etc.) | **None** in the repo |
| `.github/workflows` / Actions | **0** workflows |
| GitHub Pages | **Not enabled** (`has_pages: false`, Pages API 404) |
| GitHub Deployments / Environments | **Empty** (0 deployments, 0 environments) |
| Repo `homepage` | **null** |
| README deploy docs | Local WSL only (`localhost:5173` → API `:3000`) |

### Related but not this app

- [phantoms187/Habit-Rails](https://github.com/phantoms187/Habit-Rails) (2019 Ruby app) lists homepage `https://phantoms187.herokuapp.com` → **HTTP 404** now.
- Heroku CLI on Trip-Desk: **invalid credentials** (login required); cannot list/redeploy apps.
- Vercel / Fly / Railway / Netlify CLIs: **not installed**.

### Local runtime (Trip-Desk)

- `http://127.0.0.1:5173` — **open** (Vite)
- `http://127.0.0.1:3000` — **open** (Rails)
- Storybook `:6006` — closed

## Can the hosted app update to latest main?

**No.** There is no hosted instance of the current React + Rails habit stack to update.

## What’s needed to host under Trip’s account

Pick a platform and wire both services (or a combined deploy):

1. **Backend** — Rails 8 API + PostgreSQL (e.g. Render / Railway / Fly / Heroku), with `HABIT_DATABASE_PASSWORD` (or platform DB URL), `RAILS_MASTER_KEY` / credentials, and migrations on release.
2. **Frontend** — static Vite build on CDN/host (Vercel, Netlify, Cloudflare Pages, or same platform), with production API base URL (or reverse-proxy `/api` to Rails).
3. **CI/CD** — GitHub Actions (or platform auto-deploy) on push to `main`.
4. **DNS / URL** — Trip-owned domain or platform URL set as repo homepage once live.
5. **Secrets & billing** — Trip’s account logged in on the chosen platform (Heroku on this machine currently needs re-auth).

Until that exists, “redeploy to main” is not possible.

## Chrome on Trip-Desk

Opened Google Chrome to **`http://127.0.0.1:5173/`** — the local habit UI already running on Trip-Desk.  
**Not** a cloud hosted URL (none exists for this repo). Old Heroku URL for Habit-Rails returns 404 and was not used as “current hosted habit.”
