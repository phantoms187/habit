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
  ShadeGroup,
  Square,
  TitleToggle,
  Timeline,
  SHADE_CATEGORIES,
  SHADE_OPTIONS,
  defaultShadeFill
} from "./ScheduleList.styles";
const PRESET_CATEGORIES = ["work", "dogs", "music", "health", "growth"];
const DEFAULT_CUSTOM_COLOR = "#D6D6D6";

const isShadeCategory = (category) => SHADE_CATEGORIES.includes(category);

const initialLiveShades = () =>
  Object.fromEntries(SHADE_CATEGORIES.map((cat) => [cat, defaultShadeFill(cat)]));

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
  shadeColor: "",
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
  wakeAt = "07:00",
  bedAt = "00:00",
  onWakeChange = () => {},
  onBedChange = () => {}
}) => {
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [formBaseline, setFormBaseline] = useState(() => formSnapshot(emptyEvent));
  const [editingId, setEditingId] = useState(null);
  const [openId, setOpenId] = useState(null);
  /* Live dogs/music shades — click restyles all matching entries page-wide. */
  const [liveShades, setLiveShades] = useState(initialLiveShades);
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

  const selectPreset = (category, shadeFill) => {
    if (isShadeCategory(category) && shadeFill) {
      setLiveShades((current) => ({ ...current, [category]: shadeFill }));
    }
    setEventForm((current) => ({
      ...current,
      category,
      shadeColor: isShadeCategory(category)
        ? shadeFill || liveShades[category] || defaultShadeFill(category)
        : "",
      customOpen: false,
      customCategory: "",
      customColor: DEFAULT_CUSTOM_COLOR
    }));
  };

  const openCustom = () => {
    setEventForm((current) => ({
      ...current,
      category: "",
      shadeColor: "",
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
      shadeColor: isShadeCategory(item.category)
        ? liveShades[item.category] || defaultShadeFill(item.category)
        : "",
      customCategory: isCustom ? item.category : "",
      customColor: isCustom ? item.category_color || DEFAULT_CUSTOM_COLOR : DEFAULT_CUSTOM_COLOR,
      customOpen: isCustom
    };
    setEditingId(item.id);
    setOpenId(null);
    setEventForm(nextForm);
    setFormBaseline(formSnapshot(nextForm));
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector("#event-title")?.focus();
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!eventForm.eventTitle.trim() || !eventForm.eventStart) return;
    const isCustom = Boolean(eventForm.customOpen && selectedCategory);
    const isShaded = !isCustom && isShadeCategory(selectedCategory);
    const payload = {
      title: eventForm.eventTitle.trim(),
      starts_at: eventForm.eventStart,
      ends_at: eventForm.eventEnd || null,
      description: eventForm.eventDescription.trim(),
      category: selectedCategory || null,
      category_color: isCustom
        ? (eventForm.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase()
        : isShaded
          ? (
              liveShades[selectedCategory] ||
              eventForm.shadeColor ||
              defaultShadeFill(selectedCategory)
            ).toUpperCase()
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
  };

  const entryTint = (item) => {
    if (!item.category) return "";
    const isPreset = PRESET_CATEGORIES.includes(item.category);
    if (isShadeCategory(item.category)) {
      return liveShades[item.category] || defaultShadeFill(item.category);
    }
    if (!isPreset) return item.category_color || DEFAULT_CUSTOM_COLOR;
    return "";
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
              const tint = entryTint(item);
              return (
                <Entry
                  key={item.id}
                  $open={open}
                  $category={item.category || ""}
                  $color={tint}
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
                    <CategoryTag
                      $category={item.category}
                      $color={tint || undefined}
                    >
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
            <Button type="submit" dirty={formDirty}>
              {editingId != null ? "Save" : "Add event"}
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
              if (isShadeCategory(category)) {
                const shades = SHADE_OPTIONS[category];
                const liveFill = (
                  liveShades[category] || defaultShadeFill(category)
                ).toUpperCase();
                const catSelected =
                  !eventForm.customOpen && eventForm.category === category;
                return (
                  <ShadeGroup key={category} role="group" aria-label={`${category} shades`}>
                    {shades.map((shade) => {
                      const isLive = liveFill === shade.fill.toUpperCase();
                      const active = isLive;
                      return (
                        <CategoryOption
                          key={`${category}-${shade.id}`}
                          type="button"
                          $category={category}
                          $color={shade.fill}
                          $active={active}
                          aria-pressed={active}
                          aria-label={`${category} ${shade.label}`}
                          title={`${category} · ${shade.label}`}
                          data-cat-selected={catSelected ? "true" : undefined}
                          onClick={() => selectPreset(category, shade.fill)}
                        >
                          {category}
                        </CategoryOption>
                      );
                    })}
                  </ShadeGroup>
                );
              }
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
