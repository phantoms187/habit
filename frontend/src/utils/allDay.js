/** Sentinel times used by Google all-day import and Habit all-day creates. */
export const ALL_DAY_STARTS_AT = "00:01";
export const ALL_DAY_ENDS_AT = "23:58";

const parseMinutes = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

/** 12:00am–12:05am */
const NEAR_START_MAX = 5;
/** 11:55pm–11:59pm */
const NEAR_END_MIN = 23 * 60 + 55;

/**
 * All-day when times are missing, or the span sits on near-midnight bounds
 * such as 12:01 AM–11:58 PM.
 */
export const isAllDayEvent = (item) => {
  if (!item) return false;
  const startsAt = item.starts_at;
  const endsAt = item.ends_at;
  if (!startsAt && !endsAt) return true;
  const start = parseMinutes(startsAt);
  const end = parseMinutes(endsAt);
  if (start == null || end == null) return false;
  return start <= NEAR_START_MAX && end >= NEAR_END_MIN;
};

export const allDayScheduleTimes = () => ({
  starts_at: ALL_DAY_STARTS_AT,
  ends_at: ALL_DAY_ENDS_AT
});
