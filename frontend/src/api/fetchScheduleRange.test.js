import { fetchDay } from "./client";
import { fetchScheduleRange } from "./fetchScheduleRange";
import {
  getCachedScheduleRange,
  invalidateScheduleRangeCache,
  resetScheduleRangeCache
} from "./scheduleRangeCache";

jest.mock("./client", () => ({
  fetchDay: jest.fn()
}));

describe("fetchScheduleRange", () => {
  beforeEach(() => {
    resetScheduleRangeCache();
    fetchDay.mockReset();
    fetchDay.mockImplementation(async (date) => ({
      date,
      schedule_items: [{ id: date, title: date }]
    }));
  });

  it("fetches each day once and caches by user + range", async () => {
    const dates = ["2026-11-01", "2026-11-02", "2026-11-03"];
    const first = await fetchScheduleRange("user_1", dates);

    expect(fetchDay).toHaveBeenCalledTimes(3);
    expect(first.map((day) => day.date)).toEqual(dates);
    expect(getCachedScheduleRange("user_1", "2026-11-01", "2026-11-03")).toEqual(first);

    fetchDay.mockClear();
    const second = await fetchScheduleRange("user_1", dates);
    expect(fetchDay).not.toHaveBeenCalled();
    expect(second).toEqual(first);
  });

  it("refetches when force is true or cache was invalidated", async () => {
    const dates = ["2026-11-08", "2026-11-09"];
    await fetchScheduleRange("user_1", dates);
    expect(fetchDay).toHaveBeenCalledTimes(2);

    fetchDay.mockClear();
    await fetchScheduleRange("user_1", dates, { force: true });
    expect(fetchDay).toHaveBeenCalledTimes(2);

    invalidateScheduleRangeCache("user_1");
    fetchDay.mockClear();
    await fetchScheduleRange("user_1", dates);
    expect(fetchDay).toHaveBeenCalledTimes(2);
  });

  it("does not reuse another user's cached range", async () => {
    const dates = ["2026-11-15", "2026-11-16"];
    await fetchScheduleRange("user_a", dates);
    fetchDay.mockClear();

    await fetchScheduleRange("user_b", dates);
    expect(fetchDay).toHaveBeenCalledTimes(2);
  });
});
