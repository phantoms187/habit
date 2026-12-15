import TodoItem from "./TodoItem";

const meta = {
  title: "Habits/TodoItem",
  component: TodoItem,
  args: {
    todo: { id: 1, title: "Open the windows", completed: false, category: "growth" },
    onToggle: () => {},
    onDelete: () => {}
  }
};

export default meta;

export const Active = {};

export const Completed = {
  args: {
    todo: { id: 2, title: "Make tea", completed: true, category: "health" }
  }
};

export const WorkCategory = {
  args: {
    todo: { id: 3, title: "Deep work block", completed: false, category: "work" }
  }
};
