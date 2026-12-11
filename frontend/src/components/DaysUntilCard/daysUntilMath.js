import { parseLocalIsoDate } from "../../utils/localDate";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Signed calendar-day distance from `fromIso` to `toIso` (past dates go negative). */
export const calendarDaysUntil = (fromIso, toIso) => {
  const from = parseLocalIsoDate(fromIso);
  const to = parseLocalIsoDate(toIso);
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
};

/** Display line trip. specified: "Title — N days until" (N may be negative). */
export const formatDaysUntilLine = (title, days) => `${title} — ${days} days until`;
