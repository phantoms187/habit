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

/** True for a calendar YYYY-MM-DD string (does not check calendar validity). */
export const isLocalIsoDate = (value) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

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

/** Seven YYYY-MM-DD dates Sun→Sat for the week containing isoDate. */
export const daysOfWeekSunday = (isoDate) => {
  const start = startOfWeekSunday(isoDate);
  return Array.from({ length: 7 }, (_, index) => shiftLocalIsoDate(start, index));
};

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

/** Ordinal suffix only: st | nd | rd | th */
export const dayOrdinalSuffix = (day) => {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) {
    return "th";
  }
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
};

const weekBoundaryParts = (isoDate) => {
  const date = parseLocalIsoDate(isoDate);
  return {
    weekday: date.toLocaleDateString("en-US", { weekday: "short" }),
    month: date.toLocaleDateString("en-US", { month: "short" }),
    day: date.getDate(),
    suffix: dayOrdinalSuffix(date.getDate())
  };
};

/** Structured parts for rendering superscript ordinals. */
export const weekRangeLabelParts = (isoDate) => {
  const startIso = startOfWeekSunday(isoDate);
  const endIso = endOfWeekSaturday(isoDate);
  const monday = shiftLocalIsoDate(startIso, 1);
  return {
    week: isoWeekNumber(monday),
    year: parseLocalIsoDate(endIso).getFullYear(),
    start: weekBoundaryParts(startIso),
    end: weekBoundaryParts(endIso)
  };
};

/** e.g. "Week 49: Sun, Nov 29th - Sat, Dec 5th, 2026" (plain-text ordinals). */
export const formatWeekRangeLabel = (isoDate) => {
  const { week, year, start, end } = weekRangeLabelParts(isoDate);
  return `Week ${week}: ${start.weekday}, ${start.month} ${start.day}${start.suffix} - ${end.weekday}, ${end.month} ${end.day}${end.suffix}, ${year}`;
};

/** First day of the local calendar month containing isoDate. */
export const startOfMonth = (isoDate) => {
  const date = parseLocalIsoDate(isoDate);
  return localIsoDate(new Date(date.getFullYear(), date.getMonth(), 1));
};

/** Last day of the local calendar month containing isoDate. */
export const endOfMonth = (isoDate) => {
  const date = parseLocalIsoDate(isoDate);
  return localIsoDate(new Date(date.getFullYear(), date.getMonth() + 1, 0));
};

/** Shift by whole months from the 1st of isoDate's month. */
export const shiftMonth = (isoDate, months) => {
  const date = parseLocalIsoDate(startOfMonth(isoDate));
  date.setMonth(date.getMonth() + months);
  return localIsoDate(date);
};

/**
 * Sun–Sat calendar grid covering the month of isoDate (leading/trailing
 * days from adjacent months so every week is complete).
 */
export const daysOfMonthGrid = (isoDate) => {
  const gridStart = startOfWeekSunday(startOfMonth(isoDate));
  const gridEnd = endOfWeekSaturday(endOfMonth(isoDate));
  const days = [];
  let cursor = gridStart;
  while (cursor <= gridEnd) {
    days.push(cursor);
    cursor = shiftLocalIsoDate(cursor, 1);
  }
  return days;
};

/** YYYY-MM-DD dates that fall inside the month of isoDate (no padding). */
export const daysOfMonth = (isoDate) => {
  const start = startOfMonth(isoDate);
  const end = endOfMonth(isoDate);
  const days = [];
  let cursor = start;
  while (cursor <= end) {
    days.push(cursor);
    cursor = shiftLocalIsoDate(cursor, 1);
  }
  return days;
};

/** e.g. "Nov 2026" (en-US abbreviated month, matching week-range labels). */
export const formatMonthLabel = (isoDate) =>
  parseLocalIsoDate(startOfMonth(isoDate)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric"
  });

/** True when isoDate falls in the same local calendar month as monthIso. */
export const isSameMonth = (isoDate, monthIso) => startOfMonth(isoDate) === startOfMonth(monthIso);
