import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import TimePicker, { formatClock } from "../TimePicker/TimePicker";
import {
  AddAction,
  AddEvent,
  AddLabel,
  AddToggleWrap,
  BoundsPrompt,
  CategoryField,
  CategoryOption,
  CategoryOptions,
  CloseLabel,
  ColorPicker,
  CustomCategoryRow,
  EventDescription,
  FieldLabel,
  TimeRow,
  TitleField,
  TitleRow
} from "../ScheduleList/ScheduleList.styles";
import { boundsReady, eventWithinBounds } from "../ScheduleList/ScheduleList";
import DayAgendaEntry from "./DayAgendaEntry";
import { BedMarker, Empty, Stack, WakeMarker } from "./DayAgenda.styles";

const VALID_TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const PRESET_CATEGORIES = ["work", "dogs", "music", "health", "growth"];
const DEFAULT_CUSTOM_COLOR = "#D6D6D6";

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

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const DayAgenda = ({ title, items, onDelete, onAdd, wakeAt = "", bedAt = "" }) => {
  const sorted = sortByStart(items);
  const canAdd = typeof onAdd === "function";
  const [formOpen, setFormOpen] = useState(false);
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [formBaseline, setFormBaseline] = useState(() => formSnapshot(emptyEvent));
  const [formError, setFormError] = useState("");
  const formRef = useRef(null);
  const empty = sorted.length === 0 && !formOpen;
  const showWake = VALID_TIME.test(wakeAt || "");
  const showBed = VALID_TIME.test(bedAt || "");
  const wakeBedReady = boundsReady(wakeAt, bedAt);
  const formDirty = formSnapshot(eventForm) !== formBaseline;

  useEffect(() => {
    if (!canAdd) {
      setFormOpen(false);
      setEventForm(emptyEvent);
      setFormBaseline(formSnapshot(emptyEvent));
      setFormError("");
    }
  }, [canAdd]);

  const closeEventForm = () => {
    setFormOpen(false);
    setFormError("");
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
  };

  const openEventForm = () => {
    setFormOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector("#day-agenda-event-title")?.focus();
    });
  };

  const toggleAdd = () => {
    if (formOpen) closeEventForm();
    else openEventForm();
  };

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
    onAdd({
      title: eventForm.eventTitle.trim(),
      starts_at: eventForm.eventStart,
      ends_at: eventForm.eventEnd || null,
      description: eventForm.eventDescription.trim(),
      category: selectedCategory || null,
      category_color: isCustom
        ? (eventForm.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase()
        : null
    });
    closeEventForm();
  };

  return (
    <Card
      title={title}
      empty={empty}
      flushHeader
      overflowVisible={canAdd}
      headerAction={
        canAdd ? (
          <AddAction>
            <AddLabel
              type="button"
              $hidden={formOpen}
              tabIndex={formOpen ? -1 : 0}
              aria-hidden={formOpen || undefined}
              onClick={toggleAdd}
            >
              Add Event
            </AddLabel>
            <CloseLabel
              type="button"
              $hidden={!formOpen}
              tabIndex={formOpen ? 0 : -1}
              aria-hidden={!formOpen || undefined}
              onClick={toggleAdd}
            >
              close
            </CloseLabel>
            <AddToggleWrap $open={formOpen}>
              <Button
                type="button"
                variant="icon"
                aria-label={formOpen ? "close" : "Add Event"}
                aria-expanded={formOpen}
                onClick={toggleAdd}
              >
                +
              </Button>
            </AddToggleWrap>
          </AddAction>
        ) : null
      }
    >
      {showWake ? <WakeMarker>{`${formatClock(wakeAt)} - Wake Up`}</WakeMarker> : null}
      {sorted.length === 0 ? (
        <Empty $spaced={!showWake}>Nothing scheduled.</Empty>
      ) : (
        <Stack $spaced={!showWake}>
          {sorted.map((item) => (
            <DayAgendaEntry key={item.id} item={item} onDelete={onDelete} />
          ))}
        </Stack>
      )}
      {showBed ? <BedMarker>{`${formatClock(bedAt)} - Bed Time`}</BedMarker> : null}
      {canAdd && formOpen ? (
        <AddEvent ref={formRef} onSubmit={handleSubmit}>
          {!wakeBedReady ? (
            <BoundsPrompt role="status">
              Set wake-up and bedtime before adding events.
            </BoundsPrompt>
          ) : null}
          {formError ? <BoundsPrompt role="alert">{formError}</BoundsPrompt> : null}
          <TitleField>
            <FieldLabel htmlFor="day-agenda-event-title">Event title</FieldLabel>
            <TitleRow>
              <Input
                id="day-agenda-event-title"
                name="eventTitle"
                value={eventForm.eventTitle}
                onChange={handleChange}
                placeholder="Walk, cook, rest"
                disabled={!wakeBedReady}
              />
              <Button type="submit" dirty={formDirty} disabled={!wakeBedReady}>
                Add event
              </Button>
              <Button type="button" variant="ghost" onClick={closeEventForm}>
                Cancel
              </Button>
            </TitleRow>
          </TitleField>
          <TimeRow>
            <TimePicker
              id="day-agenda-event-start"
              label="Event start time"
              value={eventForm.eventStart}
              onChange={(eventStart) => setEventForm((current) => ({ ...current, eventStart }))}
            />
            <TimePicker
              id="day-agenda-event-end"
              label="Event end time"
              value={eventForm.eventEnd}
              onChange={(eventEnd) => setEventForm((current) => ({ ...current, eventEnd }))}
            />
          </TimeRow>
          <CategoryField>
            <FieldLabel id="day-agenda-event-category-label">Category</FieldLabel>
            <CategoryOptions role="group" aria-labelledby="day-agenda-event-category-label">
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
                  id="day-agenda-event-custom-category"
                  name="customCategory"
                  type="text"
                  aria-label="Custom category"
                  value={eventForm.customCategory}
                  onChange={handleChange}
                  placeholder="Type a category"
                  maxLength={40}
                />
                <ColorPicker
                  id="day-agenda-event-custom-color"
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
              id="day-agenda-event-description"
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
  onAdd: PropTypes.func,
  wakeAt: PropTypes.string,
  bedAt: PropTypes.string
};

export default DayAgenda;
