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
  CustomCategoryRow,
  HoverTrial,
  HoverTrialLabel,
  HoverTrialOption,
  Empty,
  Entries,
  Entry,
  EntryTime,
  EventDescription,
  FieldLabel,
  TitleField,
  TitleRow,
  TimeRow,
  Marker,
  MiniActions,
  Panel,
  Popover,
  Square,
  TitleToggle,
  Timeline
} from "./ScheduleList.styles";

const PRESET_CATEGORIES = ["work", "dogs", "music", "health", "growth"];

const HOVER_TRIALS = [
  { id: "brightness", label: "Brightness lift" },
  { id: "glow", label: "Soft glow" },
  { id: "scale", label: "Subtle scale" }
];

const BORDER_TRIALS = [
  { id: "thicker", label: "Thicker pastel" },
  { id: "double", label: "Double-line" },
  { id: "sat", label: "Richer color" },
  { id: "none", label: "No border" }
];

const HOVER_STORAGE_KEY = "habit.categoryHoverTrial";
const BORDER_STORAGE_KEY = "habit.categoryBorderTrial";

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
  customOpen: false
};

const ScheduleList = ({
  items,
  onAdd,
  onUpdate,
  onDelete,
  wakeAt = "07:11",
  bedAt = "00:11",
  onWakeChange = () => {},
  onBedChange = () => {}
}) => {
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [editingId, setEditingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [hoverTrial, setHoverTrial] = useState(() => {
    try {
      const stored = window.localStorage.getItem(HOVER_STORAGE_KEY);
      if (HOVER_TRIALS.some((trial) => trial.id === stored)) return stored;
    } catch {
      // ignore
    }
    return "brightness";
  });
  const [borderTrial, setBorderTrial] = useState(() => {
    try {
      const stored = window.localStorage.getItem(BORDER_STORAGE_KEY);
      if (BORDER_TRIALS.some((trial) => trial.id === stored)) return stored;
    } catch {
      // ignore
    }
    return "thicker";
  });
  const openEntryRef = useRef(null);
  const formRef = useRef(null);

  const pickHoverTrial = (id) => {
    setHoverTrial(id);
    try {
      window.localStorage.setItem(HOVER_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

  const pickBorderTrial = (id) => {
    setBorderTrial(id);
    try {
      window.localStorage.setItem(BORDER_STORAGE_KEY, id);
    } catch {
      // ignore
    }
  };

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
      customCategory: ""
    }));
  };

  const openCustom = () => {
    setEventForm((current) => ({
      ...current,
      category: "",
      customOpen: true
    }));
  };

  const startEdit = (item) => {
    const isPreset = PRESET_CATEGORIES.includes(item.category);
    setEditingId(item.id);
    setOpenId(null);
    setEventForm({
      eventTitle: item.title || "",
      eventStart: item.starts_at || "",
      eventEnd: item.ends_at || "",
      eventDescription: item.description || "",
      category: isPreset ? item.category : "",
      customCategory: isPreset || !item.category ? "" : item.category,
      customOpen: Boolean(item.category && !isPreset)
    });
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector("#event-title")?.focus();
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!eventForm.eventTitle.trim() || !eventForm.eventStart) return;
    const payload = {
      title: eventForm.eventTitle.trim(),
      starts_at: eventForm.eventStart,
      ends_at: eventForm.eventEnd || null,
      description: eventForm.eventDescription.trim(),
      category: selectedCategory || null
    };
    if (editingId != null) {
      onUpdate?.(editingId, payload);
      setEditingId(null);
    } else {
      onAdd(payload);
    }
    setEventForm(emptyEvent);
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
          <Entries>
            {items.map((item) => {
              const timeLabel = item.ends_at
                ? `${formatClock(item.starts_at)} – ${formatClock(item.ends_at)}`
                : formatClock(item.starts_at);
              const open = openId === item.id;
              return (
                <Entry
                  key={item.id}
                  $open={open}
                  ref={open ? openEntryRef : null}
                >
                  <Square aria-hidden="true" />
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
                    <CategoryTag $category={item.category} $hover={hoverTrial}>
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
            })}
          </Entries>
        )}
        <Marker>
          <ClockTime label="Bed time" suffix="Bed Time" value={bedAt} onChange={onBedChange} />
        </Marker>
      </Timeline>
      <AddEvent ref={formRef} onSubmit={handleSubmit}>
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
            <Button type="submit">{editingId != null ? "Save" : "Add event"}</Button>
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
                  $hover={hoverTrial}
                  $border={borderTrial}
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
          <HoverTrial role="group" aria-label="Category hover trial">
            <HoverTrialLabel>Hover trial:</HoverTrialLabel>
            {HOVER_TRIALS.map((trial) => (
              <HoverTrialOption
                key={trial.id}
                type="button"
                $active={hoverTrial === trial.id}
                aria-pressed={hoverTrial === trial.id}
                onClick={() => pickHoverTrial(trial.id)}
              >
                {trial.label}
              </HoverTrialOption>
            ))}
          </HoverTrial>
          <HoverTrial role="group" aria-label="Selected border trial">
            <HoverTrialLabel>Selected border:</HoverTrialLabel>
            {BORDER_TRIALS.map((trial) => (
              <HoverTrialOption
                key={trial.id}
                type="button"
                $active={borderTrial === trial.id}
                aria-pressed={borderTrial === trial.id}
                onClick={() => pickBorderTrial(trial.id)}
              >
                {trial.label}
              </HoverTrialOption>
            ))}
          </HoverTrial>
          {eventForm.customOpen ? (
            <CustomCategoryRow>
              <Input
                id="event-custom-category"
                name="customCategory"
                aria-label="Custom category"
                value={eventForm.customCategory}
                onChange={handleChange}
                placeholder="Type a category"
                maxLength={40}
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
      category: PropTypes.string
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
