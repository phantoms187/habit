import {
  createTimesThisMonthEntry,
  deleteTimesThisMonthEntry,
  fetchTimesThisMonthEntries,
  updateTimesThisMonthEntry
} from "../../api/client";
import { isMonthKey, monthKeyFromIso } from "./timesThisMonthMath";

const STORAGE_KEY = "habit.timesThisMonth";

const normalizeEntry = (item) => {
  if (!item || typeof item !== "object") return null;
  const title = typeof item.title === "string" ? item.title.trim() : "";
  if (!title) return null;
  const countRaw = Number(item.count);
  const count = Number.isFinite(countRaw) && countRaw >= 0 ? Math.floor(countRaw) : 0;
  return { id: item.id, title, count, month: item.month };
};

const normalizeEntries = (entries) =>
  (entries || [])
    .map(normalizeEntry)
    .filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title));

const readLegacy = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { month: null, entries: [] };
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return { month: null, entries: parsed };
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

const importLegacy = async (remote, currentMonth) => {
  if (remote.length > 0) return remote;
  const raw = readLegacy();
  const legacy = normalizeEntries(raw.entries);
  if (legacy.length === 0) return remote;
  const reset = raw.month && raw.month !== currentMonth;
  const created = [];
  for (const entry of legacy) {
    created.push(
      await createTimesThisMonthEntry(
        { title: entry.title, count: reset ? 0 : entry.count, month: currentMonth },
        currentMonth
      )
    );
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access failures after a successful import.
  }
  return created;
};

/**
 * Global (not per-day) times-this-month entries for the signed-in user.
 * The API zeros counters when the stored month differs from `forDate`'s month.
 */
export const loadTimesThisMonthEntries = async (forDate) => {
  const month = monthKeyFromIso(forDate);
  const remote = await fetchTimesThisMonthEntries(month);
  if (!Array.isArray(remote)) return [];
  return normalizeEntries(await importLegacy(remote, month));
};

export const createTimesThisMonth = (entry, forDate) => {
  const month = monthKeyFromIso(forDate);
  return createTimesThisMonthEntry(
    { title: entry.title, count: entry.count ?? 0, month },
    month
  );
};

export const updateTimesThisMonth = (id, entry, forDate) => {
  const month = monthKeyFromIso(forDate);
  const payload = {};
  if (entry.title !== undefined) payload.title = entry.title;
  if (entry.count !== undefined) payload.count = entry.count;
  payload.month = month;
  return updateTimesThisMonthEntry(id, payload, month);
};

export const removeTimesThisMonth = (id) => deleteTimesThisMonthEntry(id);

export const timesThisMonthApiStorage = {
  load: loadTimesThisMonthEntries,
  create: createTimesThisMonth,
  update: updateTimesThisMonth,
  remove: removeTimesThisMonth
};
