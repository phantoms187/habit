import { calendarDaysUntil, formatDaysUntilLine } from "./daysUntilMath";

describe("daysUntilMath", () => {
  it("formats every entry as Title — N days until", () => {
    expect(formatDaysUntilLine("Birthday", 12)).toBe("Birthday — 12 days until");
    expect(formatDaysUntilLine("Birthday", 0)).toBe("Birthday — 0 days until");
    expect(formatDaysUntilLine("Birthday", -1)).toBe("Birthday — -1 days until");
  });

  it("returns signed calendar day counts without clamping past dates", () => {
    expect(calendarDaysUntil("2026-12-09", "2026-12-21")).toBe(12);
    expect(calendarDaysUntil("2026-12-09", "2026-12-09")).toBe(0);
    expect(calendarDaysUntil("2026-12-09", "2026-12-08")).toBe(-1);
    expect(calendarDaysUntil("2026-12-09", "2026-12-01")).toBe(-8);
  });
});
