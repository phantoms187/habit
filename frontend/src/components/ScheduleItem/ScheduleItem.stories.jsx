import ScheduleItem from "./ScheduleItem";

const meta = {
  title: "Habits/ScheduleItem",
  component: ScheduleItem,
  args: {
    item: { id: 1, title: "Morning stretch", starts_at: "07:30", ends_at: "07:45" },
    onDelete: () => {}
  }
};

export default meta;

export const Default = {};
