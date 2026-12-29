import { useRef, useState } from "react";
import { PLAN_CATEGORIES } from "../WeekPlanColumns/WeekPlanColumns";
import WeeklyBoard, { LastWeekReview, UpcomingWeekPlan } from "./WeeklyBoard";
import { WeeklyBoardGrid } from "./WeeklyBoard.styles";

const meta = {
  title: "Habits/WeeklyBoard",
  component: WeeklyBoard
};

export default meta;

const Interactive = ({ initial }) => {
  const [items, setItems] = useState(initial);
  const nextId = useRef(initial.length + 1);
  const byKind = (kind) => items.filter((item) => item.kind === kind);
  const handlers = {
    weekStart: "2026-12-27",
    onAdd: (kind, title) => {
      const id = nextId.current;
      nextId.current += 1;
      setItems((current) => [{ id, kind, title }, ...current]);
    },
    onDelete: (removed) =>
      setItems((current) => current.filter((item) => item.id !== removed.id))
  };

  return (
    <WeeklyBoardGrid>
      <LastWeekReview
        {...handlers}
        bigWins={byKind("big_win")}
        improvements={byKind("improvement")}
      />
      <UpcomingWeekPlan
        {...handlers}
        plans={Object.fromEntries(
          PLAN_CATEGORIES.map((category) => [category, byKind(`plan_${category}`)])
        )}
      />
    </WeeklyBoardGrid>
  );
};

export const WithEntries = {
  render: () => (
    <Interactive
      initial={[
        { id: 1, kind: "big_win", title: "Walked every morning" },
        { id: 2, kind: "improvement", title: "Plan tomorrow before bed" },
        { id: 3, kind: "plan_dogs", title: "Long walk Saturday" }
      ]}
    />
  )
};

export const Empty = {
  render: () => <Interactive initial={[]} />
};
