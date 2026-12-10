import { isLocalIsoDate, localIsoDate } from "../../utils/localDate";

/** YYYY-MM month key from a local YYYY-MM-DD (defaults to today). */
export const monthKeyFromIso = (isoDate) => {
  const iso = isoDate && isLocalIsoDate(isoDate) ? isoDate : localIsoDate();
  return iso.slice(0, 7);
};

/** True for a YYYY-MM month key string. */
export const isMonthKey = (value) => typeof value === "string" && /^\d{4}-\d{2}$/.test(value);

/**
 * If stored month differs from `currentMonthKey`, zero every entry count and
 * stamp the new month. Same-month payloads pass through unchanged.
 */
export const applyMonthReset = (payload, currentMonthKey) => {
  const entries = Array.isArray(payload?.entries) ? payload.entries : [];
  const month = isMonthKey(payload?.month) ? payload.month : null;
  if (month === currentMonthKey) {
    return { month: currentMonthKey, entries, didReset: false };
  }
  return {
    month: currentMonthKey,
    entries: entries.map((entry) => ({ ...entry, count: 0 })),
    didReset: true
  };
};

/** Increment a counter by 1 (non-finite values start from 0). */
export const incrementCount = (count) => {
  const n = Number.isFinite(count) ? count : 0;
  return n + 1;
};

/** Decrement a counter by 1, never below 0. */
export const decrementCount = (count) => {
  const n = Number.isFinite(count) ? count : 0;
  return Math.max(0, n - 1);
};
