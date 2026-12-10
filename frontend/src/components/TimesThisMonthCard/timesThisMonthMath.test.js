import {
  applyMonthReset,
  decrementCount,
  incrementCount,
  isMonthKey,
  monthKeyFromIso
} from "./timesThisMonthMath";

describe("timesThisMonthMath", () => {
  it("builds YYYY-MM month keys from local ISO dates", () => {
    expect(monthKeyFromIso("2026-12-09")).toBe("2026-12");
    expect(monthKeyFromIso("2027-01-01")).toBe("2027-01");
    expect(isMonthKey("2026-12")).toBe(true);
    expect(isMonthKey("2026-12-09")).toBe(false);
  });

  it("increments counters by 1 from zero or an existing count", () => {
    expect(incrementCount(0)).toBe(1);
    expect(incrementCount(4)).toBe(5);
    expect(incrementCount(undefined)).toBe(1);
  });

  it("decrements counters by 1 and floors at 0", () => {
    expect(decrementCount(4)).toBe(3);
    expect(decrementCount(1)).toBe(0);
    expect(decrementCount(0)).toBe(0);
    expect(decrementCount(undefined)).toBe(0);
  });

  it("resets all counts to 0 when the month key changes", () => {
    const same = applyMonthReset(
      {
        month: "2026-12",
        entries: [
          { id: "1", title: "Gym", count: 3 },
          { id: "2", title: "Read", count: 7 }
        ]
      },
      "2026-12"
    );
    expect(same.didReset).toBe(false);
    expect(same.entries.map((e) => e.count)).toEqual([3, 7]);

    const rolled = applyMonthReset(
      {
        month: "2026-11",
        entries: [
          { id: "1", title: "Gym", count: 3 },
          { id: "2", title: "Read", count: 7 }
        ]
      },
      "2026-12"
    );
    expect(rolled.didReset).toBe(true);
    expect(rolled.month).toBe("2026-12");
    expect(rolled.entries.map((e) => e.count)).toEqual([0, 0]);
    expect(rolled.entries.map((e) => e.title)).toEqual(["Gym", "Read"]);
  });
});
