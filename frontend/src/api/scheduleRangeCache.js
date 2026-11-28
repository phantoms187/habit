/**
 * In-memory cache for monthly/weekly schedule range fetches.
 * Keyed by Clerk user id + inclusive start/end YYYY-MM-DD.
 */

/** @type {Map<string, object[]>} */
const cache = new Map();

export const scheduleRangeKey = (userId, startDate, endDate) =>
  `${userId || "anon"}:${startDate}:${endDate}`;

export const getCachedScheduleRange = (userId, startDate, endDate) => {
  const hit = cache.get(scheduleRangeKey(userId, startDate, endDate));
  return hit ? hit.map((day) => ({ ...day })) : null;
};

export const setCachedScheduleRange = (userId, startDate, endDate, days) => {
  cache.set(
    scheduleRangeKey(userId, startDate, endDate),
    days.map((day) => ({ ...day }))
  );
};

/** Drop all ranges, or only those for a given user. */
export const invalidateScheduleRangeCache = (userId) => {
  if (userId == null || userId === "") {
    cache.clear();
    return;
  }
  const prefix = `${userId}:`;
  for (const key of [...cache.keys()]) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
};

/** Test helper — empty the cache. */
export const resetScheduleRangeCache = () => {
  cache.clear();
};
