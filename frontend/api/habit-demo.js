/**
 * GET /api/habit-demo
 *
 * Public mint-and-redirect for the shared Habit demo account.
 * Vercel serves this file at https://habit.dwdavis187.dev/api/habit-demo
 * because the Habit project root is frontend/.
 *
 * Server env (never VITE_ / client):
 *   CLERK_SECRET_KEY       — production instance secret; already on the Habit Vercel project
 *   HABIT_DEMO_USER_ID     — one fixed Clerk user id; request values are ignored
 *   HABIT_DEMO_SIGN_IN_URL — optional; must stay on https://habit.dwdavis187.dev/sign-in
 *
 * The Clerk secret can mint a token for any user. This route always uses the
 * server-side demo user id and never reads a user id from the query or body.
 *
 * This function has no database credentials and cannot refresh sample rows.
 * After the ticket signs the demo user in, Rails seeds that user's sample
 * todos, schedule items, note, and priority onto Habit's local today when the
 * first authenticated API request arrives. Set HABIT_DEMO_USER_ID on the Rails
 * host as well as on this Vercel project.
 */

const CLERK_SIGN_IN_TOKENS_URL = "https://api.clerk.com/v1/sign_in_tokens";
const DEFAULT_SIGN_IN_URL = "https://habit.dwdavis187.dev/sign-in";
const TOKEN_EXPIRES_IN_SECONDS = 60;
const LOCAL_SEED_USER_ID = "user_seed_local_demo";

const IP_MINUTE_LIMIT = 8;
const IP_DAY_LIMIT = 40;
const GLOBAL_MINUTE_LIMIT = 30;
const GLOBAL_DAY_LIMIT = 400;
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const ipMinuteHits = new Map();
const ipDayHits = new Map();
let globalMinute = { start: 0, count: 0 };
let globalDay = { start: 0, count: 0 };

export function resetHabitDemoRateLimits() {
  ipMinuteHits.clear();
  ipDayHits.clear();
  globalMinute = { start: 0, count: 0 };
  globalDay = { start: 0, count: 0 };
}

function headerValue(headers, name) {
  if (!headers) return "";
  const direct = headers[name] ?? headers[name.toLowerCase()] ?? headers[name.toUpperCase()];
  if (Array.isArray(direct)) return String(direct[0] || "");
  return direct == null ? "" : String(direct);
}

function clientIp(req) {
  const forwarded = headerValue(req.headers, "x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0].trim();
    if (first) return first;
  }
  const realIp = headerValue(req.headers, "x-real-ip").trim();
  if (realIp) return realIp;
  return req.socket?.remoteAddress || "unknown";
}

function isPrefetch(req) {
  const purpose = `${headerValue(req.headers, "purpose")} ${headerValue(req.headers, "sec-purpose")} ${headerValue(req.headers, "x-moz")}`.toLowerCase();
  return purpose.includes("prefetch");
}

function bumpWindow(state, now, windowMs) {
  if (!state.start || now - state.start >= windowMs) {
    return { start: now, count: 1 };
  }
  return { start: state.start, count: state.count + 1 };
}

function bumpMap(map, key, now, windowMs) {
  const next = bumpWindow(map.get(key) || { start: 0, count: 0 }, now, windowMs);
  map.set(key, next);
  return next.count;
}

function pruneMap(map, now, windowMs) {
  if (map.size < 500) return;
  for (const [key, value] of map.entries()) {
    if (!value.start || now - value.start >= windowMs) map.delete(key);
  }
}

export function consumeHabitDemoRateLimit(ip, now = Date.now()) {
  pruneMap(ipMinuteHits, now, MINUTE_MS);
  pruneMap(ipDayHits, now, DAY_MS);

  const ipMinute = bumpMap(ipMinuteHits, ip, now, MINUTE_MS);
  const ipDay = bumpMap(ipDayHits, ip, now, DAY_MS);
  globalMinute = bumpWindow(globalMinute, now, MINUTE_MS);
  globalDay = bumpWindow(globalDay, now, DAY_MS);

  return (
    ipMinute <= IP_MINUTE_LIMIT &&
    ipDay <= IP_DAY_LIMIT &&
    globalMinute.count <= GLOBAL_MINUTE_LIMIT &&
    globalDay.count <= GLOBAL_DAY_LIMIT
  );
}

function allowedSignInUrl(raw) {
  const candidate = (raw || "").trim() || DEFAULT_SIGN_IN_URL;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") return DEFAULT_SIGN_IN_URL;
    if (url.hostname !== "habit.dwdavis187.dev") return DEFAULT_SIGN_IN_URL;
    if (url.pathname !== "/sign-in") return DEFAULT_SIGN_IN_URL;
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return DEFAULT_SIGN_IN_URL;
  }
}

function send(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Pragma", "no-cache");
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  if (body == null) {
    res.end();
    return;
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

function readEnv(env, name) {
  return String(env?.[name] || "").trim();
}

export async function mintHabitDemoSignInToken({
  secretKey,
  userId,
  fetchImpl = fetch,
  expiresInSeconds = TOKEN_EXPIRES_IN_SECONDS,
} = {}) {
  const response = await fetchImpl(CLERK_SIGN_IN_TOKENS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      expires_in_seconds: expiresInSeconds,
    }),
  });

  if (!response.ok) {
    const error = new Error("Clerk sign-in token request failed");
    error.status = response.status;
    throw error;
  }

  const payload = await response.json();
  const token = typeof payload?.token === "string" ? payload.token.trim() : "";
  if (!token) {
    throw new Error("Clerk sign-in token response was empty");
  }
  return token;
}

export async function handleHabitDemoRequest(req, res, options = {}) {
  const env = options.env || process.env;
  const now = options.now || Date.now();
  const fetchImpl = options.fetchImpl || fetch;

  if (req.method !== "GET") {
    return send(res, 405, { error: "Method not allowed" }, { Allow: "GET" });
  }

  if (isPrefetch(req)) {
    return send(res, 204, null);
  }

  const secretKey = readEnv(env, "CLERK_SECRET_KEY");
  const demoUserId = readEnv(env, "HABIT_DEMO_USER_ID");
  if (!secretKey || !demoUserId || demoUserId === LOCAL_SEED_USER_ID) {
    return send(res, 503, { error: "Demo login is not configured" });
  }

  const ip = clientIp(req);
  if (!consumeHabitDemoRateLimit(ip, now)) {
    return send(res, 429, { error: "Too many demo login attempts" }, { "Retry-After": "60" });
  }

  try {
    const token = await mintHabitDemoSignInToken({
      secretKey,
      userId: demoUserId,
      fetchImpl,
    });
    const signInUrl = allowedSignInUrl(readEnv(env, "HABIT_DEMO_SIGN_IN_URL"));
    const location = `${signInUrl}?__clerk_ticket=${encodeURIComponent(token)}`;
    res.statusCode = 302;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Location", location);
    res.end();
  } catch {
    return send(res, 502, { error: "Demo login is temporarily unavailable" });
  }
}

export default async function handler(req, res) {
  return handleHabitDemoRequest(req, res);
}
