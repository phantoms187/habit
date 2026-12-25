import { resolveClerkProxyUrl } from "./clerkProxy";

describe("resolveClerkProxyUrl", () => {
  it("ignores Path C on the custom Habit domain", () => {
    expect(resolveClerkProxyUrl("/__clerk", "habit.dwdavis187.dev")).toBeUndefined();
    expect(resolveClerkProxyUrl(" /__clerk ", "habit.dwdavis187.dev:443")).toBeUndefined();
  });

  it("keeps Path C on the Vercel alias when configured", () => {
    expect(resolveClerkProxyUrl("/__clerk", "habit-three-delta.vercel.app")).toBe("/__clerk");
  });

  it("returns undefined when no proxy is configured", () => {
    expect(resolveClerkProxyUrl("", "habit.dwdavis187.dev")).toBeUndefined();
    expect(resolveClerkProxyUrl(undefined, "127.0.0.1")).toBeUndefined();
  });
});
