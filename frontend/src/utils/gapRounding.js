/** Fixed half-hour end-cap gaps before first / after last schedule item. */

export const DAY_MINUTES = 24 * 60;
export const HALF_HOUR = 30;
const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const parseMinutes = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

/** Absolute minutes on the wake→bed continuum (may exceed 1440 when overnight). */
export const timelineMinutes = (hhmm, wakeAt) => {
  const wake = parseMinutes(wakeAt);
  const t = parseMinutes(hhmm);
  if (t == null) return null;
  if (wake == null) return t;
  return t < wake ? t + DAY_MINUTES : t;
};

const itemSpan = (item, wakeAt) => {
  const start = timelineMinutes(item.starts_at, wakeAt);
  if (start == null) return null;
  let end = item.ends_at ? timelineMinutes(item.ends_at, wakeAt) : start + HALF_HOUR;
  if (end == null) end = start + HALF_HOUR;
  if (end < start) end += DAY_MINUTES;
  if (end <= start) end = start + HALF_HOUR;
  return { start, end, id: item.id };
};

/**
 * Fixed half-hour gap before the first item and after the last item only.
 * No mid-day gaps; no duration labels — callers render silent spacers.
 */
export const buildEndCapGaps = (items, wakeAt = "", bedAt = "") => {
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
  const first = spans[0];
  const last = spans[spans.length - 1];

  let beforeStart = first.start - HALF_HOUR;
  if (wake != null) beforeStart = Math.max(beforeStart, wake);
  if (beforeStart < first.start) {
    gaps.push({
      key: `gap-before-${first.id}`,
      start: beforeStart,
      end: first.start,
      placement: "before-first"
    });
  }

  let afterEnd = last.end + HALF_HOUR;
  if (bed != null) afterEnd = Math.min(afterEnd, bed);
  if (afterEnd > last.end) {
    gaps.push({
      key: `gap-after-${last.id}`,
      start: last.end,
      end: afterEnd,
      placement: "after-last"
    });
  }

  return gaps;
};
