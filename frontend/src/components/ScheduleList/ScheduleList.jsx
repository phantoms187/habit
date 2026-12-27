import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  DEFAULT_CUSTOM_COLOR,
  PRESET_CATEGORIES,
  entryTint as sharedEntryTint
} from "../../utils/categories";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import EventTimeFields from "../EventTimeFields";
import { formatClock } from "../TimePicker/TimePicker";
import { withNextDayLabel } from "../../utils/scheduleTime";
import { DURATION_ERROR, effectiveEndTime, isInvalidDuration } from "../../utils/eventDuration";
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
  GridLane,
  GridRow,
  HourRail,
  MiniActions,
  OverflowFlag,
  Panel,
  Popover,
  SlotTime,
  TitleToggle,
  Timeline
} from "./ScheduleList.styles";
import {
  buildEndCapGaps,
  compressedOffsetMinutes,
  coveredRangesForSchedule,
  endCapPlacementForSlot,
  visibleSlotsForCovered
} from "../../utils/gapRounding";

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
 *   that, set overflow and ask Dave — do not invent a 7th+ lane strategy.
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

/** Clock :00/:30 ticks across the calendar day. */
export const halfHourSlots = () => {
  const slots = [];
  for (let t = 0; t < DAY_MINUTES; t += 30) {
    slots.push(formatHHMM(t));
  }
  return slots;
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

const timelineMinutes = (hhmm) => parseMinutes(hhmm);

/** Minutes from grid origin → event start (0 = flush with that clock line). */
export const eventOffsetMinutes = (startsAt, gridOriginHhmm) => {
  const start = timelineMinutes(startsAt);
  const origin = timelineMinutes(gridOriginHhmm);
  if (start == null || origin == null) return null;
  return Math.max(0, start - origin);
};

/**
 * Hide a whole-hour grid label when an event starts there, ends there
 * (including “ends on that next hour”), or spans across it.
 */
export const hourLabelBlockedByEvents = (hhmm, items) => {
  if (!isHourLabel(hhmm)) return true;
  const hourAt = timelineMinutes(hhmm);
  if (hourAt == null) return true;

  return (items || []).some((item) => {
    const start = timelineMinutes(item.starts_at);
    if (start == null) return false;
    let end = item.ends_at ? timelineMinutes(item.ends_at) : start;
    if (end == null) end = start;
    if (end < start) end += DAY_MINUTES;
    return hourAt >= start && hourAt <= end;
  });
};

const emptyEvent = {
  eventTitle: "",
  eventStart: "",
  eventEnd: "",
  eventDuration: "",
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
    eventEnd: effectiveEndTime(form.eventStart, form.eventEnd, form.eventDuration) || "",
    eventDescription: form.eventDescription.trim(),
    category: form.customOpen ? form.customCategory.trim() : form.category || "",
    customColor: form.customOpen ? (form.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase() : "",
    customOpen: Boolean(form.customOpen)
  });

const ScheduleList = ({ items, onAdd, onUpdate, onDelete }) => {
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [formBaseline, setFormBaseline] = useState(() => formSnapshot(emptyEvent));
  const [editingId, setEditingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState("");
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
      eventDuration: "",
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
    if (!eventForm.eventTitle.trim()) {
      setFormError("Add an event title.");
      return;
    }
    if (!eventForm.eventStart) {
      setFormError("Pick or type a start time.");
      return;
    }
    if (isInvalidDuration(eventForm.eventDuration)) {
      setFormError(DURATION_ERROR);
      return;
    }
    const isCustom = Boolean(eventForm.customOpen && selectedCategory);
    const payload = {
      title: eventForm.eventTitle.trim(),
      starts_at: eventForm.eventStart,
      ends_at:
        effectiveEndTime(eventForm.eventStart, eventForm.eventEnd, eventForm.eventDuration) || null,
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

  const entryTint = sharedEntryTint;

  const allSlots = halfHourSlots();
  const endCapGaps = buildEndCapGaps(items);
  const covered = coveredRangesForSchedule(items);
  /* Only event spans + the two 30m end caps — no mid-day filler rows. */
  const slots = items.length ? visibleSlotsForCovered(allSlots, covered) : [];
  const displayOrigin = covered.length ? covered[0].start : null;
  const displayEnd = covered.length ? covered[covered.length - 1].end : null;

  const blockRanges = (() => {
    if (displayOrigin == null || displayEnd == null) return [];
    return items
      .map((item) => {
        const startRaw = timelineMinutes(item.starts_at);
        if (startRaw == null) return null;
        let endRaw = item.ends_at ? timelineMinutes(item.ends_at) : startRaw + 30;
        if (endRaw == null) endRaw = startRaw + 30;
        if (endRaw < startRaw) endRaw += DAY_MINUTES;
        if (endRaw <= startRaw) endRaw = startRaw + 30;
        const start = Math.max(startRaw, displayOrigin);
        const end = Math.min(endRaw, displayEnd);
        if (end <= displayOrigin || start >= displayEnd) return null;
        return { id: item.id, start, end, item };
      })
      .filter(Boolean);
  })();

  const { layout: columnLayout, overflow: overlapOverflow } = layoutDayBlocks(blockRanges);

  const blockGeometry = (range) => {
    const topMin = compressedOffsetMinutes(range.start, displayOrigin, covered);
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

  const compactTimeLabel = (item) => {
    if (!item.ends_at) return formatClock(item.starts_at);
    const start = formatClock(item.starts_at);
    const end = formatClock(item.ends_at);
    /* Drop repeated am/pm on the start side when both share a suffix. */
    const startSuffix = start.slice(-2);
    const endSuffix = end.slice(-2);
    const label =
      startSuffix === endSuffix && (startSuffix === "am" || startSuffix === "pm")
        ? `${start.slice(0, -2)}–${end}`
        : `${start}–${end}`;
    return withNextDayLabel(label, item.starts_at, item.ends_at);
  };

  const renderEntry = (range) => {
    const item = range.item;
    const geo = blockGeometry(range);
    const compact = geo.compact;
    const timeLabel = compact
      ? compactTimeLabel(item)
      : withNextDayLabel(
          item.ends_at
            ? `${formatClock(item.starts_at)} – ${formatClock(item.ends_at)}`
            : formatClock(item.starts_at),
          item.starts_at,
          item.ends_at
        );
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
                    {isHourLabel(time) && !hourLabelBlockedByEvents(time, items)
                      ? formatHourLabel(time)
                      : null}
                  </SlotTime>
                ))}
              </HourRail>
              <GridLane>
                {slots.map((time) => {
                  const slotStart = timelineMinutes(time);
                  const placement =
                    slotStart == null ? null : endCapPlacementForSlot(slotStart, endCapGaps);
                  return (
                    <GridRow
                      key={`row-${time}`}
                      $hourMark={isHourLabel(time)}
                      data-slot={time}
                      data-gap={placement || undefined}
                    />
                  );
                })}
                {blockRanges.map(renderEntry)}
              </GridLane>
            </DayGrid>
          </>
        )}
      </Timeline>
      {formOpen ? (
        <AddEvent ref={formRef} onSubmit={handleSubmit}>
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
              />
              <Button type="submit" dirty={formDirty}>
                {editingId != null ? "Save" : "Add event"}
              </Button>
              <Button type="button" variant="ghost" onClick={closeEventForm}>
                Cancel
              </Button>
            </TitleRow>
          </TitleField>
          <EventTimeFields
            idPrefix="event"
            start={eventForm.eventStart}
            end={eventForm.eventEnd}
            duration={eventForm.eventDuration}
            onChange={({ start, end, duration }) =>
              setEventForm((current) => ({
                ...current,
                eventStart: start,
                eventEnd: end,
                eventDuration: duration
              }))
            }
          />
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
  onDelete: PropTypes.func.isRequired
};

export default ScheduleList;
