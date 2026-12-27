import { useState } from "react";
import EventTimeFields from "./EventTimeFields";

const meta = {
  title: "Habits/EventTimeFields",
  component: EventTimeFields
};

export default meta;

const Interactive = ({ initial }) => {
  const [times, setTimes] = useState(initial);
  const [allDay, setAllDay] = useState(false);
  return (
    <EventTimeFields
      idPrefix="story-event"
      {...times}
      onChange={setTimes}
      allDay={allDay}
      onAllDayChange={setAllDay}
    />
  );
};

export const StartAndEnd = {
  render: () => <Interactive initial={{ start: "09:00", end: "09:30", duration: "" }} />
};

export const WithDuration = {
  render: () => <Interactive initial={{ start: "09:00", end: "10:00", duration: "1 hr" }} />
};
