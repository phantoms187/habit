import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import TimePicker, { formatClock } from "../TimePicker/TimePicker";
import {
  AddEvent,
  CategoryField,
  CategoryOption,
  CategoryOptions,
  CategoryTag,
  ColorPicker,
  CustomCategoryRow,
  BoundsPrompt,
  DayGrid,
  Empty,
  Entry,
  EntryChrome,
  EntryMeta,
  EntryTime,
  EventDescription,
  AddAction,
  AddLabel,
  AddToggleWrap,
  CloseLabel,
  FieldLabel,
  TitleField,
  TitleRow,
  TimeRow,
  GridLane,
  GridRow,
  HourRail,
  GapsToggle,
  Marker,
  MarkerRow,
  MiniActions,
  OverflowFlag,
  Panel,
  Popover,
  SlotTime,
  TitleToggle,
  Timeline
} from "./ScheduleList.styles";

/** Half-hour row height — keep in sync with DayGrid --slot-h. */
const SLOT_REM = 2.75;
/* Minimal lane insets so side-by-side bubbles stay as wide as possible */
const LANE_PAD_REM = 0;
const COL_GAP_REM = 0.08;
/** Hard cap — more than this overlapping at once needs a human call. */
export const MAX_OVERLAP_COLS = 6;

const maxConcurrentIn = (cluster) => {
  const edges = [];
  cluster.forEach((ev) => {
    edges.push({ t: ev.start, d: 1 }, { t: ev.end, d: -1 });
  });
  edges.sort((a, b) => a.t - b.t || a.d - b.d);
  let cur = 0;
  let max = 0;
  edges.forEach((e) => {
    cur += e.d;
    if (cur > max) max = cur;
  });
  return Math.max(1, max);
};

/** Shortest duration first, then start, then id — yields Pro→Donnie→Mia. */
const byPackOrder = (a, b) =>
  a.end - a.start - (b.end - b.start) ||
  a.start - b.start ||
  String(a.id).localeCompare(String(b.id));

/**
 * General overlap packing (no event-name special cases):
 * - Connected overlap clusters share a column strip.
 * - Within a cluster each event gets its own column (no hole-reuse),
 *   ordered shortest→longest so Pro=1, Donnie=2, Mia=3.
 * - Cap at MAX_OVERLAP_COLS; if peak concurrent or cluster width exceeds
 *   that, set overflow and ask trip. — do not invent a 7th+ lane strategy.
 */
export const layoutDayBlocks = (blocks) => {
  const sorted = [...blocks].sort(
    (a, b) => a.start - b.start || a.end - b.end || String(a.id).localeCompare(String(b.id))
  );
  const layout = new Map();
  let overflow = false;
  let cluster = [];
  let clusterEnd = -Infinity;

  const flush = () => {
    if (!cluster.length) return;
    const peak = maxConcurrentIn(cluster);
    if (peak > MAX_OVERLAP_COLS || cluster.length > MAX_OVERLAP_COLS) {
      overflow = true;
    }
    const ordered = cluster.slice().sort(byPackOrder);
    const cols = Math.max(1, Math.min(MAX_OVERLAP_COLS, ordered.length));
    ordered.forEach((ev, i) => {
      layout.set(ev.id, { col: Math.min(i, MAX_OVERLAP_COLS - 1), cols });
    });
    cluster = [];
    clusterEnd = -Infinity;
  };

  sorted.forEach((ev) => {
    if (cluster.length && ev.start >= clusterEnd) flush();
    cluster.push(ev);
    clusterEnd = Math.max(clusterEnd, ev.end);
  });
  flush();
  return { layout, overflow };
};

const PRESET_CATEGORIES = ["work", "dogs", "music", "health", "growth"];
const DEFAULT_CUSTOM_COLOR = "#D6D6D6";
const DAY_MINUTES = 24 * 60;

const parseMinutes = (value) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value || "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

