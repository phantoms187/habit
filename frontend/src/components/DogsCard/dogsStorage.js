import { createDog, deleteDog, fetchDogs, updateDog } from "../../api/client";

const STORAGE_KEY = "habit.dogs";

const normalize = (item) => {
  if (!item || typeof item !== "object") return null;
  const title = typeof item.title === "string" ? item.title.trim() : "";
  if (!title) return null;
  return { id: item.id, title };
};

const sortEntries = (entries) =>
  (entries || [])
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => a.title.localeCompare(b.title));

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
    created.push(await createDog({ title: entry.title }));
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access failures after a successful import.
  }
  return created;
};

/** Global (not per-day) dog activity titles, stored for the signed-in user. */
export const loadDogsEntries = async () => {
  const remote = await fetchDogs();
  if (!Array.isArray(remote)) return [];
  return sortEntries(await importLegacy(remote));
};

export const createDogsEntry = (entry) => createDog({ title: entry.title });

export const updateDogsEntry = (id, entry) => updateDog(id, { title: entry.title });

export const removeDogsEntry = (id) => deleteDog(id);

export const dogsApiStorage = {
  load: loadDogsEntries,
  create: createDogsEntry,
  update: updateDogsEntry,
  remove: removeDogsEntry
};
