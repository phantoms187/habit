import { isLocalIsoDate } from "../../utils/localDate";

const STORAGE_KEY = "habit.daysUntil";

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
  const date = typeof item.date === "string" ? item.date.trim() : "";
  if (!title || !isLocalIsoDate(date)) return null;
  return {
    id: item.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    date
  };
};

/** Global (not per-day) countdown entries — same localStorage pattern as Recordings. */
export const loadDaysUntilEntries = () =>
  readRaw()
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));

export const saveDaysUntilEntries = (entries) => {
  const payload = (entries || [])
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload;
};
