/** Half-hour / hour edge rounding for unassigned schedule gaps. */

export const DAY_MINUTES = 24 * 60;
const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const parseMinutes = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

export const formatHHMM = (totalMinutes) => {
  const mins = ((totalMinutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hour = Math.floor(mins / 60);
  const minute = mins % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

/** Absolute minutes on the wake→bed continuum (may exceed 1440 when overnight). */
export const timelineMinutes = (hhmm, wakeAt) => {
  const wake = parseMinutes(wakeAt);
  const t = parseMinutes(hhmm);
  if (t == null) return null;
  if (wake == null) return t;
  return t < wake ? t + DAY_MINUTES : t;
};

/** Closest :00 / :30 mark strictly before `minutes`. */
export const exclusivePrevHalfHour = (minutes) => {
  if (minutes % 30 === 0) return minutes - 30;
  return minutes - (minutes % 30);
};

/** Next :00 hour mark strictly after `minutes` (on the hour → +60). */
export const nextHourAfter = (minutes) => {
  if (minutes % 60 === 0) return minutes + 60;
  return minutes + (60 - (minutes % 60));
};

/** Next :00 / :30 at or after `minutes`. */
export const ceilHalfHour = (minutes) => {
  if (minutes % 30 === 0) return minutes;
  return minutes + (30 - (minutes % 30));
};

export const formatGapDuration = (mins) => {
  if (mins <= 0) return "";
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
};

const itemSpan = (item, wakeAt) => {
  const start = timelineMinutes(item.starts_at, wakeAt);
  if (start == null) return null;
  let end = item.ends_at ? timelineMinutes(item.ends_at, wakeAt) : start + 30;
  if (end == null) end = start + 30;
  if (end < start) end += DAY_MINUTES;
  if (end <= start) end = start + 30;
  return { start, end, id: item.id };
};

/**
 * Round a raw open interval (rawStart → rawEnd) to half-hour / hour edges.
 *
 * Leading (before first item): start = closest :00/:30 BEFORE first item.
 * After an event: start snaps to the end mark (or up to next :00/:30); when the
 * event ends on :00 or :30 the gap runs until the next hour, then may extend to
 * the exclusive half-hour before the next item/bed.
 */
export const roundGapEdges = (rawStart, rawEnd, { afterEventEnd = false } = {}) => {
  if (rawStart == null || rawEnd == null || rawEnd <= rawStart) return null;

  let start;
  let end;

  if (!afterEventEnd) {
    start = exclusivePrevHalfHour(rawEnd);
    end = rawEnd;
  } else {
    start = rawStart % 30 === 0 ? rawStart : ceilHalfHour(rawStart);
    if (start >= rawEnd) return null;

    const beforeNext = exclusivePrevHalfHour(rawEnd);
    const endedOnMark = rawStart % 30 === 0;

    if (endedOnMark) {
      const untilHour = nextHourAfter(rawStart);
      if (beforeNext >= untilHour) {
        end = beforeNext;
      } else {
        end = Math.min(untilHour, rawEnd);
      }
    } else if (beforeNext > start) {
      end = beforeNext;
    } else {
      end = rawEnd;
    }
  }

  if (end <= start) return null;
  return { start, end };
};

/**
 * Build rounded unassigned gaps for a day: leading → between events → trailing to bed.
 */
export const buildRoundedGaps = (items, wakeAt = "", bedAt = "") => {
  const sorted = [...(items || [])].sort((a, b) =>
    String(a.starts_at).localeCompare(String(b.starts_at))
  );
  if (!sorted.length) return [];

  const anchor = VALID_TIME.test(wakeAt || "") ? wakeAt : sorted[0].starts_at;
  const wake = VALID_TIME.test(wakeAt || "") ? timelineMinutes(wakeAt, anchor) : null;
  const bed = VALID_TIME.test(bedAt || "") ? timelineMinutes(bedAt, anchor) : null;
  const spans = sorted.map((item) => itemSpan(item, anchor)).filter(Boolean);
  if (!spans.length) return [];

  const gaps = [];

  const leading = roundGapEdges(wake ?? exclusivePrevHalfHour(spans[0].start), spans[0].start, {
    afterEventEnd: false
  });
  if (leading) {
    let { start, end } = leading;
    if (wake != null) start = Math.max(start, wake);
    if (end > start) {
      gaps.push({
        key: `gap-before-${spans[0].id}`,
        start,
        end,
        minutes: end - start,
        afterId: spans[0].id
      });
    }
  }

  for (let i = 0; i < spans.length - 1; i += 1) {
    const rounded = roundGapEdges(spans[i].end, spans[i + 1].start, { afterEventEnd: true });
    if (!rounded) continue;
    gaps.push({
      key: `gap-after-${spans[i].id}`,
      start: rounded.start,
      end: rounded.end,
      minutes: rounded.end - rounded.start,
      afterId: spans[i + 1].id
    });
  }

  if (bed != null) {
    const last = spans[spans.length - 1];
    const rounded = roundGapEdges(last.end, bed, { afterEventEnd: true });
    if (rounded && rounded.end > rounded.start) {
      gaps.push({
        key: "gap-before-bed",
        start: rounded.start,
        end: rounded.end,
        minutes: rounded.end - rounded.start,
        afterId: null
      });
    }
  }

  return gaps;
};
