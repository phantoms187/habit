import * as api from "../../api/client";
import { loadDogsEntries, createDogsEntry, updateDogsEntry, removeDogsEntry } from "./dogsStorage";

jest.mock("../../api/client");

describe("dogsStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    jest.clearAllMocks();
  });

  it("loads dog activities from the API", async () => {
    api.fetchDogs.mockResolvedValue([
      { id: 2, title: "Morning walk" },
      { id: 1, title: "Fetch" }
    ]);

    await expect(loadDogsEntries()).resolves.toEqual([
      { id: 1, title: "Fetch" },
      { id: 2, title: "Morning walk" }
    ]);
    expect(api.createDog).not.toHaveBeenCalled();
  });

  it("imports habit.dogs once when the signed-in user has no rows yet", async () => {
    window.localStorage.setItem(
      "habit.dogs",
      JSON.stringify([{ id: "local", title: "Sit" }, { id: "blank", title: "  " }])
    );
    api.fetchDogs.mockResolvedValue([]);
    api.createDog.mockResolvedValue({ id: 9, title: "Sit" });

    await expect(loadDogsEntries()).resolves.toEqual([{ id: 9, title: "Sit" }]);
    expect(api.createDog).toHaveBeenCalledWith({ title: "Sit" });
    expect(window.localStorage.getItem("habit.dogs")).toBeNull();
  });

  it("creates, updates, and removes through the API", async () => {
    api.createDog.mockResolvedValue({ id: 3, title: "Park" });
    api.updateDog.mockResolvedValue({ id: 3, title: "Yard" });
    api.deleteDog.mockResolvedValue(null);

    await createDogsEntry({ title: "Park" });
    await updateDogsEntry(3, { title: "Yard" });
    await removeDogsEntry(3);

    expect(api.createDog).toHaveBeenCalledWith({ title: "Park" });
    expect(api.updateDog).toHaveBeenCalledWith(3, { title: "Yard" });
    expect(api.deleteDog).toHaveBeenCalledWith(3);
  });
});
