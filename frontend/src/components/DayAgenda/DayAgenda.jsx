import PropTypes from "prop-types";
import { useState } from "react";
import Card from "../Card";
import { formatClock } from "../TimePicker/TimePicker";
import { GapsToggle, Marker, MarkerRow } from "../ScheduleList/ScheduleList.styles";
import DayAgendaEntry from "./DayAgendaEntry";
import { Empty, GapBlock, Stack } from "./DayAgenda.styles";

const DAY_MINUTES = 24 * 60;
const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const parseMinutes = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

const timelineMinutes = (hhmm, wakeAt) => {
  const wake = parseMinutes(wakeAt);
  const t = parseMinutes(hhmm);
  if (t == null) return null;
  if (wake == null) return t;
  return t < wake ? t + DAY_MINUTES : t;
};

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const formatGapDuration = (mins) => {
  if (mins <= 0) return "";
  const hours = Math.floor(mins / 60);
  const minutes = mins % 60;
  if (hours && minutes) return `${hours}h ${minutes}m`;
  if (hours) return `${hours}h`;
  return `${minutes}m`;
};

/**
 * Unassigned stretches between wake → events → bed (or between events only).
 * Used when gap time is expanded on multi-day schedule cards.
 */
export const agendaGapSegments = (items, wakeAt = "", bedAt = "") => {
  const sorted = sortByStart(items || []);
  if (!sorted.length) return [];

  const anchor = VALID_TIME.test(wakeAt || "") ? wakeAt : sorted[0].starts_at;
  const segments = [];
  let cursor = VALID_TIME.test(wakeAt || "") ? timelineMinutes(wakeAt, anchor) : null;

  sorted.forEach((item) => {
    const start = timelineMinutes(item.starts_at, anchor);
    let end = item.ends_at ? timelineMinutes(item.ends_at, anchor) : start;
    if (start == null) return;
    if (end == null) end = start;
    if (end < start) end += DAY_MINUTES;
    if (end <= start) end = start + 30;

    if (cursor != null && start > cursor) {
      segments.push({
        key: `gap-before-${item.id}`,
        minutes: start - cursor,
        afterId: item.id
      });
    }
    cursor = cursor == null ? end : Math.max(cursor, end);
  });

  if (cursor != null && VALID_TIME.test(bedAt || "")) {
    let bed = timelineMinutes(bedAt, anchor);
    if (bed != null) {
      if (bed < cursor) bed += DAY_MINUTES;
      if (bed > cursor) {
        segments.push({
          key: "gap-before-bed",
          minutes: bed - cursor,
          afterId: null
        });
      }
    }
  }

  return segments.filter((segment) => segment.minutes > 0);
};

const DayAgenda = ({ title, items, onDelete, wakeAt = "", bedAt = "" }) => {
  const sorted = sortByStart(items);
  const empty = sorted.length === 0;
  const [gapsExpanded, setGapsExpanded] = useState(false);
  const gaps = gapsExpanded ? agendaGapSegments(sorted, wakeAt, bedAt) : [];
  const gapsByBefore = new Map(
    gaps.filter((gap) => gap.afterId != null).map((gap) => [gap.afterId, gap])
  );
  const trailingGap = gaps.find((gap) => gap.afterId == null);
  const showWake = VALID_TIME.test(wakeAt || "");

  return (
    <Card title={title} empty={empty}>
      <MarkerRow>
        <Marker>
          {showWake ? `${formatClock(wakeAt)} - Wake Up` : "Schedule"}
        </Marker>
        <GapsToggle
          type="button"
          aria-pressed={gapsExpanded}
          aria-label={gapsExpanded ? "hide gaps" : "show gaps"}
          onClick={() => setGapsExpanded((current) => !current)}
        >
          {gapsExpanded ? (
            <>
              hide gaps <span aria-hidden="true">▴</span>
            </>
          ) : (
            <>
              show gaps <span aria-hidden="true">▾</span>
            </>
          )}
        </GapsToggle>
      </MarkerRow>
      {empty ? (
        <Empty>Nothing scheduled.</Empty>
      ) : (
        <Stack>
          {sorted.map((item) => (
            <div key={item.id}>
              {gapsByBefore.has(item.id) ? (
                <GapBlock role="status">
                  {formatGapDuration(gapsByBefore.get(item.id).minutes)} unassigned
                </GapBlock>
              ) : null}
              <DayAgendaEntry item={item} onDelete={onDelete} />
            </div>
          ))}
          {trailingGap ? (
            <GapBlock role="status">
              {formatGapDuration(trailingGap.minutes)} unassigned
            </GapBlock>
          ) : null}
        </Stack>
      )}
      {VALID_TIME.test(bedAt || "") ? (
        <Marker>{`${formatClock(bedAt)} - Bed Time`}</Marker>
      ) : null}
    </Card>
  );
};

DayAgenda.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      starts_at: PropTypes.string.isRequired,
      ends_at: PropTypes.string,
      category: PropTypes.string,
      category_color: PropTypes.string
    })
  ).isRequired,
  onDelete: PropTypes.func.isRequired,
  wakeAt: PropTypes.string,
  bedAt: PropTypes.string
};

export default DayAgenda;
