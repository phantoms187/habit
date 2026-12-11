import {
  createDaysUntilEntry,
  deleteDaysUntilEntry,
  fetchDaysUntilEntries,
  updateDaysUntilEntry
} from "../../api/client";
import { isLocalIsoDate } from "../../utils/localDate";

const STORAGE_KEY = "habit.daysUntil";

const normalize = (item) => {
  if (!item || typeof item !== "object") return null;
  const title = typeof item.title === "string" ? item.title.trim() : "";
  const date = typeof item.date === "string" ? item.date.trim() : "";
  if (!title || !isLocalIsoDate(date)) return null;
  return { id: item.id, title, date };
};

const sortEntries = (entries) =>
  (entries || [])
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));

const readLegacy = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const importLegacy = async (remote) => {
  if (remote.length > 0) return remote;
  const legacy = sortEntries(readLegacy());
  if (legacy.length === 0) return remote;
  const created = [];
  for (const entry of legacy) {
    created.push(await createDaysUntilEntry({ title: entry.title, date: entry.date }));
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access failures after a successful import.
  }
  return created;
};

/** Global (not per-day) countdown entries, stored for the signed-in user. */
export const loadDaysUntilEntries = async () => {
  const remote = await fetchDaysUntilEntries();
  if (!Array.isArray(remote)) return [];
  return sortEntries(await importLegacy(remote));
};

export const createDaysUntil = (entry) =>
  createDaysUntilEntry({ title: entry.title, date: entry.date });

export const updateDaysUntil = (id, entry) =>
  updateDaysUntilEntry(id, { title: entry.title, date: entry.date });

export const removeDaysUntil = (id) => deleteDaysUntilEntry(id);

export const daysUntilApiStorage = {
  load: loadDaysUntilEntries,
  create: createDaysUntil,
  update: updateDaysUntil,
  remove: removeDaysUntil
};
