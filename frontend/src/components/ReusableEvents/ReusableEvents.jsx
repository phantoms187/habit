import { Fragment, useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useIsMobileViewport } from "../../hooks/useIsMobileViewport";
import { statusErrorMessage } from "../../utils/apiErrorDisplay";
import { DEFAULT_CUSTOM_COLOR, PRESET_CATEGORIES, entryTint } from "../../utils/categories";
import Button from "../Button";
import Card from "../Card";
import { useConfirmDelete } from "../ConfirmDialog";
import {
  AllDayCheck,
  DailyTaskCheck,
  Empty,
  InlineEntryChrome,
  TimeRowWithAllDay
} from "../DayAgenda/DayAgenda.styles";
import {
  AddAction,
  AddEvent,
  AddLabel,
  AddToggleWrap,
  BoundsPrompt,
  CategoryField,
  CategoryOption,
  CategoryOptions,
  CategoryTag,
  CloseLabel,
  ColorPicker,
  CustomCategoryRow,
  FieldLabel,
  MiniActions,
  TitleField,
  TitleRow,
  TitleToggle
} from "../ScheduleList/ScheduleList.styles";
import { Input } from "../TextInput/TextInput.styles";
import TimePicker from "../TimePicker/TimePicker";
import { emptyForm, formFromEvent, payloadFromForm, scheduleItemFromEvent } from "./reusableEvent";
import {
  EventEntry,
  EventStack,
  FormActions,
  PanelStatus,
  TimeForm,
  TimeFormHeading
} from "./ReusableEvents.styles";

const emptyTime = { start: "", end: "", allDay: false };

const focusSoon = (ref, selector) => {
  requestAnimationFrame(() => {
    ref.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
    ref.current?.querySelector(selector)?.focus();
  });
};

