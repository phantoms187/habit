import {
  daysOfWeekSunday,
  endOfWeekSaturday,
  formatLocalIsoDate,
  formatWeekRangeLabel,
  isoWeekNumber,
  localIsoDate,
  parseLocalIsoDate,
  shiftLocalIsoDate,
  shiftWeekSunday,
  startOfWeekSunday
} from "./localDate";

describe("localDate", () => {
  it("uses local calendar components (not UTC) for late local evening", () => {
    // Constructed as local Nov 27 11:30pm — stays 2026-11-27 even when UTC has rolled over.
    const lateLocal = new Date(2026, 10, 27, 23, 30, 0);
    expect(localIsoDate(lateLocal)).toBe("2026-11-27");
    expect(localIsoDate(lateLocal)).not.toBe(lateLocal.toISOString().slice(0, 10));
  });

  it("matches browser local getters for 'now'", () => {
    const now = new Date();
    const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    expect(localIsoDate(now)).toBe(expected);
  });

  it("shifts calendar days in local time without UTC drift", () => {
    expect(shiftLocalIsoDate("2026-11-27", 1)).toBe("2026-11-28");
    expect(shiftLocalIsoDate("2026-11-27", -1)).toBe("2026-11-26");
    expect(shiftLocalIsoDate("2026-01-31", 1)).toBe("2026-02-01");
  });

  it("parses ISO dates as local midnight", () => {
    const d = parseLocalIsoDate("2026-11-27");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(10);
    expect(d.getDate()).toBe(27);
    expect(d.getHours()).toBe(0);
  });

  it("formats with locale options", () => {
    const label = formatLocalIsoDate("2026-11-27", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
    expect(label).toMatch(/November/);
    expect(label).toMatch(/2026/);
  });

  it("anchors Sun–Sat weeks and labels Week N: Sun, Mon Dth - Sat, Mon Dth, YYYY", () => {
    expect(startOfWeekSunday("2026-11-25")).toBe("2026-11-22");
    expect(endOfWeekSaturday("2026-11-25")).toBe("2026-11-28");
    expect(daysOfWeekSunday("2026-11-25")).toEqual([
      "2026-11-22",
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
      "2026-11-26",
      "2026-11-27",
      "2026-11-28"
    ]);
    expect(shiftWeekSunday("2026-11-22", 1)).toBe("2026-11-29");
    expect(shiftWeekSunday("2026-11-22", -1)).toBe("2026-11-15");
    expect(isoWeekNumber("2026-11-23")).toBe(48);
    expect(formatWeekRangeLabel("2026-11-25")).toBe(
      "Week 48: Sun, Nov 22nd - Sat, Nov 28th, 2026"
    );
    expect(formatWeekRangeLabel("2026-11-29")).toBe(
      "Week 49: Sun, Nov 29th - Sat, Dec 5th, 2026"
    );
  });
});
