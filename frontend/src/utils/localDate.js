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

/** Sunday of the local Sun–Sat week containing isoDate. */
export const startOfWeekSunday = (isoDate) => {
  const date = parseLocalIsoDate(isoDate);
  date.setDate(date.getDate() - date.getDay());
  return localIsoDate(date);
};

/** Saturday of the local Sun–Sat week containing isoDate. */
export const endOfWeekSaturday = (isoDate) => shiftLocalIsoDate(startOfWeekSunday(isoDate), 6);

/** Shift by whole weeks from the Sunday that anchors isoDate's week. */
export const shiftWeekSunday = (isoDate, weeks) =>
  shiftLocalIsoDate(startOfWeekSunday(isoDate), weeks * 7);

/**
 * ISO week number for labeling a Sun–Sat week (matches e.g. Week 48 for
 * Nov 22–28 2026 via the Monday inside that week).
 */
export const isoWeekNumber = (isoDate) => {
  const date = parseLocalIsoDate(isoDate);
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc - yearStart) / 86400000 + 1) / 7);
};

const dayOrdinal = (day) => {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) {
    return `${day}th`;
  }
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
};

/** e.g. "Sun, Nov 29th" */
const formatWeekBoundary = (isoDate) => {
  const date = parseLocalIsoDate(isoDate);
  const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
  const month = date.toLocaleDateString("en-US", { month: "short" });
  return `${weekday}, ${month} ${dayOrdinal(date.getDate())}`;
};

/** e.g. "Week 49: Sun, Nov 29th to Sat, Dec 5th, 2026" */
export const formatWeekRangeLabel = (isoDate) => {
  const start = startOfWeekSunday(isoDate);
  const end = endOfWeekSaturday(isoDate);
  const monday = shiftLocalIsoDate(start, 1);
  const week = isoWeekNumber(monday);
  const year = parseLocalIsoDate(end).getFullYear();
  return `Week ${week}: ${formatWeekBoundary(start)} to ${formatWeekBoundary(end)}, ${year}`;
};
