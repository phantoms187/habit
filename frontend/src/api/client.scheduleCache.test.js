import {
  createScheduleItem,
  deleteScheduleItem,
  pullGoogleCalendar,
  updateScheduleItem
} from "./client";
import {
  getCachedScheduleRange,
  resetScheduleRangeCache,
  setCachedScheduleRange
} from "./scheduleRangeCache";

describe("schedule range cache invalidation via client", () => {
  beforeEach(() => {
    resetScheduleRangeCache();
    setCachedScheduleRange("user_test", "2026-11-01", "2026-11-30", [
      { date: "2026-11-01", schedule_items: [] }
    ]);
    global.fetch = jest.fn();
  });

  afterEach(() => {
    delete global.fetch;
  });

  const mockOk = (body = { id: 1 }) => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => JSON.stringify(body)
    });
  };

  const mockNoContent = () => {
    global.fetch.mockResolvedValue({
      ok: true,
      status: 204,
      text: async () => ""
    });
  };

  it("clears the range cache after schedule item create/update/delete", async () => {
    mockOk({ id: 9 });
    await createScheduleItem("2026-11-01", { title: "A", starts_at: "09:00", ends_at: "09:30" });
    expect(getCachedScheduleRange("user_test", "2026-11-01", "2026-11-30")).toBeNull();

    setCachedScheduleRange("user_test", "2026-11-01", "2026-11-30", [{ date: "2026-11-01" }]);
    mockOk({ id: 9 });
    await updateScheduleItem(9, { title: "B" });
    expect(getCachedScheduleRange("user_test", "2026-11-01", "2026-11-30")).toBeNull();

    setCachedScheduleRange("user_test", "2026-11-01", "2026-11-30", [{ date: "2026-11-01" }]);
    mockNoContent();
    await deleteScheduleItem(9);
    expect(getCachedScheduleRange("user_test", "2026-11-01", "2026-11-30")).toBeNull();
  });

  it("clears the range cache after a successful Google Calendar pull", async () => {
    mockOk({ ok: true });
    await pullGoogleCalendar();
    expect(getCachedScheduleRange("user_test", "2026-11-01", "2026-11-30")).toBeNull();
  });

  it("leaves the cache intact when Google pull fails", async () => {
    global.fetch.mockResolvedValue({
      ok: false,
      status: 422,
      text: async () => JSON.stringify({ error: "Google OAuth error: Bad Request" })
    });

    await expect(pullGoogleCalendar()).rejects.toThrow("Google OAuth error: Bad Request");
    expect(getCachedScheduleRange("user_test", "2026-11-01", "2026-11-30")).not.toBeNull();
  });
});
