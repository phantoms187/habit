const STORAGE_KEY = "habit.dogs";

const nextId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const readRaw = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const normalize = (item) => {
  if (!item || typeof item !== "object") return null;
  const title = typeof item.title === "string" ? item.title.trim() : "";
  if (!title) return null;
  return {
    id: item.id || nextId(),
    title
  };
};

/** Global (not per-day) dog activity titles — same localStorage pattern as Days until. */
export const loadDogsEntries = () =>
  readRaw()
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title));

export const saveDogsEntries = (entries) => {
  const payload = (entries || [])
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload;
};
