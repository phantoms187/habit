import { useState } from "react";
import DayAgenda from "./DayAgenda";

const meta = {
  title: "Habits/DayAgenda",
  component: DayAgenda
};

export default meta;

export const Interactive = {
  render: function InteractiveDayAgenda() {
    const [items, setItems] = useState([
      {
        id: 1,
        title: "Walk",
        starts_at: "09:15",
        ends_at: "09:30",
        category: "dogs",
        description: "Park loop"
      },
      {
        id: 2,
        title: "Holiday",
        starts_at: "00:01",
        ends_at: "23:58",
        category: "growth"
      }
    ]);

    return (
      <DayAgenda
        title="Sun, Nov 22"
        items={items}
        wakeAt="07:00"
        bedAt="22:00"
        onAdd={(item) => setItems((current) => [...current, { ...item, id: Date.now() }])}
        onUpdate={(id, patch) =>
          setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)))
        }
        onDelete={(item) => setItems((current) => current.filter((entry) => entry.id !== item.id))}
      />
    );
  }
};
