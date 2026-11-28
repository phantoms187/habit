import { fetchDay } from "./client";
import {
  getCachedScheduleRange,
  setCachedScheduleRange
} from "./scheduleRangeCache";

/**
 * Fetch day payloads for an ordered date list, caching by user + range.
 * @param {string | null | undefined} userId
 * @param {string[]} dates YYYY-MM-DD ascending
 * @param {{ force?: boolean }} [options]
 * @returns {Promise<object[]>}
 */
export const fetchScheduleRange = async (userId, dates, { force = false } = {}) => {
  if (!dates.length) {
    return [];
  }

  const startDate = dates[0];
  const endDate = dates[dates.length - 1];

  if (!force) {
    const cached = getCachedScheduleRange(userId, startDate, endDate);
    if (cached) {
      return cached;
    }
  }

  const payloads = await Promise.all(dates.map((date) => fetchDay(date)));
  const days = dates.map((date, index) => ({
    date,
    ...payloads[index]
  }));

  setCachedScheduleRange(userId, startDate, endDate, days);
  return days.map((day) => ({ ...day }));
};
