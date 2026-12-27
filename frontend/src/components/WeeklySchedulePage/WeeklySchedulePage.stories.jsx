import { useState } from "react";
import { daysOfWeekSunday, formatLocalIsoDate } from "../../utils/localDate";
import { NotesSlot } from "../Dashboard/Dashboard.styles";
import DayAgenda from "../DayAgenda";
import NoteList from "../NoteList";
import { WeekBoard } from "./WeeklySchedulePage.styles";

const meta = {
  title: "Habits/WeeklySchedule",
  component: WeekBoard
};

export default meta;

const dates = daysOfWeekSunday("2026-11-22");

export const Interactive = {
  render: function InteractiveWeekBoard() {
    const [items, setItems] = useState([
      {
        id: 1,
        date: dates[0],
        title: "Walk",
        starts_at: "09:15",
        ends_at: "09:30",
        category: "dogs",
        description: "Park loop"
      },
      {
        id: 2,
        date: dates[2],
        title: "Holiday",
        starts_at: "00:01",
        ends_at: "23:58",
        category: "growth"
      },
      {
        id: 3,
        date: dates[6],
        title: "Saturday brunch",
        starts_at: "11:00",
        ends_at: "12:30",
        description: "With friends"
      }
    ]);
    const [notes, setNotes] = useState([{ id: 1, title: "Note", body: "Plan the week" }]);

    return (
      <WeekBoard aria-label="Weekly schedule">
        {dates.map((date) => (
          <DayAgenda
            key={date}
            isToday={date === dates[2]}
            title={formatLocalIsoDate(date, { weekday: "short", month: "short", day: "numeric" })}
            items={items.filter((item) => item.date === date)}
            onUpdate={(id, patch) =>
              setItems((current) =>
                current.map((item) => (item.id === id ? { ...item, ...patch } : item))
              )
            }
            onDelete={(item) =>
              setItems((current) => current.filter((entry) => entry.id !== item.id))
            }
          />
        ))}
        <NotesSlot>
          <NoteList
            notes={notes}
            onAdd={(note) => setNotes((current) => [...current, { ...note, id: Date.now() }])}
            onDelete={(note) =>
              setNotes((current) => current.filter((entry) => entry.id !== note.id))
            }
          />
        </NotesSlot>
      </WeekBoard>
    );
  }
};
