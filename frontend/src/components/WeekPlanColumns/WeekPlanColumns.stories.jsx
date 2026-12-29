import { useRef, useState } from "react";
import WeekPlanColumns from "./WeekPlanColumns";

const meta = {
  title: "Habits/WeekPlanColumns",
  component: WeekPlanColumns
};

export default meta;

const Interactive = ({ initial }) => {
  const [plans, setPlans] = useState(initial);
  const nextId = useRef(100);

  return (
    <WeekPlanColumns
      weekStart="2026-12-27"
      plans={plans}
      onAdd={(kind, title) => {
        const category = kind.replace("plan_", "");
        const id = nextId.current;
        nextId.current += 1;
        setPlans((current) => ({
          ...current,
          [category]: [{ id, title }, ...(current[category] || [])]
        }));
      }}
      onDelete={(removed) =>
        setPlans((current) =>
          Object.fromEntries(
            Object.entries(current).map(([category, items]) => [
              category,
              items.filter((item) => item.id !== removed.id)
            ])
          )
        )
      }
    />
  );
};

export const WithEntries = {
  render: () => (
    <Interactive
      initial={{
        personal: [{ id: 1, title: "Read before bed" }],
        work: [{ id: 2, title: "Finish the proposal" }],
        family: [{ id: 3, title: "Call home Sunday" }],
        dogs: [{ id: 4, title: "Long walk Saturday" }]
      }}
    />
  )
};

export const Empty = {
  render: () => <Interactive initial={{}} />
};
