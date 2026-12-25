/** Fixed half-hour end-cap gaps before first / after last schedule item. */

export const DAY_MINUTES = 24 * 60;
export const HALF_HOUR = 30;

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

export const timelineMinutes = (hhmm) => parseMinutes(hhmm);

export const itemSpan = (item) => {
  const start = timelineMinutes(item.starts_at);
  if (start == null) return null;
  let end = item.ends_at ? timelineMinutes(item.ends_at) : start + HALF_HOUR;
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
export const buildEndCapGaps = (items) => {
  const sorted = [...(items || [])].sort((a, b) =>
    String(a.starts_at).localeCompare(String(b.starts_at))
  );
  if (!sorted.length) return [];

  const spans = sorted.map((item) => itemSpan(item)).filter(Boolean);
  if (!spans.length) return [];

  const gaps = [];
  const first = spans[0];
  const last = spans[spans.length - 1];

  const beforeStart = Math.max(0, first.start - HALF_HOUR);
  if (beforeStart < first.start) {
    gaps.push({
      key: `gap-before-${first.id}`,
      start: beforeStart,
      end: first.start,
      placement: "before-first"
    });
  }

  const afterEnd = Math.min(DAY_MINUTES, last.end + HALF_HOUR);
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

/** Event spans + the two end-cap gaps only (no mid-day filler). */
export const coveredRangesForSchedule = (items) => {
  const spans = (items || []).map((item) => itemSpan(item)).filter(Boolean);
  const caps = buildEndCapGaps(items);
  return mergeRanges([
    ...spans.map((span) => ({ start: span.start, end: span.end })),
    ...caps.map((gap) => ({ start: gap.start, end: gap.end }))
  ]);
};

/**
 * Map absolute timeline minutes onto a display axis that skips uncovered
 * mid-day filler (keeps only event + end-cap covered time).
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
export const visibleSlotsForCovered = (allSlots, covered) => {
  if (!allSlots?.length || !covered?.length) return [];
  return allSlots.filter((hhmm) => {
    const start = timelineMinutes(hhmm);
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
