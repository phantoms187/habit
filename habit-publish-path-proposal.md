# Habit publish path proposal (Sheila → Trip)

**Scope:** Investigate past hosting; propose the simplest path to a public web URL under Trip’s account.  
**Constraint:** Do **not** publish or change hosting.  
**Checked:** Tuesday, Nov 24, 2026 (America/Los_Angeles)  
**Repos:** `phantoms187/habit` (current) · related: `phantoms187/Habit-Rails` (2019)

Related earlier note: `internal/habit-hosting-check.md` (no live host for current stack).

---

## Verdict

There is **no live cloud host** for the current React + Rails + Postgres habit app. The only historical deploy is the **2019 Habit-Rails** Heroku app (`https://phantoms187.herokuapp.com`), which now returns **HTTP 404**.

**Simplest publish path under Trip’s account:** one **Render** project with **managed Postgres + one Web Service** that serves both the Vite SPA and the Rails API on a single URL (e.g. `https://habit-xxxx.onrender.com`). That matches today’s frontend (`API_BASE = "/api/v1"` via same-origin proxy in dev) with the least moving parts.

Nothing below has been created or deployed.

---

## What was searched

| Source | Finding |
| --- | --- |
| `phantoms187/habit` remotes | Only `origin` → `https://github.com/phantoms187/habit.git` |
| Repo homepage / Pages / Actions / Deployments / Environments | `homepage: null`, `has_pages: false`, **0** workflows, **0** deployments, **0** environments |
| Deploy configs in current repo | **None** (no Procfile, Dockerfile, `vercel.json`, `netlify.toml`, `fly.toml`, `render.yaml`, `railway.toml`, `heroku.yml`, `.github/`) |
| README / `scripts/` | Local WSL only (`:5173` → Rails `:3000`) |
| CLIs on Trip-Desk | `heroku` installed but **not logged in**; `gh` OK; **no** vercel / netlify / railway / flyctl / render CLIs |
| Local sibling `Habit_Rails` | Old Rails Tutorial app; `Procfile` (`web: bundle exec puma…`); `heroku/` is a vendored Heroku CLI tree, not an app config; remote still `https://github.com/phantoms187/Habit.git` (GitHub resolves to renamed **Habit-Rails**) |
| `phantoms187/Habit-Rails` | Public; homepage `https://phantoms187.herokuapp.com`; last push **2019-11-20**; README: “A deployment can be found at phantoms187.herokuapp.com”; git history shows Heroku/Puma/pg commits |
| Live Heroku URL | **404** |
| Cursor `publish-app` | Available for Cursor-hosted web apps; **not** the simplest fit for this existing Rails API monolith without a rewrite (see alternatives) |

---

## App shape that hosting must satisfy

- **Frontend:** Vite + React; production build via `npm run build`; client calls **`/api/v1`** (relative). Dev proxies `/api` → `localhost:3000`.
- **Backend:** Rails **8.1 API-only** (`config.api_only = true`) + **PostgreSQL** (`pg`, Puma). Production config expects `HABIT_DATABASE_PASSWORD` (not `DATABASE_URL` yet), `force_ssl`, health at `/up`.
- **Secrets on disk:** `backend/config/master.key` exists locally (must be supplied as `RAILS_MASTER_KEY` on any host; never commit).

Same-origin (one public hostname for UI + API) avoids CORS and avoids changing `frontend/src/api/client.js`.

---

## Recommended path: Render (one URL)

### Why Render over the others

| Option | Fit |
| --- | --- |
| **Render (recommended)** | Free/hobby Postgres + Web Service under Trip’s GitHub login; Blueprint YAML in-repo; auto-deploy from `main`; one hostname possible |
| Railway | Also strong; similar one-project model; Trip would need a new Railway account/CLI |
| Fly.io | More ops (Dockerfile, volumes/machines); overkill for this app |
| Heroku | Historical familiarity only; app dead; CLI logged out; no free tier; not simplest for a greenfield redeploy of the *new* stack |
| Vercel / Netlify alone | Frontend-only; cannot run Rails + Postgres |
| GitHub Pages | Static only; no API/DB |
| Split Vercel UI + Render API | Two accounts/URLs or CORS + `VITE_*` API base; more glue than one Render service |
| Cursor publish-app | Trip-owned URL possible, but expects a Cursor-deployable web project (not this Rails layout as-is); would be a product rewrite, not a lift-and-shift |

### Target URL

Platform URL first, e.g. **`https://habit-<suffix>.onrender.com`**, then optionally set as the GitHub repo `homepage`. Custom domain later if Trip wants.

### Minimal build/run shape (proposal only)

1. Trip creates a **Render** account linked to GitHub user **phantoms187**.
2. Add a **Postgres** instance in the same Render project (`DATABASE_URL` provided by Render).
3. Add one **Web Service** from `phantoms187/habit` (`main`), root or `backend/` with a build that:
   - installs Node + Ruby deps,
   - `cd frontend && npm ci && npm run build`,
   - copies `frontend/dist/*` into `backend/public/`,
   - `bundle install` in `backend`.
4. Start: `bundle exec puma -C config/puma.rb` (or `bin/rails server -b 0.0.0.0 -p $PORT`).
5. Release command: `bundle exec rails db:migrate` (optional seed).
6. Env vars: `RAILS_MASTER_KEY`, `RAILS_ENV=production`, `DATABASE_URL` (from Render Postgres). Align `database.yml` production to prefer `DATABASE_URL` (small code change before first deploy).
7. Small Rails additions for SPA: serve `public/index.html` for non-`/api` routes (API-only apps do not do this out of the box). Keep `/up` for health checks.

Optional: check in a `render.yaml` Blueprint so recreate is one click—still **not** applied in this investigation.

### Trip actions before anyone presses Deploy

1. Sign in to Render with the Trip GitHub account (or email Trip owns).
2. Confirm billing/hobby limits are acceptable.
3. Have `RAILS_MASTER_KEY` ready from local `backend/config/master.key` (paste into Render secrets only).
4. Approve the small pre-deploy code tweaks (`DATABASE_URL`, SPA fallback, Procfile/`render.yaml`) in a follow-up PR—**out of scope for this report**.

---

## Explicit non-recommendations (for this goal)

- **Reviving `phantoms187.herokuapp.com`:** dead; different app (2019 tutorial Habit-Rails); Heroku session invalid on Trip-Desk.
- **GitHub Pages / Actions static deploy:** cannot host the API or Postgres.
- **Frontend-only publish:** UI would load without a working day API unless a backend is hosted too.
- **Publishing now:** Trip asked for a proposal only; Sheila did not create apps, DNS, or deploys.

---

## Suggested next step (when Trip says go)

1. Open a short “hosting prep” PR: `DATABASE_URL` production config, Procfile or `render.yaml`, SPA static fallback, document env vars in README.
2. Trip logs into Render and connects `phantoms187/habit`.
3. Sheila (or Trip) creates Postgres + Web Service from the Blueprint and verifies `https://….onrender.com` shows Habit header + EntryLists against migrated DB.
4. Set GitHub repo homepage to that URL.

Until then, the only working UI remains local: **http://127.0.0.1:5173/** (API **:3000**).
