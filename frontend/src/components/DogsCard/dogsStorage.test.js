import { loadDogsEntries, saveDogsEntries } from "./dogsStorage";

describe("dogsStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists entries under habit.dogs", () => {
    const saved = saveDogsEntries([
      { id: "1", title: "Morning walk" },
      { id: "2", title: "  Fetch  " }
    ]);

    expect(saved).toEqual([
      { id: "2", title: "Fetch" },
      { id: "1", title: "Morning walk" }
    ]);
    const raw = JSON.parse(window.localStorage.getItem("habit.dogs"));
    expect(raw).toEqual(saved);
    expect(loadDogsEntries()).toEqual(saved);
  });

  it("drops blank titles and repairs missing ids", () => {
    window.localStorage.setItem(
      "habit.dogs",
      JSON.stringify([{ title: "Sit" }, { id: "x", title: "   " }, null])
    );

    const loaded = loadDogsEntries();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].title).toBe("Sit");
    expect(loaded[0].id).toBeTruthy();
  });
});
