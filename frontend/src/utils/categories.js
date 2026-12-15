/**
 * Shared Habit category presets + pastel fills used by agenda items and tasks.
 * Keep Android HabitCategories in sync with these values.
 */

export const PRESET_CATEGORIES = ["work", "dogs", "music", "health", "growth"];

export const DEFAULT_CUSTOM_COLOR = "#D6D6D6";

/*
 * Locked permanent fills:
 * - dogs = 30% darker than prior auburn #9E5436 →#6be0db (white text)
 * - music = former "lightest" pumpkin shade#00d8d8
 */
export const CATEGORY_FILLS = {
  work: "#EEC4D6",
  dogs: "#6be0db",
  music: "#F0C080",
  health: "#F0E4A8",
  growth: "#B8DCB0"
};

/** Deeper cousins of chip pastels — entry row tint only. */
export const CATEGORY_DEEP_FILLS = {
  work: "#D992B0",
  dogs: "#6be0db",
  music: "#EBA85F",
  health: "#D4C86A",
  growth: "#8FC48A"
};

export const categoryFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_FILLS[name] || "#DECDB8";
};

export const categoryDeepFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_DEEP_FILLS[name] || "#C4B090";
};

/** Prefer explicit hex (custom tags + Google classic palette); else custom default. */
export const entryTint = (item) => {
  if (!item) return "";
  if (item.category_color) return item.category_color;
  if (!item.category) return "";
  const isPreset = PRESET_CATEGORIES.includes(item.category);
  if (!isPreset) return DEFAULT_CUSTOM_COLOR;
  return "";
};
