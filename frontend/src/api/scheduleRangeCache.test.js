import {
  getCachedScheduleRange,
  invalidateScheduleRangeCache,
  resetScheduleRangeCache,
  scheduleRangeKey,
  setCachedScheduleRange
} from "./scheduleRangeCache";

describe("scheduleRangeCache", () => {
  beforeEach(() => {
    resetScheduleRangeCache();
  });

  it("keys ranges by user and inclusive date bounds", () => {
    expect(scheduleRangeKey("user_1", "2026-11-01", "2026-11-30")).toBe(
      "user_1:2026-11-01:2026-11-30"
    );
    expect(scheduleRangeKey(null, "2026-11-01", "2026-11-07")).toBe(
      "anon:2026-11-01:2026-11-07"
    );
  });

  it("stores and returns a copy of the range payload", () => {
    const days = [{ date: "2026-11-01", schedule_items: [{ id: 1 }] }];
    setCachedScheduleRange("user_1", "2026-11-01", "2026-11-01", days);

    const hit = getCachedScheduleRange("user_1", "2026-11-01", "2026-11-01");
    expect(hit).toEqual(days);
    hit[0].schedule_items.push({ id: 2 });
    expect(getCachedScheduleRange("user_1", "2026-11-01", "2026-11-01")).toEqual(days);
  });

  it("isolates cache entries per user", () => {
    setCachedScheduleRange("user_a", "2026-11-01", "2026-11-07", [{ date: "2026-11-01" }]);
    setCachedScheduleRange("user_b", "2026-11-01", "2026-11-07", [{ date: "2026-11-02" }]);

    expect(getCachedScheduleRange("user_a", "2026-11-01", "2026-11-07")[0].date).toBe(
      "2026-11-01"
    );
    expect(getCachedScheduleRange("user_b", "2026-11-01", "2026-11-07")[0].date).toBe(
      "2026-11-02"
    );
  });

  it("invalidates all ranges or only one user's ranges", () => {
    setCachedScheduleRange("user_a", "2026-11-01", "2026-11-07", [{ date: "a" }]);
    setCachedScheduleRange("user_b", "2026-11-01", "2026-11-07", [{ date: "b" }]);

    invalidateScheduleRangeCache("user_a");
    expect(getCachedScheduleRange("user_a", "2026-11-01", "2026-11-07")).toBeNull();
    expect(getCachedScheduleRange("user_b", "2026-11-01", "2026-11-07")).not.toBeNull();

    invalidateScheduleRangeCache();
    expect(getCachedScheduleRange("user_b", "2026-11-01", "2026-11-07")).toBeNull();
  });
});
