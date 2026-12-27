/**
 * @jest-environment node
 */

import {
  consumeHabitDemoRateLimit,
  handleHabitDemoRequest,
  mintHabitDemoSignInToken,
  resetHabitDemoRateLimits,
} from "./habit-demo.js";

function mockRes() {
  return {
    statusCode: 0,
    headers: {},
    body: "",
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(chunk) {
      this.body = chunk == null ? "" : String(chunk);
    },
  };
}

function mockReq(overrides = {}) {
  return {
    method: "GET",
    headers: { "x-forwarded-for": "203.0.113.10" },
    query: {},
    ...overrides,
  };
}

const configuredEnv = {
  CLERK_SECRET_KEY: "sk_test_demo_secret",
  HABIT_DEMO_USER_ID: "user_demo_habit",
};

describe("habit demo mint route", () => {
  beforeEach(() => {
    resetHabitDemoRateLimits();
  });

  it("rejects methods other than GET", async () => {
    const res = mockRes();
    await handleHabitDemoRequest(mockReq({ method: "POST" }), res, { env: configuredEnv });
    expect(res.statusCode).toBe(405);
    expect(res.headers.allow).toBe("GET");
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("does not mint on prefetch", async () => {
    const fetchImpl = jest.fn();
    const res = mockRes();
    await handleHabitDemoRequest(
      mockReq({ headers: { purpose: "prefetch", "x-forwarded-for": "203.0.113.10" } }),
      res,
      { env: configuredEnv, fetchImpl }
    );
    expect(res.statusCode).toBe(204);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("returns 503 when the demo user or secret is missing", async () => {
    const res = mockRes();
    await handleHabitDemoRequest(mockReq(), res, { env: { CLERK_SECRET_KEY: "sk_test_demo_secret" } });
    expect(res.statusCode).toBe(503);
    expect(res.body).toContain("not configured");
  });

  it("refuses the local seed id even if it is set as the demo user", async () => {
    const fetchImpl = jest.fn();
    const res = mockRes();
    await handleHabitDemoRequest(mockReq(), res, {
      env: { ...configuredEnv, HABIT_DEMO_USER_ID: "user_seed_local_demo" },
      fetchImpl,
    });
    expect(res.statusCode).toBe(503);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("ignores a client-supplied user id and mints only for the server env user", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "tok_demo", url: "https://accounts.habit.dwdavis187.dev/sign-in" }),
    });
    const res = mockRes();
    await handleHabitDemoRequest(
      mockReq({
        query: { user_id: "user_someone_else", userId: "user_someone_else" },
        url: "/api/habit-demo?user_id=user_someone_else",
      }),
      res,
      { env: configuredEnv, fetchImpl }
    );

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [, init] = fetchImpl.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      user_id: "user_demo_habit",
      expires_in_seconds: 60,
    });
    expect(init.headers.Authorization).toBe("Bearer sk_test_demo_secret");
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toBe(
      "https://habit.dwdavis187.dev/sign-in?__clerk_ticket=tok_demo"
    );
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.body).toBe("");
  });

  it("does not put Clerk error payloads or tokens in the response", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ errors: [{ message: "secret leaked" }], token: "should-not-appear" }),
    });
    const res = mockRes();
    await handleHabitDemoRequest(mockReq(), res, { env: configuredEnv, fetchImpl });
    expect(res.statusCode).toBe(502);
    expect(res.body).toBe(JSON.stringify({ error: "Demo login is temporarily unavailable" }));
    expect(res.body).not.toContain("should-not-appear");
    expect(res.headers.location).toBeUndefined();
  });

  it("rate-limits before calling Clerk", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "tok_demo" }),
    });

    for (let i = 0; i < 8; i += 1) {
      const res = mockRes();
      await handleHabitDemoRequest(mockReq(), res, {
        env: configuredEnv,
        fetchImpl,
        now: 1_000,
      });
      expect(res.statusCode).toBe(302);
    }

    const limited = mockRes();
    await handleHabitDemoRequest(mockReq(), limited, {
      env: configuredEnv,
      fetchImpl,
      now: 1_000,
    });
    expect(limited.statusCode).toBe(429);
    expect(fetchImpl).toHaveBeenCalledTimes(8);
  });
});

describe("habit demo mint helpers", () => {
  beforeEach(() => {
    resetHabitDemoRateLimits();
  });

  it("encodes the ticket on the Habit sign-in URL", async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "a+b/c=" }),
    });
    const token = await mintHabitDemoSignInToken({
      secretKey: "sk_test_demo_secret",
      userId: "user_demo_habit",
      fetchImpl,
    });
    expect(token).toBe("a+b/c=");
  });

  it("tracks a global cap across IPs", () => {
    for (let i = 0; i < 30; i += 1) {
      expect(consumeHabitDemoRateLimit(`198.51.100.${i}`, 5_000)).toBe(true);
    }
    expect(consumeHabitDemoRateLimit("198.51.100.200", 5_000)).toBe(false);
  });
});
