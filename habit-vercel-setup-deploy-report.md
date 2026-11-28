# Vercel get-started + habit Hobby deploy (Sheila → Trip)

**When:** 2026-11-24 ~22:39–22:42 America/Los_Angeles  
**Playbook:** https://vercel.com/get-started.md  
**Account:** Hobby team **Smart Puppy** (`smart-puppy`), user **`warrend187-6775`**

## Playbook completion (verified)

```text
▲ Vercel agent setup is ready
CLI: 66.6.0, authenticated as warrend187-6775
Guidance: plugin (vercel/vercel-plugin), user scope
MCP: configured (OAuth pending in Cursor UI — Needs login), global shared endpoint, https://mcp.vercel.com
MCP config: C:\Users\dwd18\.cursor\mcp.json
Authenticated MCP check: not available in this agent session (no vercel MCP tools loaded yet)
Reload: plugin install asked for agent restart; MCP Needs login still needs Trip click
```

## Deploy

| Item | Value |
| --- | --- |
| Project | `smart-puppy/habit` |
| GitHub | `phantoms187/habit` connected |
| Root Directory | `frontend` |
| Framework | Vite → `dist` |
| Production Branch | `main` |
| Production URL | **https://habit-three-delta.vercel.app** |
| Deployment URL | https://habit-9qbpklr0j-smart-puppy.vercel.app |
| Inspect | https://vercel.com/smart-puppy/habit/6BQLS1hKAULvSe1NoHY73zXj8Byd |
| Ready state | READY (HTTP 200; HTML title “Habit — Daily Habit Tracker”) |
| Plan | Hobby (no paid upgrades used) |

Branch with SPA config: `cursor/vercel-hobby-frontend-36e2` (`frontend/vercel.json`, `frontend/.gitignore`).

## Issues / gaps

1. **Rails API cannot run on Vercel Hobby.** Long-running Rails + Postgres is not a free Vercel fit. SPA calls `/api/v1` same-origin; on Vercel those routes 404 unless rewritten to an external API. **Split:** keep SPA on Vercel; host Rails+Postgres on **Render** (or Railway) and either proxy `/api` or set an absolute API base + CORS.
2. **Deployment Protection:** project has `ssoProtection: all_except_custom_domains` (Vercel Authentication). Public visitors may hit a Vercel login wall until Trip disables protection or adds a custom domain exception.
3. **MCP OAuth:** `mcp.json` points at `https://mcp.vercel.com`; Cursor still needs Trip to complete **Needs login** before `list_teams` works in-agent.
4. **`vercel.json` not on `main` yet** — live deploy was CLI upload from `frontend/`. Merge the PR so Git builds from `main` include SPA rewrites.
5. **CLI Node warning:** system `C:\Program Files\nodejs` is still Node 16; agent Node 24 / WSL Node 21 used for tooling. Consider upgrading system Node ≥20.

## Not done (out of scope / blocked)

- No Render API deploy.
- No paid Vercel features.
- MCP authenticated tool check after Trip OAuth.
