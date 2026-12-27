import {
  effectiveEndTime,
  endTimeFromDuration,
  formatDuration,
  isInvalidDuration,
  parseDuration
} from "./eventDuration";

describe("eventDuration", () => {
  it.each([
    ["30", 30],
    ["45 min", 45],
    ["20 minutes", 20],
    ["1 hr", 60],
    ["2 hours", 120],
    ["1.5h", 90],
    ["1 hr 15 min", 75],
    ["1h30", 90],
    ["1 hour and 5 minutes", 65]
  ])("parses %s", (text, minutes) => {
    expect(parseDuration(text)).toBe(minutes);
  });

  it.each(["", "0", "abc", "24 hr", "-5", "1:30"])("rejects %s", (text) => {
    expect(parseDuration(text)).toBeNull();
  });

  it("formats durations", () => {
    expect(formatDuration(30)).toBe("30 min");
    expect(formatDuration(60)).toBe("1 hr");
    expect(formatDuration(95)).toBe("1 hr 35 min");
  });

  it("computes end times and wraps past midnight", () => {
    expect(endTimeFromDuration("09:15", "1 hr")).toBe("10:15");
    expect(endTimeFromDuration("23:30", "45")).toBe("00:15");
    expect(endTimeFromDuration("", "30")).toBeNull();
  });

  it("falls back to the manual end time without a valid duration", () => {
    expect(effectiveEndTime("09:00", "09:20", "")).toBe("09:20");
    expect(effectiveEndTime("09:00", "09:20", "30")).toBe("09:30");
    expect(isInvalidDuration("")).toBe(false);
    expect(isInvalidDuration("soon")).toBe(true);
  });
});
