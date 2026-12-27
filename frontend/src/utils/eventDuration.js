const DAY_MINUTES = 24 * 60;
const TIME_FORMAT = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const DURATION_PRESETS = [15, 30, 45, 60, 90, 120, 180, 240];

export const DURATION_ERROR = "Enter a duration under 24 hours, like 30 min or 1 hr.";

export const hasDuration = (value) => Boolean(String(value ?? "").trim());

const HOURS = "(?:h|hr|hrs|hour|hours)";
const MINUTES = "(?:m|min|mins|minute|minutes)";
const HOURS_AND_MINUTES = new RegExp(
  `^(\\d+(?:\\.\\d+)?|\\.\\d+)\\s*${HOURS}\\.?(?:\\s*(?:and\\s*)?(\\d+)\\s*(?:${MINUTES}\\.?)?)?$`
);
const ONLY_MINUTES = new RegExp(`^(\\d+)\\s*(?:${MINUTES}\\.?)?$`);

/** Parse "45", "45 min", "1 hr", "1.5h" or "1h 30m" into minutes; null when invalid. */
export const parseDuration = (value) => {
  const text = String(value ?? "").trim().toLowerCase();
  if (!text) return null;

  let minutes = null;
  const hoursMatch = HOURS_AND_MINUTES.exec(text);
  const minutesMatch = ONLY_MINUTES.exec(text);
  if (hoursMatch) {
    minutes = Math.round(Number(hoursMatch[1]) * 60) + Number(hoursMatch[2] || 0);
  } else if (minutesMatch) {
    minutes = Number(minutesMatch[1]);
  }

  return minutes != null && minutes > 0 && minutes < DAY_MINUTES ? minutes : null;
};

export const formatDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} hr` : "", rest ? `${rest} min` : ""].filter(Boolean).join(" ");
};

/** End clock for a start clock plus a duration, wrapping past midnight. */
export const endTimeFromDuration = (start, duration) => {
  const match = TIME_FORMAT.exec(start || "");
  const minutes = parseDuration(duration);
  if (!match || minutes == null) return null;
  const total = (Number(match[1]) * 60 + Number(match[2]) + minutes) % DAY_MINUTES;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
};

/** The end time an event form will save: duration wins over the manual end. */
export const effectiveEndTime = (start, end, duration) =>
  endTimeFromDuration(start, duration) ?? end;

export const isInvalidDuration = (value) => hasDuration(value) && parseDuration(value) == null;
