import { applyMonthReset, isMonthKey, monthKeyFromIso } from "./timesThisMonthMath";

const STORAGE_KEY = "habit.timesThisMonth";

const nextId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const readRaw = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { month: null, entries: [] };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return { month: null, entries: parsed };
    }
    if (parsed && typeof parsed === "object") {
      return {
        month: isMonthKey(parsed.month) ? parsed.month : null,
        entries: Array.isArray(parsed.entries) ? parsed.entries : []
      };
    }
    return { month: null, entries: [] };
  } catch {
    return { month: null, entries: [] };
  }
};

const normalizeEntry = (item) => {
  if (!item || typeof item !== "object") return null;
  const title = typeof item.title === "string" ? item.title.trim() : "";
  if (!title) return null;
  const countRaw = Number(item.count);
  const count = Number.isFinite(countRaw) && countRaw >= 0 ? Math.floor(countRaw) : 0;
  return {
    id: item.id || nextId(),
    title,
    count
  };
};

const normalizeEntries = (entries) =>
  (entries || [])
    .map(normalizeEntry)
    .filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title));

const writePayload = (month, entries) => {
  const payload = { month, entries: normalizeEntries(entries) };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload.entries;
};

/**
 * Global (not per-day) times-this-month entries — same localStorage pattern as Days until.
 * Resets all counters to 0 when the stored month key differs from `forDate`'s month.
 */
export const loadTimesThisMonthEntries = (forDate) => {
  const currentMonth = monthKeyFromIso(forDate);
  const raw = readRaw();
  const { month, entries, didReset } = applyMonthReset(
    { month: raw.month, entries: normalizeEntries(raw.entries) },
    currentMonth
  );
  if (didReset || raw.month !== month) {
    return writePayload(month, entries);
  }
  return entries;
};

export const saveTimesThisMonthEntries = (entries, forDate) => {
  const currentMonth = monthKeyFromIso(forDate);
  return writePayload(currentMonth, entries);
};
