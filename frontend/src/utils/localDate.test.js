import { formatLocalIsoDate, localIsoDate, parseLocalIsoDate, shiftLocalIsoDate } from "./localDate";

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
});