const ReusableEvents = ({
  events,
  dayLabel,
  status = "",
  error = "",
  onCreate,
  onUpdate,
  onDelete,
  onSchedule
}) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const compact = useIsMobileViewport();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [baseline, setBaseline] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [schedulingId, setSchedulingId] = useState(null);
  const [time, setTime] = useState(emptyTime);
  const [timeError, setTimeError] = useState("");
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);
  const timeRef = useRef(null);
  const busy = useRef(false);

  const formDirty = JSON.stringify(payloadFromForm(form)) !== JSON.stringify(payloadFromForm(baseline));

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setBaseline(emptyForm);
    setFormError("");
  };

  const closeTime = () => {
    setSchedulingId(null);
    setTime(emptyTime);
    setTimeError("");
  };

  useEffect(() => {
    if (schedulingId != null && !events.some((event) => event.id === schedulingId)) closeTime();
    if (editingId != null && !events.some((event) => event.id === editingId)) closeForm();
  }, [events, schedulingId, editingId]);

  const openForm = (event = null) => {
    const next = event ? formFromEvent(event) : emptyForm;
    closeTime();
    setEditingId(event ? event.id : null);
    setForm(next);
    setBaseline(next);
    setFormError("");
    setFormOpen(true);
    focusSoon(formRef, "#reusable-event-title");
  };

  const toggleForm = () => {
    if (formOpen) closeForm();
    else openForm();
  };

  const toggleTime = (event) => {
    if (schedulingId === event.id) {
      closeTime();
      return;
    }
    closeForm();
    setSchedulingId(event.id);
    setTime(emptyTime);
    setTimeError("");
    focusSoon(timeRef, "#reusable-event-start");
  };

  const patchForm = (patch) => setForm((current) => ({ ...current, ...patch }));

  const save = async (action, setError, done) => {
    if (busy.current) return;
    busy.current = true;
    setSaving(true);
    setError("");
    try {
      await action();
      done();
    } catch (saveError) {
      setError(statusErrorMessage(saveError) || "Couldn't save that event.");
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const submitForm = (submitEvent) => {
    submitEvent.preventDefault();
    const payload = payloadFromForm(form);
    if (!payload.title) {
      setFormError("Add an event title.");
      return;
    }
    save(
      () => (editingId != null ? onUpdate(editingId, payload) : onCreate(payload)),
      setFormError,
      closeForm
    );
  };

  const submitTime = (submitEvent, event) => {
    submitEvent.preventDefault();
    if (!time.allDay && !time.start) {
      setTimeError("Pick or type a start time.");
      return;
    }
    save(() => onSchedule(scheduleItemFromEvent(event, time)), setTimeError, closeTime);
  };

  const empty = events.length === 0 && !formOpen;

  return (
    <Card
      title="Reusable Events"
      empty={empty}
      flushHeader
      overflowVisible
      headerAction={
        <AddAction>
          <AddLabel
            type="button"
            $hidden={formOpen}
            tabIndex={formOpen ? -1 : 0}
            aria-hidden={formOpen || undefined}
            onClick={toggleForm}
          >
            Add Reusable
          </AddLabel>
          <CloseLabel
            type="button"
            $hidden={!formOpen}
            tabIndex={formOpen ? 0 : -1}
            aria-hidden={!formOpen || undefined}
            aria-label="close reusable event form"
            onClick={toggleForm}
          >
            close
          </CloseLabel>
          <AddToggleWrap $open={formOpen}>
            <Button
              type="button"
              variant="icon"
              aria-label={formOpen ? "close reusable event form" : "Add Reusable"}
              aria-expanded={formOpen}
              onClick={toggleForm}
            >
              +
            </Button>
          </AddToggleWrap>
        </AddAction>
      }
    >
      {status ? <PanelStatus>{status}</PanelStatus> : null}
      {error ? (
        <PanelStatus $error role="alert">
          {error}
        </PanelStatus>
      ) : null}
      {events.length === 0 ? (
        status || error ? null : (
          <Empty $spaced>No reusable events yet. Save one here to add it to any day.</Empty>
        )
      ) : (
        <EventStack $spaced>
          {events.map((event) => {
            const tint = entryTint(event);
            const scheduling = schedulingId === event.id;
            return (
              <Fragment key={event.id}>
                <EventEntry
                  $category={event.category || ""}
                  $color={tint}
                  onClick={(clickEvent) => {
                    if (!clickEvent.target.closest("button")) toggleTime(event);
                  }}
                >
                  <InlineEntryChrome>
                    <TitleToggle
                      type="button"
                      aria-expanded={scheduling}
                      title={`Add ${event.title} to ${dayLabel}`}
                      onClick={() => toggleTime(event)}
                    >
                      {event.title}
                    </TitleToggle>
                    {event.category ? (
                      <CategoryTag $category={event.category} $color={tint || undefined}>
                        {event.category}
                      </CategoryTag>
                    ) : null}
                    {compact ? null : (
                      <MiniActions>
                        <Button
                          variant="icon"
                          aria-label={`Edit reusable event ${event.title}`}
                          onClick={() => openForm(event)}
                        >
                          ✎
                        </Button>
                        <Button
                          variant="remove"
                          aria-label={`Remove reusable event ${event.title}`}
                          onClick={() => requestDelete(event.title, () => onDelete(event))}
                        >
                          ×
                        </Button>
                      </MiniActions>
                    )}
                  </InlineEntryChrome>
                </EventEntry>
                {scheduling ? (
                  <TimeForm
                    ref={timeRef}
                    aria-label={`Schedule ${event.title}`}
                    onSubmit={(submitEvent) => submitTime(submitEvent, event)}
                  >
                    <TimeFormHeading as="p">
                      Add {event.title} to {dayLabel}
                    </TimeFormHeading>
                    {timeError ? <BoundsPrompt role="alert">{timeError}</BoundsPrompt> : null}
                    <TimeRowWithAllDay>
                      <TimePicker
                        id="reusable-event-start"
                        label="Start time"
                        value={time.allDay ? "" : time.start}
                        disabled={time.allDay}
                        onChange={(start) => setTime((current) => ({ ...current, start }))}
                      />
                      <TimePicker
                        id="reusable-event-end"
                        label="End time"
                        value={time.allDay ? "" : time.end}
                        disabled={time.allDay}
                        onChange={(end) => setTime((current) => ({ ...current, end }))}
                      />
                      <AllDayCheck>
                        <input
                          type="checkbox"
                          checked={time.allDay}
                          onChange={(changeEvent) => {
                            const { checked } = changeEvent.target;
                            setTime((current) => ({ ...current, allDay: checked }));
                          }}
                        />
                        all day
                      </AllDayCheck>
                    </TimeRowWithAllDay>
                    <FormActions>
                      <Button type="submit" disabled={saving}>
                        Add to schedule
                      </Button>
                      <Button type="button" variant="ghost" onClick={closeTime}>
                        Cancel
                      </Button>
                      {compact ? (
                        <>
                          <Button
                            type="button"
                            variant="ghost"
                            aria-label={`Edit reusable event ${event.title}`}
                            onClick={() => openForm(event)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            aria-label={`Delete reusable event ${event.title}`}
                            onClick={() => requestDelete(event.title, () => onDelete(event))}
                          >
                            Delete
                          </Button>
                        </>
                      ) : null}
                    </FormActions>
                  </TimeForm>
                ) : null}
              </Fragment>
            );
          })}
        </EventStack>
      )}
      {formOpen ? (
        <AddEvent ref={formRef} aria-label="Reusable event details" onSubmit={submitForm}>
          {formError ? <BoundsPrompt role="alert">{formError}</BoundsPrompt> : null}
          <TitleField>
            <FieldLabel htmlFor="reusable-event-title">Reusable event title</FieldLabel>
            <TitleRow>
              <Input
                id="reusable-event-title"
                name="title"
                value={form.title}
                onChange={(changeEvent) => patchForm({ title: changeEvent.target.value })}
                placeholder="Walk, cook, rest"
              />
              <Button type="submit" dirty={formDirty} disabled={saving}>
                {editingId != null ? "Save" : "Add reusable"}
              </Button>
              <Button type="button" variant="ghost" onClick={closeForm}>
                Cancel
              </Button>
            </TitleRow>
          </TitleField>
          <DailyTaskCheck title="Daily tasks appear only in the daily schedule">
            <input
              type="checkbox"
              name="dailyTask"
              checked={form.dailyTask}
              onChange={(changeEvent) => patchForm({ dailyTask: changeEvent.target.checked })}
            />
            daily task
          </DailyTaskCheck>
          <CategoryField>
            <FieldLabel id="reusable-event-category-label">Category</FieldLabel>
            <CategoryOptions role="group" aria-labelledby="reusable-event-category-label">
              {PRESET_CATEGORIES.map((category) => {
                const active = !form.customOpen && form.category === category;
                return (
                  <CategoryOption
                    key={category}
                    type="button"
                    $category={category}
                    $active={active}
                    aria-pressed={active}
                    onClick={() =>
                      patchForm({
                        category,
                        customOpen: false,
                        customCategory: "",
                        customColor: DEFAULT_CUSTOM_COLOR
                      })
                    }
                  >
                    {category}
                  </CategoryOption>
                );
              })}
              <Button
                type="button"
                variant="icon"
                aria-label="Add custom category"
                aria-pressed={form.customOpen}
                onClick={() => patchForm({ category: "", customOpen: true })}
              >
                +
              </Button>
            </CategoryOptions>
            {form.customOpen ? (
              <CustomCategoryRow>
                <Input
                  id="reusable-event-custom-category"
                  name="customCategory"
                  type="text"
                  aria-label="Custom category"
                  value={form.customCategory}
                  onChange={(changeEvent) => patchForm({ customCategory: changeEvent.target.value })}
                  placeholder="Type a category"
                  maxLength={40}
                />
                <ColorPicker
                  id="reusable-event-custom-color"
                  aria-label="Custom category color"
                  value={form.customColor || DEFAULT_CUSTOM_COLOR}
                  onChange={(changeEvent) => patchForm({ customColor: changeEvent.target.value })}
                />
              </CustomCategoryRow>
            ) : null}
          </CategoryField>
        </AddEvent>
      ) : null}
      {dialog}
    </Card>
  );
};

ReusableEvents.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      category: PropTypes.string,
      category_color: PropTypes.string,
      daily_task: PropTypes.bool
    })
  ).isRequired,
  /** Label of the selected day, e.g. "Sun, Nov 22". */
  dayLabel: PropTypes.string.isRequired,
  status: PropTypes.string,
  error: PropTypes.string,
  onCreate: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  /** Receives a schedule item payload built from the reusable event. */
  onSchedule: PropTypes.func.isRequired
};

export default ReusableEvents;
