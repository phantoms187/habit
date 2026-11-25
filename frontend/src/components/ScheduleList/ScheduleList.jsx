import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import TextArea from "../TextArea";
import { Input } from "../TextInput/TextInput.styles";
import TimePicker, { formatClock } from "../TimePicker/TimePicker";
import {
  AddEvent,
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
  MiniRemove,
  Panel,
  Popover,
  Square,
  TitleToggle,
  Timeline
} from "./ScheduleList.styles";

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
  eventDescription: ""
};

const ScheduleList = ({
  items,
  onAdd,
  onDelete,
  wakeAt = "07:11",
  bedAt = "00:11",
  onWakeChange = () => {},
  onBedChange = () => {}
}) => {
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [openId, setOpenId] = useState(null);
  const openEntryRef = useRef(null);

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

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!eventForm.eventTitle.trim() || !eventForm.eventStart) return;
    onAdd({
      title: eventForm.eventTitle.trim(),
      starts_at: eventForm.eventStart,
      ends_at: eventForm.eventEnd || null,
      description: eventForm.eventDescription.trim()
    });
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
                  <MiniRemove>
                    <Button
                      variant="remove"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => onDelete(item)}
                    >
                      ×
                    </Button>
                  </MiniRemove>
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
      <AddEvent onSubmit={handleSubmit}>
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
            <Button type="submit">Add event</Button>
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
      description: PropTypes.string
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  wakeAt: PropTypes.string,
  bedAt: PropTypes.string,
  onWakeChange: PropTypes.func,
  onBedChange: PropTypes.func
};

export default ScheduleList;
