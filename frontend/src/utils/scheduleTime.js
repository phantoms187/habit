const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

/** True when the stored end clock is earlier than start, so it falls on the next day. */
export const endsOnNextDay = (startsAt, endsAt) => {
  if (!TIME_FORMAT.test(startsAt || "") || !TIME_FORMAT.test(endsAt || "")) return false;
  return endsAt < startsAt;
};

export const withNextDayLabel = (label, startsAt, endsAt) =>
  endsOnNextDay(startsAt, endsAt) ? `${label} (next day)` : label;
