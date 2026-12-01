/** Fixed half-hour end-cap gaps before first / after last schedule item. */

export const DAY_MINUTES = 24 * 60;
export const HALF_HOUR = 30;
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

export const itemSpan = (item, wakeAt) => {
  const start = timelineMinutes(item.starts_at, wakeAt);
  if (start == null) return null;
  let end = item.ends_at ? timelineMinutes(item.ends_at, wakeAt) : start + HALF_HOUR;
  if (end == null) end = start + HALF_HOUR;
  if (end < start) end += DAY_MINUTES;
  if (end <= start) end = start + HALF_HOUR;
  return { start, end, id: item.id };
};

export const mergeRanges = (ranges) => {
  const sorted = [...(ranges || [])]
    .filter((range) => range && range.end > range.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const merged = [];
  sorted.forEach((range) => {
    const last = merged[merged.length - 1];
    if (!last || range.start > last.end) {
      merged.push({ start: range.start, end: range.end });
      return;
    }
    last.end = Math.max(last.end, range.end);
  });
  return merged;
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

/** Event spans + the two end-cap gaps only (no wake→bed filler). */
export const coveredRangesForSchedule = (items, wakeAt = "", bedAt = "") => {
  const anchor = VALID_TIME.test(wakeAt || "")
    ? wakeAt
    : items?.[0]?.starts_at || "";
  const spans = (items || []).map((item) => itemSpan(item, anchor)).filter(Boolean);
  const caps = buildEndCapGaps(items, wakeAt, bedAt);
  return mergeRanges([
    ...spans.map((span) => ({ start: span.start, end: span.end })),
    ...caps.map((gap) => ({ start: gap.start, end: gap.end }))
  ]);
};

/**
 * Map absolute timeline minutes onto a display axis that skips uncovered
 * mid-day / wake-to-bed filler (keeps only event + end-cap covered time).
 */
export const compressedOffsetMinutes = (absoluteMin, displayOrigin, covered) => {
  if (absoluteMin == null || displayOrigin == null) return 0;
  const endAt = Math.max(displayOrigin, absoluteMin);
  let compressed = 0;
  let cursor = displayOrigin;
  (covered || []).forEach((range) => {
    const start = Math.max(range.start, displayOrigin);
    const end = Math.min(range.end, endAt);
    if (end <= cursor) return;
    if (start > cursor) cursor = start;
    if (end > cursor) {
      compressed += end - cursor;
      cursor = end;
    }
  });
  return compressed;
};

export const overlapsCovered = (start, end, covered) =>
  (covered || []).some((range) => start < range.end && end > range.start);

/** Half-hour ticks that touch event or end-cap ranges only. */
export const visibleSlotsForCovered = (allSlots, wakeAt, covered) => {
  if (!allSlots?.length || !covered?.length) return [];
  return allSlots.filter((hhmm) => {
    const start = timelineMinutes(hhmm, wakeAt);
    if (start == null) return false;
    return overlapsCovered(start, start + HALF_HOUR, covered);
  });
};

export const endCapPlacementForSlot = (slotStart, endCaps) => {
  const cap = (endCaps || []).find(
    (gap) => slotStart < gap.end && slotStart + HALF_HOUR > gap.start
  );
  return cap?.placement || null;
};
