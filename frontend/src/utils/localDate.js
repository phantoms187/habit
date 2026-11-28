/**
 * Calendar dates as YYYY-MM-DD in the browser's local timezone
 * (not UTC / toISOString — that jumps ahead for US evenings).
 */

export const localIsoDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/** Parse YYYY-MM-DD as local midnight (avoids UTC parse of bare ISO dates). */
export const parseLocalIsoDate = (isoDate) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const shiftLocalIsoDate = (isoDate, amount) => {
  const next = parseLocalIsoDate(isoDate);
  next.setDate(next.getDate() + amount);
  return localIsoDate(next);
};

export const formatLocalIsoDate = (isoDate, options) =>
  parseLocalIsoDate(isoDate).toLocaleDateString(undefined, options);
