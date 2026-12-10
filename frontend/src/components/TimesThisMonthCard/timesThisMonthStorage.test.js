import { loadTimesThisMonthEntries, saveTimesThisMonthEntries } from "./timesThisMonthStorage";

describe("timesThisMonthStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists entries under habit.timesThisMonth with a month key", () => {
    const saved = saveTimesThisMonthEntries(
      [
        { id: "1", title: "Gym", count: 2 },
        { id: "2", title: "Read", count: 0 }
      ],
      "2026-12-09"
    );

    expect(saved.map((e) => e.title)).toEqual(["Gym", "Read"]);
    const raw = JSON.parse(window.localStorage.getItem("habit.timesThisMonth"));
    expect(raw.month).toBe("2026-12");
    expect(raw.entries).toHaveLength(2);
  });

  it("zeros counters when loading after the month changes", () => {
    window.localStorage.setItem(
      "habit.timesThisMonth",
      JSON.stringify({
        month: "2026-11",
        entries: [
          { id: "1", title: "Gym", count: 5 },
          { id: "2", title: "Walk", count: 2 }
        ]
      })
    );

    const loaded = loadTimesThisMonthEntries("2026-12-01");
    expect(loaded.map((e) => ({ title: e.title, count: e.count }))).toEqual([
      { title: "Gym", count: 0 },
      { title: "Walk", count: 0 }
    ]);

    const raw = JSON.parse(window.localStorage.getItem("habit.timesThisMonth"));
    expect(raw.month).toBe("2026-12");
    expect(raw.entries.every((e) => e.count === 0)).toBe(true);
  });
});