const formatHHMM = (totalMinutes) => {
  const mins = ((totalMinutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hour = Math.floor(mins / 60);
  const minute = mins % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

/**
 * Clock :00/:30 ticks from wake through bed (excluding bed).
 * If wake is already on a half-hour, include that tick so 7:00 events
 * land on the 7:00 line (not shifted later by starting at 7:30).
 */
export const halfHourSlots = (wakeAt, bedAt) => {
  const wake = parseMinutes(wakeAt);
  const bed = parseMinutes(bedAt);
  if (wake == null || bed == null) return [];
  const end = bed <= wake ? bed + DAY_MINUTES : bed;
  let t = wake;
  const rem = t % 30;
  if (rem !== 0) t += 30 - rem;
  const slots = [];
  for (; t < end; t += 30) {
    slots.push(formatHHMM(t));
  }
  return slots;
};

/**
 * Merged [start, end) minute ranges covered by scheduled blocks.
 * Used to hide unassigned gap time when the schedule is minimized.
 */
export const coveredMinuteRanges = (blockRanges) => {
  const sorted = [...(blockRanges || [])]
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

const overlapsCovered = (start, end, covered) =>
  covered.some((range) => start < range.end && end > range.start);

/** Half-hour ticks kept when gaps are minimized (only slots that touch events). */
export const visibleHalfHourSlots = (slots, wakeAt, blockRanges, gapsExpanded) => {
  if (gapsExpanded || !slots.length) return slots;
  const covered = coveredMinuteRanges(blockRanges);
  if (!covered.length) return [];
  return slots.filter((hhmm) => {
    const start = timelineMinutes(hhmm, wakeAt);
    if (start == null) return false;
    return overlapsCovered(start, start + 30, covered);
  });
};

/**
 * Map an absolute timeline minute onto the visible (possibly gap-collapsed) axis.
 * Expanded: identity from gridOrigin. Minimized: skip uncovered gap durations.
 */
export const compressedOffsetMinutes = (absoluteMin, gridOrigin, covered, gapsExpanded) => {
  if (absoluteMin == null || gridOrigin == null) return 0;
  const fromOrigin = Math.max(0, absoluteMin - gridOrigin);
  if (gapsExpanded) return fromOrigin;
  let compressed = 0;
  let cursor = gridOrigin;
  const endAt = gridOrigin + fromOrigin;
  covered.forEach((range) => {
    const start = Math.max(range.start, gridOrigin);
    const end = Math.min(range.end, endAt);
    if (end <= cursor) return;
    if (start > cursor) {
      /* Skip the gap before this covered range. */
      cursor = start;
    }
    if (end > cursor) {
      compressed += end - cursor;
      cursor = end;
    }
  });
  return compressed;
};

/** Whole-hour grid labels only (9am, 10am…) — half-hour ticks stay unlabeled. */
export const isHourLabel = (hhmm) => {
  const mins = parseMinutes(hhmm);
  return mins != null && mins % 60 === 0;
};

const formatHourLabel = (hhmm) => {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm || "");
  if (!match) return hhmm;
  const hour24 = Number(match[1]);
  const suffix = hour24 >= 12 ? "pm" : "am";
  return `${hour24 % 12 || 12}${suffix}`;
};

/** Absolute minutes on the wake→bed continuum (may exceed 1440 when overnight). */
const timelineMinutes = (hhmm, wakeAt) => {
  const wake = parseMinutes(wakeAt);
  const t = parseMinutes(hhmm);
  if (wake == null || t == null) return null;
  return t < wake ? t + DAY_MINUTES : t;
};

/** Minutes from grid origin → event start (0 = flush with that clock line). */
export const eventOffsetMinutes = (startsAt, wakeAt, gridOriginHhmm) => {
  const start = timelineMinutes(startsAt, wakeAt);
  const origin = timelineMinutes(gridOriginHhmm, wakeAt);
  if (start == null || origin == null) return null;
  return Math.max(0, start - origin);
};

/**
 * Hide a whole-hour grid label when an event starts there, ends there
 * (including “ends on that next hour”), or spans across it.
 */
export const hourLabelBlockedByEvents = (hhmm, items, wakeAt) => {
  if (!isHourLabel(hhmm)) return true;
  const hourAt = timelineMinutes(hhmm, wakeAt);
  if (hourAt == null) return true;

  return (items || []).some((item) => {
    const start = timelineMinutes(item.starts_at, wakeAt);
    if (start == null) return false;
    let end = item.ends_at ? timelineMinutes(item.ends_at, wakeAt) : start;
    if (end == null) end = start;
    if (end < start) end += DAY_MINUTES;
    return hourAt >= start && hourAt <= end;
  });
};

const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const boundsReady = (wakeAt, bedAt) =>
  VALID_TIME.test(wakeAt || "") && VALID_TIME.test(bedAt || "");

/** Event start (and optional end) must sit strictly inside wake→bed. */
export const eventWithinBounds = (startsAt, endsAt, wakeAt, bedAt) => {
  if (!boundsReady(wakeAt, bedAt)) return false;
  const wake = parseMinutes(wakeAt);
  const bed = parseMinutes(bedAt);
  const endBound = bed <= wake ? bed + DAY_MINUTES : bed;
  const start = timelineMinutes(startsAt, wakeAt);
  if (start == null || start <= wake || start >= endBound) return false;
  if (!endsAt) return true;
  let end = timelineMinutes(endsAt, wakeAt);
  if (end == null) return false;
  if (end < start) end += DAY_MINUTES;
  return end >= start && end <= endBound;
};

const ClockTime = ({ label, suffix, value, onChange }) => (
  <TimePicker label={label} value={value} onChange={onChange} variant="inline" suffix={suffix} />
);

ClockTime.propTypes = {
  label: PropTypes.string.isRequired,
  suffix: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired
};

const emptyEvent = {
  eventTitle: "",
  eventStart: "",
  eventEnd: "",
  eventDescription: "",
  category: "",
  customCategory: "",
  customColor: DEFAULT_CUSTOM_COLOR,
  customOpen: false
};

const formSnapshot = (form) =>
  JSON.stringify({
    eventTitle: form.eventTitle.trim(),
    eventStart: form.eventStart || "",
    eventEnd: form.eventEnd || "",
    eventDescription: form.eventDescription.trim(),
    category: form.customOpen ? form.customCategory.trim() : form.category || "",
    customColor: form.customOpen ? (form.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase() : "",
    customOpen: Boolean(form.customOpen)
  });

const ScheduleList = ({
  items,
  onAdd,
  onUpdate,
  onDelete,
  wakeAt = "",
  bedAt = "",
  onWakeChange = () => {},
  onBedChange = () => {}
}) => {
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [formBaseline, setFormBaseline] = useState(() => formSnapshot(emptyEvent));
  const [editingId, setEditingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
  /** Default minimized: unassigned gap rows stay collapsed until expanded. */
  const [gapsExpanded, setGapsExpanded] = useState(false);
  const openEntryRef = useRef(null);
  const formRef = useRef(null);
  const formDirty = formSnapshot(eventForm) !== formBaseline;
  const { requestDelete, dialog: deleteDialog } = useConfirmDelete();

  useEffect(() => {
    if (openId == null) return undefined;
    const closeOnClickAway = (event) => {
      if (openEntryRef.current && !openEntryRef.current.contains(event.target)) {
        setOpenId(null);
      }
    };
    document.addEventListener("mousedown", closeOnClickAway);
    return () => document.removeEventListener("mousedown", closeOnClickAway);
  }, [openId]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setEventForm((current) => ({ ...current, [name]: value }));
  };

  const selectedCategory = eventForm.customOpen
    ? eventForm.customCategory.trim()
    : eventForm.category;

  const selectPreset = (category) => {
    setEventForm((current) => ({
      ...current,
      category,
      customOpen: false,
      customCategory: "",
      customColor: DEFAULT_CUSTOM_COLOR
    }));
  };

  const openCustom = () => {
    setEventForm((current) => ({
      ...current,
      category: "",
      customOpen: true,
      customColor: current.customColor || DEFAULT_CUSTOM_COLOR
    }));
  };

  const startEdit = (item) => {
    const isPreset = PRESET_CATEGORIES.includes(item.category);
    const isCustom = Boolean(item.category && !isPreset);
    const nextForm = {
      eventTitle: item.title || "",
      eventStart: item.starts_at || "",
      eventEnd: item.ends_at || "",
      eventDescription: item.description || "",
      category: isPreset ? item.category : "",
      customCategory: isCustom ? item.category : "",
      customColor: isCustom ? item.category_color || DEFAULT_CUSTOM_COLOR : DEFAULT_CUSTOM_COLOR,
      customOpen: isCustom
    };
    setEditingId(item.id);
    setOpenId(null);
    setFormOpen(true);
    setEventForm(nextForm);
    setFormBaseline(formSnapshot(nextForm));
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector("#event-title")?.focus();
    });
  };

  const wakeBedReady = boundsReady(wakeAt, bedAt);

  const closeEventForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormError("");
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    if (!wakeBedReady) {
      setFormError("Set wake-up and bedtime before adding events.");
      return;
    }
    if (!eventForm.eventTitle.trim()) {
      setFormError("Add an event title.");
      return;
    }
    if (!eventForm.eventStart) {
      setFormError("Pick or type a start time.");
      return;
    }
    if (!eventWithinBounds(eventForm.eventStart, eventForm.eventEnd || null, wakeAt, bedAt)) {
      setFormError("Event must fall between wake-up and bedtime.");
      return;
    }
    const isCustom = Boolean(eventForm.customOpen && selectedCategory);
    const payload = {
      title: eventForm.eventTitle.trim(),
      starts_at: eventForm.eventStart,
      ends_at: eventForm.eventEnd || null,
      description: eventForm.eventDescription.trim(),
      category: selectedCategory || null,
      category_color: isCustom
        ? (eventForm.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase()
        : null
    };
    if (editingId != null) {
      onUpdate?.(editingId, payload);
      setEditingId(null);
    } else {
      onAdd(payload);
    }
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
    setFormError("");
    setFormOpen(false);
  };

  const entryTint = (item) => {
    // Explicit hex wins (custom tags + Google Calendar classic backgrounds).
    if (item.category_color) return item.category_color;
    if (!item.category) return "";
    const isPreset = PRESET_CATEGORIES.includes(item.category);
    if (!isPreset) return DEFAULT_CUSTOM_COLOR;
    return "";
  };

  const allSlots = halfHourSlots(wakeAt, bedAt);
  const gridOrigin = allSlots.length ? timelineMinutes(allSlots[0], wakeAt) : null;
  const gridEnd =
    allSlots.length && gridOrigin != null ? gridOrigin + allSlots.length * 30 : null;

  const blockRanges = (() => {
    if (gridOrigin == null || gridEnd == null) return [];
    return items
      .map((item) => {
        const startRaw = timelineMinutes(item.starts_at, wakeAt);
        if (startRaw == null) return null;
        let endRaw = item.ends_at ? timelineMinutes(item.ends_at, wakeAt) : startRaw + 30;
        if (endRaw == null) endRaw = startRaw + 30;
        if (endRaw < startRaw) endRaw += DAY_MINUTES;
        if (endRaw <= startRaw) endRaw = startRaw + 30;
        const start = Math.max(startRaw, gridOrigin);
        const end = Math.min(endRaw, gridEnd);
        if (end <= gridOrigin || start >= gridEnd) return null;
        return { id: item.id, start, end, item };
      })
      .filter(Boolean);
  })();

  const covered = coveredMinuteRanges(blockRanges);
  const slots = visibleHalfHourSlots(allSlots, wakeAt, blockRanges, gapsExpanded);

  const { layout: columnLayout, overflow: overlapOverflow } = layoutDayBlocks(blockRanges);

  const blockGeometry = (range) => {
    const topMin = compressedOffsetMinutes(range.start, gridOrigin, covered, gapsExpanded);
    /* Full start→end span (no artificial short cap); floor keeps a tap target. */
    const heightMin = Math.max(20, range.end - range.start);
    const { col = 0, cols = 1 } = columnLayout.get(range.id) || {};
    const gap = cols > 1 ? COL_GAP_REM : 0;
    /* Stretch each block to fill its full side-by-side column slot. */
    const left = `calc(${(col / cols) * 100}% + ${LANE_PAD_REM}rem + ${col > 0 ? gap / 2 : 0}rem)`;
    const right = `calc(${((cols - col - 1) / cols) * 100}% + ${LANE_PAD_REM}rem + ${
      col < cols - 1 ? gap / 2 : 0
    }rem)`;
    /* Short and/or multi-col slots (e.g. Pro 30m in col1/3) need compact chrome. */
    const compact = heightMin <= 35 || cols >= 3;
    return {
      top: `${(topMin / 30) * SLOT_REM}rem`,
      height: `${(heightMin / 30) * SLOT_REM}rem`,
      left,
      right,
      col,
      cols,
      compact
    };
  };

  const gapsToggle = (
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
  );

  const compactTimeLabel = (item) => {
    if (!item.ends_at) return formatClock(item.starts_at);
    const start = formatClock(item.starts_at);
    const end = formatClock(item.ends_at);
    /* Drop repeated am/pm on the start side when both share a suffix. */
    const startSuffix = start.slice(-2);
    const endSuffix = end.slice(-2);
    if (startSuffix === endSuffix && (startSuffix === "am" || startSuffix === "pm")) {
      return `${start.slice(0, -2)}–${end}`;
    }
    return `${start}–${end}`;
  };

  const renderEntry = (range) => {
    const item = range.item;
    const geo = blockGeometry(range);
    const compact = geo.compact;
    const timeLabel = compact
      ? compactTimeLabel(item)
      : item.ends_at
        ? `${formatClock(item.starts_at)} – ${formatClock(item.ends_at)}`
        : formatClock(item.starts_at);
    const open = openId === item.id;
    const tint = entryTint(item);
    return (
      <Entry
        key={item.id}
        $open={open}
        $top={geo.top}
        $height={geo.height}
        $left={geo.left}
        $right={geo.right}
        $col={geo.col}
        $compact={compact}
        $category={item.category || ""}
        $color={tint}
        ref={open ? openEntryRef : null}
      >
        {/* All bubbles: title above time (never same-line). Compact only shrinks chrome. */}
        <EntryChrome $compact={compact}>
          <TitleToggle
            type="button"
            $compact={compact}
            aria-expanded={open}
            onClick={() => setOpenId(open ? null : item.id)}
          >
            {item.title}
          </TitleToggle>
          <MiniActions $compact={compact}>
            <Button
              variant="icon"
              aria-label={`Edit ${item.title}`}
              onClick={() => startEdit(item)}
            >
              ✎
            </Button>
            <Button
              variant="remove"
              aria-label={`Remove ${item.title}`}
              onClick={() => requestDelete(item.title, () => onDelete(item))}
            >
              ×
            </Button>
          </MiniActions>
        </EntryChrome>
        <EntryMeta>
          <EntryTime
            type="button"
            $compact={compact}
            aria-expanded={open}
            onClick={() => setOpenId(open ? null : item.id)}
          >
            {timeLabel}
          </EntryTime>
          {!compact && item.category ? (
            <CategoryTag $category={item.category} $color={tint || undefined}>
              {item.category}
            </CategoryTag>
          ) : null}
        </EntryMeta>
        {open ? (
          <Popover role="dialog" aria-label={`${item.title} description`}>
            {item.description?.trim() || "No description yet."}
          </Popover>
        ) : null}
      </Entry>
    );
  };

  return (
    <>
    <Card
      title="Today's Schedule"
      subtitle="Let's Go!"
      overflowVisible
      headerAction={
        <AddAction>
          <AddLabel
            type="button"
            $hidden={formOpen}
            tabIndex={formOpen ? -1 : 0}
            aria-hidden={formOpen || undefined}
            onClick={() => (formOpen ? closeEventForm() : setFormOpen(true))}
          >
            Add Event
          </AddLabel>
          <CloseLabel
            type="button"
            $hidden={!formOpen}
            tabIndex={formOpen ? 0 : -1}
            aria-hidden={!formOpen || undefined}
            onClick={() => (formOpen ? closeEventForm() : setFormOpen(true))}
          >
            close
          </CloseLabel>
          <AddToggleWrap $open={formOpen}>
            <Button
              type="button"
              variant="icon"
              aria-label={formOpen ? "close" : "Add Event"}
              aria-expanded={formOpen}
              onClick={() => (formOpen ? closeEventForm() : setFormOpen(true))}
            >
              +
            </Button>
          </AddToggleWrap>
        </AddAction>
      }
    >
      <Timeline>
        <MarkerRow>
          <Marker>
            <ClockTime label="Wake time" suffix="Wake Up" value={wakeAt} onChange={onWakeChange} />
          </Marker>
          {gapsToggle}
        </MarkerRow>
        {items.length === 0 ? (
          <Panel>
            <Empty>Nothing scheduled yet.</Empty>
          </Panel>
        ) : (
          <>
            {overlapOverflow ? (
              <OverflowFlag role="status">
More than {MAX_OVERLAP_COLS} events overlap at once — ask trip. before guessing a
                  layout.
              </OverflowFlag>
            ) : null}
            <DayGrid aria-label="Half-hour schedule">
              <HourRail>
                {slots.map((time) => (
                  <SlotTime key={`label-${time}`}>
                    {isHourLabel(time) && !hourLabelBlockedByEvents(time, items, wakeAt)
                      ? formatHourLabel(time)
                      : null}
                  </SlotTime>
                ))}
              </HourRail>
              <GridLane>
                {slots.map((time) => (
                  <GridRow key={`row-${time}`} $hourMark={isHourLabel(time)} data-slot={time} />
                ))}
                {blockRanges.map(renderEntry)}
              </GridLane>
            </DayGrid>
          </>
        )}
        <Marker>
          <ClockTime label="Bed time" suffix="Bed Time" value={bedAt} onChange={onBedChange} />
        </Marker>
      </Timeline>
      {formOpen ? (
        <AddEvent ref={formRef} onSubmit={handleSubmit}>
          {!wakeBedReady ? (
            <BoundsPrompt role="status">
              Set wake-up and bedtime before adding events.
            </BoundsPrompt>
          ) : null}
          {formError ? (
            <BoundsPrompt role="alert">{formError}</BoundsPrompt>
          ) : null}
          <TitleField>
            <FieldLabel htmlFor="event-title">Event title</FieldLabel>
            <TitleRow>
              <Input
                id="event-title"
                name="eventTitle"
                value={eventForm.eventTitle}
                onChange={handleChange}
                placeholder="Walk, cook, rest"
                disabled={!wakeBedReady}
              />
              <Button type="submit" dirty={formDirty} disabled={!wakeBedReady}>
                {editingId != null ? "Save" : "Add event"}
              </Button>
              <Button type="button" variant="ghost" onClick={closeEventForm}>
                Cancel
              </Button>
            </TitleRow>
          </TitleField>
          <TimeRow>
            <TimePicker
              id="event-start"
              label="Event start time"
              value={eventForm.eventStart}
              onChange={(eventStart) => setEventForm((current) => ({ ...current, eventStart }))}
            />
            <TimePicker
              id="event-end"
              label="Event end time"
              value={eventForm.eventEnd}
              onChange={(eventEnd) => setEventForm((current) => ({ ...current, eventEnd }))}
            />
          </TimeRow>
          <CategoryField>
            <FieldLabel id="event-category-label">Category</FieldLabel>
            <CategoryOptions role="group" aria-labelledby="event-category-label">
              {PRESET_CATEGORIES.map((category) => {
                const active = !eventForm.customOpen && eventForm.category === category;
                return (
                  <CategoryOption
                    key={category}
                    type="button"
                    $category={category}
                    $active={active}
                    aria-pressed={active}
                    onClick={() => selectPreset(category)}
                  >
                    {category}
                  </CategoryOption>
                );
              })}
              <Button
                type="button"
                variant="icon"
                aria-label="Add custom category"
                aria-pressed={eventForm.customOpen}
                onClick={openCustom}
              >
                +
              </Button>
            </CategoryOptions>
            {eventForm.customOpen ? (
              <CustomCategoryRow>
                <Input
                  id="event-custom-category"
                  name="customCategory"
                  type="text"
                  aria-label="Custom category"
                  value={eventForm.customCategory}
                  onChange={handleChange}
                  placeholder="Type a category"
                  maxLength={40}
                />
                <ColorPicker
                  id="event-custom-color"
                  aria-label="Custom category color"
                  value={eventForm.customColor || DEFAULT_CUSTOM_COLOR}
                  onChange={(event) =>
                    setEventForm((current) => ({
                      ...current,
                      customColor: event.target.value
                    }))
                  }
                />
              </CustomCategoryRow>
            ) : null}
          </CategoryField>
          <EventDescription>
            <TextArea
              id="event-description"
              label="Event description"
              name="eventDescription"
              value={eventForm.eventDescription}
              onChange={handleChange}
              placeholder="Optional details"
              rows={4}
            />
          </EventDescription>
        </AddEvent>
      ) : null}
    </Card>
    {deleteDialog}
    </>
  );
};

ScheduleList.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      starts_at: PropTypes.string.isRequired,
      ends_at: PropTypes.string,
      description: PropTypes.string,
      category: PropTypes.string,
      category_color: PropTypes.string
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onUpdate: PropTypes.func,
  onDelete: PropTypes.func.isRequired,
  wakeAt: PropTypes.string,
  bedAt: PropTypes.string,
  onWakeChange: PropTypes.func,
  onBedChange: PropTypes.func
};

export default ScheduleList;
