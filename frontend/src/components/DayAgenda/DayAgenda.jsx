import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";
import { PRESET_CATEGORIES, DEFAULT_CUSTOM_COLOR } from "../../utils/categories";
import { allDayScheduleTimes, isAllDayEvent } from "../../utils/allDay";
import Button from "../Button";
import Card from "../Card";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import TimePicker from "../TimePicker/TimePicker";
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
  TitleField,
  TitleRow
} from "../ScheduleList/ScheduleList.styles";
import DayAgendaEntry from "./DayAgendaEntry";
import { AllDayCheck, DailyTaskCheck, Empty, Stack, TimeRowWithAllDay } from "./DayAgenda.styles";

const emptyEvent = {
  eventTitle: "",
  eventStart: "",
  eventEnd: "",
  eventDescription: "",
  category: "",
  customCategory: "",
  customColor: DEFAULT_CUSTOM_COLOR,
  customOpen: false,
  allDay: false,
  dailyTask: false
};

const formSnapshot = (form) =>
  JSON.stringify({
    eventTitle: form.eventTitle.trim(),
    eventStart: form.eventStart || "",
    eventEnd: form.eventEnd || "",
    eventDescription: form.eventDescription.trim(),
    category: form.customOpen ? form.customCategory.trim() : form.category || "",
    customColor: form.customOpen ? (form.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase() : "",
    customOpen: Boolean(form.customOpen),
    allDay: Boolean(form.allDay),
    dailyTask: Boolean(form.dailyTask)
  });

const sortByStart = (items) =>
  [...items].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));

const formFromItem = (item) => {
  const isPreset = PRESET_CATEGORIES.includes(item.category);
  const isCustom = Boolean(item.category && !isPreset);
  const allDay = isAllDayEvent(item);
  return {
    eventTitle: item.title || "",
    eventStart: allDay ? "" : item.starts_at || "",
    eventEnd: allDay ? "" : item.ends_at || "",
    eventDescription: item.description || "",
    category: isPreset ? item.category : "",
    customCategory: isCustom ? item.category : "",
    customColor: isCustom ? item.category_color || DEFAULT_CUSTOM_COLOR : DEFAULT_CUSTOM_COLOR,
    customOpen: isCustom,
    allDay,
    dailyTask: Boolean(item.daily_task)
  };
};

