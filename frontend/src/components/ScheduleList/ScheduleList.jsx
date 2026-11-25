import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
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
  Empty,
  Entries,
  Entry,
  EntryTime,
  EventDescription,
  ExpandAdd,
  FieldLabel,
  TitleField,
  TitleRow,
  TimeRow,
  Marker,
  MiniActions,
  Panel,
  Popover,
  Slot,
  SlotEntries,
  SlotTime,
  TitleToggle,
  Timeline
} from "./ScheduleList.styles";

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

/** Clock :00/:30 ticks after wake until (not including) bed; wraps past midnight. */
export const halfHourSlots = (wakeAt, bedAt) => {
  const wake = parseMinutes(wakeAt);
  const bed = parseMinutes(bedAt);
  if (wake == null || bed == null) return [];
  const end = bed <= wake ? bed + DAY_MINUTES : bed;
  // Snap to the next clock half-hour strictly after wake.
  let t = wake + 1;
  const rem = t % 30;
  if (rem !== 0) t += 30 - rem;
  const slots = [];
  for (; t < end; t += 30) {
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

/** Absolute minutes on the wake→bed continuum (may exceed 1440 when overnight). */
const timelineMinutes = (hhmm, wakeAt) => {
  const wake = parseMinutes(wakeAt);
  const t = parseMinutes(hhmm);
  if (wake == null || t == null) return null;
  return t < wake ? t + DAY_MINUTES : t;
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

const buildSlotRows = (items, wakeAt, bedAt) => {
  const slots = halfHourSlots(wakeAt, bedAt);
  const wake = parseMinutes(wakeAt);
  const bed = parseMinutes(bedAt);
  const end = wake != null && bed != null ? (bed <= wake ? bed + DAY_MINUTES : bed) : null;

  const rows = slots.map((time) => ({
    time,
    at: timelineMinutes(time, wakeAt),
    items: []
  }));

  const leftover = [];
  items.forEach((item) => {
    const start = timelineMinutes(item.starts_at, wakeAt);
    if (start == null || end == null || wake == null) {
      leftover.push(item);
      return;
    }
    if (start <= wake || start >= end) {
      leftover.push(item);
      return;
    }
    // Prefer exact tick; else the open half-hour window [slot, slot+30).
    let row =
      rows.find((r) => r.at === start) ||
      rows.find((r) => start >= r.at && start < r.at + 30);
    if (!row && rows.length) {
      // Between wake and first tick → first; otherwise nearest earlier tick.
      row = rows.reduce((best, r) => (r.at <= start && (!best || r.at > best.at) ? r : best), null);
      if (!row) row = rows[0];
    }
    if (row) row.items.push(item);
    else leftover.push(item);
  });

  return { rows, leftover };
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
  const openEntryRef = useRef(null);
  const formRef = useRef(null);
  const formDirty = formSnapshot(eventForm) !== formBaseline;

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
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!wakeBedReady) return;
    if (!eventForm.eventTitle.trim() || !eventForm.eventStart) return;
    if (!eventWithinBounds(eventForm.eventStart, eventForm.eventEnd || null, wakeAt, bedAt)) {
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
    setFormOpen(false);
  };

  const entryTint = (item) => {
    if (!item.category) return "";
    const isPreset = PRESET_CATEGORIES.includes(item.category);
    if (!isPreset) return item.category_color || DEFAULT_CUSTOM_COLOR;
    return "";
  };

  const { rows: slotRows, leftover } = buildSlotRows(items, wakeAt, bedAt);

  const cascadeIndex = (() => {
    const map = new Map();
    let i = 0;
    slotRows.forEach((row) => {
      row.items.forEach((item) => {
        map.set(item.id, i);
        i += 1;
      });
    });
    leftover.forEach((item) => {
      map.set(item.id, i);
      i += 1;
    });
    return map;
  })();

  const durationMinutes = (item) => {
    const start = timelineMinutes(item.starts_at, wakeAt);
    if (start == null) return 30;
    if (!item.ends_at) return 30;
    let end = timelineMinutes(item.ends_at, wakeAt);
    if (end == null) return 30;
    if (end < start) end += DAY_MINUTES;
    return Math.max(15, end - start);
  };

  const renderEntry = (item) => {
    const timeLabel = item.ends_at
      ? `${formatClock(item.starts_at)} – ${formatClock(item.ends_at)}`
      : formatClock(item.starts_at);
    const open = openId === item.id;
    const tint = entryTint(item);
    const cascade = cascadeIndex.get(item.id) || 0;
    return (
      <Entry
        key={item.id}
        $open={open}
        $cascade={cascade}
        $durationMin={durationMinutes(item)}
        $category={item.category || ""}
        $color={tint}
        ref={open ? openEntryRef : null}
      >
        <EntryTime
          type="button"
          aria-expanded={open}
          onClick={() => setOpenId(open ? null : item.id)}
        >
          {timeLabel}
        </EntryTime>
        <TitleToggle
          type="button"
          aria-expanded={open}
          onClick={() => setOpenId(open ? null : item.id)}
        >
          {item.title}
        </TitleToggle>
        {item.category ? (
          <CategoryTag $category={item.category} $color={tint || undefined}>
            {item.category}
          </CategoryTag>
        ) : null}
        <MiniActions>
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
            onClick={() => onDelete(item)}
          >
            ×
          </Button>
        </MiniActions>
        {open ? (
          <Popover role="dialog" aria-label={`${item.title} description`}>
            {item.description?.trim() || "No description yet."}
          </Popover>
        ) : null}
      </Entry>
    );
  };

  return (
    <Card title="Today's Schedule" subtitle="Let's Go!">
      <Timeline>
        <Marker>
          <ClockTime label="Wake time" suffix="Wake Up" value={wakeAt} onChange={onWakeChange} />
        </Marker>
        {items.length === 0 ? (
          <Panel>
            <Empty>Nothing scheduled yet.</Empty>
          </Panel>
        ) : (
          <Entries aria-label="Half-hour schedule">
            {slotRows.map((row) => {
              const hourMark = isHourLabel(row.time);
              const showHourLabel =
                hourMark && !hourLabelBlockedByEvents(row.time, items, wakeAt);
              const emptyHalf = !showHourLabel && row.items.length === 0;
              return (
                <Slot
                  key={row.time}
                  $emptyHalf={emptyHalf}
                  $hourMark={hourMark}
                  data-slot={row.time}
                >
                  {showHourLabel ? <SlotTime>{formatHourLabel(row.time)}</SlotTime> : null}
                  {row.items.length ? (
                    <SlotEntries>{row.items.map(renderEntry)}</SlotEntries>
                  ) : null}
                </Slot>
              );
            })}
            {leftover.length ? <SlotEntries>{leftover.map(renderEntry)}</SlotEntries> : null}
          </Entries>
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
      ) : (
        <ExpandAdd>
          <Button
            type="button"
            variant="icon"
            aria-label="Add event"
            aria-expanded={false}
            onClick={() => setFormOpen(true)}
          >
            +
          </Button>
        </ExpandAdd>
      )}
    </Card>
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
