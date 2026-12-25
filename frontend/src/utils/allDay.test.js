import { allDayScheduleTimes, isAllDayEvent } from "./allDay";

describe("isAllDayEvent", () => {
  it("detects the Google/Habit 00:01–23:58 span", () => {
    expect(isAllDayEvent({ starts_at: "00:01", ends_at: "23:58" })).toBe(true);
  });

  it("detects similar near-midnight bounds", () => {
    expect(isAllDayEvent({ starts_at: "00:00", ends_at: "23:59" })).toBe(true);
    expect(isAllDayEvent({ starts_at: "00:05", ends_at: "23:55" })).toBe(true);
  });

  it("treats missing start and end as all-day", () => {
    expect(isAllDayEvent({ starts_at: "", ends_at: "" })).toBe(true);
    expect(isAllDayEvent({})).toBe(true);
  });

  it("rejects ordinary timed events", () => {
    expect(isAllDayEvent({ starts_at: "08:00", ends_at: "08:30" })).toBe(false);
    expect(isAllDayEvent({ starts_at: "00:01", ends_at: "01:00" })).toBe(false);
    expect(isAllDayEvent({ starts_at: "22:00", ends_at: "23:58" })).toBe(false);
    expect(isAllDayEvent({ starts_at: "08:00" })).toBe(false);
  });
});

describe("allDayScheduleTimes", () => {
  it("returns the stored all-day sentinels", () => {
    expect(allDayScheduleTimes()).toEqual({ starts_at: "00:01", ends_at: "23:58" });
  });
});
