# Habit Render deploy fix (Sheila → Trip)

**When:** 2026-11-24 ~23:35–23:40 America/Los_Angeles  
**Account:** warrend187@gmail.com / My Workspace (Hobby free)

## Working URL

**https://habit-00to.onrender.com/** — HTTP **200** (SPA), `/up` **200**, `/api/v1/days/2026-11-25` **200** after fix.

Opened in Chrome on Trip-Desk.

## Failure Trip saw

| Item | Detail |
| --- | --- |
| Cause | Free Render **skips `preDeployCommand`** (“Commands can only run on paid instance types”). First live deploy never ran `rails db:migrate`. |
| Symptom | App looked “up” but API returned **500** `PG::UndefinedTable: relation "days" does not exist`. |
| Earlier noise | First Node-runtime service (`habit-g9j7`) was deleted and replaced with Ruby free service (`habit-00to`). |

## Fix

Changed start command to:

`bundle exec rails db:migrate && bundle exec puma -C config/puma.rb`

Redeployed (`dep-dc390lcq7r0c73d4t2a0` → **live**). Migrations ran on boot; API 200.

## Resources

| Resource | ID / link |
| --- | --- |
| Web service | `srv-dc38v3pksfps739do9kg` — https://dashboard.render.com/web/srv-dc38v3pksfps739do9kg |
| Postgres (free) | `habit-db` `dpg-dc38s0nlot8c739fa6m0-a` — https://dashboard.render.com/d/dpg-dc38s0nlot8c739fa6m0-a (expires ~2026-12-25) |
| Metrics / uptime | https://dashboard.render.com/web/srv-dc38v3pksfps739do9kg/metrics |
| Logs / Events | same service → **Logs** / **Events** tabs |
| Status page | https://status.render.com |

## Vercel

Ignored for habit (Render-only). Project `smart-puppy/habit` still exists; delete needs Trip’s explicit `--confirm-name habit` approval.

## Note

Free web instances **spin down** when idle (~50s+ cold start). Free Postgres expires in 30 days unless upgraded.