const DayAgenda = ({ title, items, onDelete, onAdd, onUpdate, onOpenDay, openDayLabel, isToday = false }) => {
  const sorted = sortByStart(items);
  const canAdd = typeof onAdd === "function";
  const canEdit = typeof onUpdate === "function";
  const compact = useIsMobileViewport();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [formBaseline, setFormBaseline] = useState(() => formSnapshot(emptyEvent));
  const [formError, setFormError] = useState("");
  const formRef = useRef(null);
  const empty = sorted.length === 0 && !formOpen;
  const formDirty = formSnapshot(eventForm) !== formBaseline;
  const timesDisabled = eventForm.allDay;

  useEffect(() => {
    if (canAdd || editingId != null || !formOpen) return;
    setFormOpen(false);
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
    setFormError("");
  }, [canAdd, editingId, formOpen]);

  const closeEventForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setFormError("");
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
  };

  const openEventForm = () => {
    setEditingId(null);
    setEventForm(emptyEvent);
    setFormBaseline(formSnapshot(emptyEvent));
    setFormError("");
    setFormOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector("#day-agenda-event-title")?.focus();
    });
  };

  const startEdit = (item) => {
    const nextForm = formFromItem(item);
    setEditingId(item.id);
    setFormOpen(true);
    setEventForm(nextForm);
    setFormBaseline(formSnapshot(nextForm));
    setFormError("");
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector("#day-agenda-event-title")?.focus();
    });
  };

  const toggleAdd = () => {
    if (formOpen && editingId == null) closeEventForm();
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
    if (!eventForm.eventTitle.trim()) {
      setFormError("Add an event title.");
      return;
    }
    if (!eventForm.allDay && !eventForm.eventStart) {
      setFormError("Pick or type a start time.");
      return;
    }
    const isCustom = Boolean(eventForm.customOpen && selectedCategory);
    const times = eventForm.allDay
      ? allDayScheduleTimes()
      : { starts_at: eventForm.eventStart, ends_at: eventForm.eventEnd || null };
    const payload = {
      title: eventForm.eventTitle.trim(),
      starts_at: times.starts_at,
      ends_at: times.ends_at,
      description: eventForm.eventDescription.trim(),
      category: selectedCategory || null,
      category_color: isCustom
        ? (eventForm.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase()
        : null,
      daily_task: Boolean(eventForm.dailyTask)
    };
    if (editingId != null) {
      onUpdate?.(editingId, payload);
    } else {
      onAdd(payload);
    }
    closeEventForm();
  };

  // Leave events, their details and the edit form alone; only the card's own space opens the day.
  const openDayHandlers = onOpenDay
    ? {
        tabIndex: 0,
        "aria-label": openDayLabel,
        "data-open-day": formOpen ? "false" : "true",
        onClick: (event) => {
          const { target, currentTarget } = event;
          if (formOpen || !currentTarget.contains(target)) return;
          if (target.closest("[data-agenda-entry], form")) return;
          onOpenDay();
        },
        onKeyDown: (event) => {
          if (formOpen || event.target !== event.currentTarget) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpenDay();
          }
        }
      }
    : undefined;

  return (
    <Card
      surfaceProps={isToday ? { ...openDayHandlers, "aria-current": "date" } : openDayHandlers}
      title={title}
      empty={empty}
      flushHeader
      overflowVisible={canAdd || formOpen}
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
      {sorted.length === 0 ? (
        <Empty $spaced>Nothing scheduled.</Empty>
      ) : (
        <Stack $spaced>
          {sorted.map((item) => (
            <DayAgendaEntry
              key={item.id}
              item={item}
              compact={compact}
              inlineDetails
              onDelete={onDelete}
              onEdit={canEdit ? startEdit : undefined}
            />
          ))}
        </Stack>
      )}
      {(canAdd || editingId != null) && formOpen ? (
        <AddEvent ref={formRef} onSubmit={handleSubmit}>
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
              />
              <Button type="submit" dirty={formDirty}>
                {editingId != null ? "Save" : "Add event"}
              </Button>
              <Button type="button" variant="ghost" onClick={closeEventForm}>
                Cancel
              </Button>
            </TitleRow>
          </TitleField>
          <TimeRowWithAllDay>
            <TimePicker
              id="day-agenda-event-start"
              label="Event start time"
              value={eventForm.allDay ? "" : eventForm.eventStart}
              disabled={timesDisabled}
              onChange={(eventStart) => setEventForm((current) => ({ ...current, eventStart }))}
            />
            <TimePicker
              id="day-agenda-event-end"
              label="Event end time"
              value={eventForm.allDay ? "" : eventForm.eventEnd}
              disabled={timesDisabled}
              onChange={(eventEnd) => setEventForm((current) => ({ ...current, eventEnd }))}
            />
            <AllDayCheck>
              <input
                type="checkbox"
                checked={eventForm.allDay}
                onChange={(event) =>
                  setEventForm((current) => ({ ...current, allDay: event.target.checked }))
                }
              />
              all day
            </AllDayCheck>
          </TimeRowWithAllDay>
          <DailyTaskCheck title="Daily tasks appear only in the daily schedule">
            <input
              type="checkbox"
              name="dailyTask"
              checked={eventForm.dailyTask}
              onChange={(event) =>
                setEventForm((current) => ({ ...current, dailyTask: event.target.checked }))
              }
            />
            daily task
          </DailyTaskCheck>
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
      starts_at: PropTypes.string,
      ends_at: PropTypes.string,
      category: PropTypes.string,
      category_color: PropTypes.string,
      daily_task: PropTypes.bool
    })
  ).isRequired,
  onDelete: PropTypes.func.isRequired,
  onAdd: PropTypes.func,
  onUpdate: PropTypes.func,
  /** Opens this day when the card's empty space is clicked or activated by keyboard. */
  onOpenDay: PropTypes.func,
  openDayLabel: PropTypes.string,
  /** Marks the card as the user's local today. */
  isToday: PropTypes.bool
};

export default DayAgenda;
