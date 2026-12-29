import { useRef, useState } from "react";
import WeeklyBoard, { LastWeekReview } from "./WeeklyBoard";

const meta = {
  title: "Habits/WeeklyBoard",
  component: WeeklyBoard
};

export default meta;

const Interactive = ({ initial }) => {
  const [items, setItems] = useState(initial);
  const nextId = useRef(initial.length + 1);
  const byKind = (kind) => items.filter((item) => item.kind === kind);

  return (
    <LastWeekReview
      weekStart="2026-12-27"
      bigWins={byKind("big_win")}
      improvements={byKind("improvement")}
      onAdd={(kind, title) => {
        const id = nextId.current;
        nextId.current += 1;
        setItems((current) => [{ id, kind, title }, ...current]);
      }}
      onDelete={(removed) =>
        setItems((current) => current.filter((item) => item.id !== removed.id))
      }
    />
  );
};

export const WithEntries = {
  render: () => (
    <Interactive
      initial={[
        { id: 1, kind: "big_win", title: "Walked every morning" },
        { id: 2, kind: "improvement", title: "Plan tomorrow before bed" }
      ]}
    />
  )
};

export const Empty = {
  render: () => <Interactive initial={[]} />
};
