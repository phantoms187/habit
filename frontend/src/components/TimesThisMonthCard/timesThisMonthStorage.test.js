import * as api from "../../api/client";
import { loadTimesThisMonthEntries, createTimesThisMonth } from "./timesThisMonthStorage";

jest.mock("../../api/client");

describe("timesThisMonthStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  it("loads trackers for the current month from the API", async () => {
    api.fetchTimesThisMonthEntries.mockResolvedValue([
      { id: 1, title: "Gym", count: 2, month: "2026-12" },
      { id: 2, title: "Read", count: 0, month: "2026-12" }
    ]);

    const loaded = await loadTimesThisMonthEntries("2026-12-09");
    expect(api.fetchTimesThisMonthEntries).toHaveBeenCalledWith("2026-12");
    expect(loaded.map((entry) => entry.title)).toEqual(["Gym", "Read"]);
    expect(loaded[0].count).toBe(2);
  });

  it("imports habit.timesThisMonth and zeros counts from a previous month", async () => {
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
    api.fetchTimesThisMonthEntries.mockResolvedValue([]);
    api.createTimesThisMonthEntry
      .mockResolvedValueOnce({ id: 11, title: "Gym", count: 0, month: "2026-12" })
      .mockResolvedValueOnce({ id: 12, title: "Walk", count: 0, month: "2026-12" });

    const loaded = await loadTimesThisMonthEntries("2026-12-01");
    expect(loaded.map((entry) => ({ title: entry.title, count: entry.count }))).toEqual([
      { title: "Gym", count: 0 },
      { title: "Walk", count: 0 }
    ]);
    expect(api.createTimesThisMonthEntry).toHaveBeenCalledWith(
      { title: "Gym", count: 0, month: "2026-12" },
      "2026-12"
    );
    expect(window.localStorage.getItem("habit.timesThisMonth")).toBeNull();
  });

  it("creates a tracker at count 0", async () => {
    api.createTimesThisMonthEntry.mockResolvedValue({ id: 4, title: "Meditate", count: 0 });
    await createTimesThisMonth({ title: "Meditate", count: 0 }, "2026-12-09");
    expect(api.createTimesThisMonthEntry).toHaveBeenCalledWith(
      { title: "Meditate", count: 0, month: "2026-12" },
      "2026-12"
    );
  });
});
