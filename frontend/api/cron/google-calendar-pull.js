/**
 * Vercel Cron entry → Rails Google Calendar pull/poll on Render.
 *
 * Vercel Cron only hits paths on this Vercel project (frontend rootDir).
 * It cannot run `rake google_calendar:pull` on Render directly, so this
 * serverless function forwards to:
 *   POST {RAILS_API_BASE}/api/v1/google_calendar/cron_pull
 *
 * Env (Vercel project):
 *   CRON_SECRET     — required; Vercel Cron sends Authorization: Bearer <CRON_SECRET>
 *   RAILS_API_BASE  — e.g. https://habit-00to.onrender.com (no trailing path)
 *
 * Schedule: see frontend/vercel.json crons (daily on Hobby: 0 16 * * * = 08:00 PT).
 */

const RAILS_DEFAULT = "https://habit-00to.onrender.com";

function unauthorized(res) {
  res.statusCode = 401;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ error: "Unauthorized" }));
}

function readJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return readJson(res, 405, { error: "Method not allowed" });
  }

  const cronSecret = (process.env.CRON_SECRET || "").trim();
  if (!cronSecret) {
    return readJson(res, 503, {
      error: "CRON_SECRET is not configured on Vercel",
    });
  }

  const auth = (req.headers.authorization || "").trim();
  if (auth !== `Bearer ${cronSecret}`) {
    return unauthorized(res);
  }

  const railsBase = (
    process.env.RAILS_API_BASE ||
    process.env.HABIT_API_URL ||
    RAILS_DEFAULT
  )
    .trim()
    .replace(/\/$/, "");

  const target = `${railsBase}/api/v1/google_calendar/cron_pull`;

  try {
    const upstream = await fetch(target, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cronSecret}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    const text = await upstream.text();
    let body;
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = { raw: text };
    }

    return readJson(res, upstream.status, {
      forwarded: true,
      target,
      ...body,
    });
  } catch (err) {
    return readJson(res, 502, {
      error: "Failed to reach Rails API",
      target,
      detail: err instanceof Error ? err.message : String(err),
    });
  }
}
