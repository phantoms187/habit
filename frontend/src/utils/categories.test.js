import {
  CATEGORY_FILLS,
  DEFAULT_CUSTOM_COLOR,
  PRESET_CATEGORIES,
  categoryDeepFill,
  categoryFill,
  entryTint
} from "./categories";

describe("categories", () => {
  it("exposes the agenda preset set", () => {
    expect(PRESET_CATEGORIES).toEqual(["work", "dogs", "music", "health", "growth"]);
  });

  it("uses the locked pastel fills for presets", () => {
    expect(categoryFill("work")).toBe(CATEGORY_FILLS.work);
    expect(categoryFill("dogs")).toBe("#6be0db");
    expect(categoryDeepFill("music")).toBe("#EBA85F");
  });

  it("prefers custom hex over preset fills", () => {
    expect(categoryFill("work", "#112233")).toBe("#112233");
    expect(entryTint({ category: "work", category_color: "#ABCDEF" })).toBe("#ABCDEF");
    expect(entryTint({ category: "errands" })).toBe(DEFAULT_CUSTOM_COLOR);
    expect(entryTint({ category: "health" })).toBe("");
  });
});
