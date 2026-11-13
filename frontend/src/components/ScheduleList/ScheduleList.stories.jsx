import { useState } from "react";
import ScheduleList from "./ScheduleList";

const meta = {
  title: "Habits/ScheduleList",
  component: ScheduleList
};

export default meta;

export const Interactive = {
  render: function InteractiveSchedule() {
    const [items, setItems] = useState([
      { id: 1, title: "Deep work", starts_at: "09:00", ends_at: "11:30" }
    ]);

    return (
      <ScheduleList
        items={items}
        onAdd={(item) => setItems((current) => [...current, { ...item, id: Date.now() }])}
        onDelete={(item) => setItems((current) => current.filter((entry) => entry.id !== item.id))}
      />
    );
  }
};
