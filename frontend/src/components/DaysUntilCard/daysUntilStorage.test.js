import * as api from "../../api/client";
import { loadDaysUntilEntries, createDaysUntil } from "./daysUntilStorage";

jest.mock("../../api/client");

describe("daysUntilStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  it("loads countdowns from the API sorted by date", async () => {
    api.fetchDaysUntilEntries.mockResolvedValue([
      { id: 2, title: "Birthday", date: "2026-12-21" },
      { id: 1, title: "Trip", date: "2026-12-08" }
    ]);

    await expect(loadDaysUntilEntries()).resolves.toEqual([
      { id: 1, title: "Trip", date: "2026-12-08" },
      { id: 2, title: "Birthday", date: "2026-12-21" }
    ]);
  });

  it("imports habit.daysUntil when the signed-in user has no rows yet", async () => {
    window.localStorage.setItem(
      "habit.daysUntil",
      JSON.stringify([{ id: "local", title: "Launch", date: "2026-12-19" }])
    );
    api.fetchDaysUntilEntries.mockResolvedValue([]);
    api.createDaysUntilEntry.mockResolvedValue({ id: 8, title: "Launch", date: "2026-12-19" });

    await expect(loadDaysUntilEntries()).resolves.toEqual([
      { id: 8, title: "Launch", date: "2026-12-19" }
    ]);
    expect(api.createDaysUntilEntry).toHaveBeenCalledWith({ title: "Launch", date: "2026-12-19" });
    expect(window.localStorage.getItem("habit.daysUntil")).toBeNull();
  });

  it("creates a countdown through the API", async () => {
    api.createDaysUntilEntry.mockResolvedValue({ id: 4, title: "Launch", date: "2026-12-19" });
    await createDaysUntil({ title: "Launch", date: "2026-12-19" });
    expect(api.createDaysUntilEntry).toHaveBeenCalledWith({ title: "Launch", date: "2026-12-19" });
  });
});
