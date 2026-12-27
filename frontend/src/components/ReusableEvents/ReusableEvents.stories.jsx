import { useState } from "react";
import DayAgenda from "../DayAgenda";
import { DailyScheduleGrid } from "../SchedulePage/SchedulePage.styles";
import ReusableEvents from "./ReusableEvents";

const meta = {
  title: "Habits/ReusableEvents",
  component: ReusableEvents
};

export default meta;

const sampleEvents = [
  { id: 1, title: "Walk", category: "dogs", category_color: null, daily_task: false },
  { id: 2, title: "Water plants", category: "growth", category_color: null, daily_task: true },
  { id: 3, title: "Practice", category: "music", category_color: null, daily_task: false }
];

const InteractiveReusableEvents = ({ initialEvents }) => {
  const [events, setEvents] = useState(initialEvents);
  const [items, setItems] = useState([]);
  const addItem = (item) => setItems((current) => [...current, { ...item, id: Date.now() }]);

  return (
    <DailyScheduleGrid>
      <DayAgenda
        title="Sun, Nov 22"
        items={items}
        onAdd={addItem}
        onDelete={(item) => setItems((current) => current.filter((entry) => entry.id !== item.id))}
      />
      <ReusableEvents
        events={events}
        dayLabel="Sun, Nov 22"
        onCreate={(event) => setEvents((current) => [...current, { ...event, id: Date.now() }])}
        onUpdate={(id, patch) =>
          setEvents((current) => current.map((event) => (event.id === id ? { ...event, ...patch } : event)))
        }
        onDelete={(event) => setEvents((current) => current.filter((entry) => entry.id !== event.id))}
        onSchedule={addItem}
      />
    </DailyScheduleGrid>
  );
};

export const Interactive = {
  render: () => <InteractiveReusableEvents initialEvents={sampleEvents} />
};

export const Empty = {
  render: () => <InteractiveReusableEvents initialEvents={[]} />
};
