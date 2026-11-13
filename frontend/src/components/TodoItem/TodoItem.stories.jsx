import TodoItem from "./TodoItem";

const meta = {
  title: "Habits/TodoItem",
  component: TodoItem,
  args: {
    todo: { id: 1, title: "Open the windows", completed: false },
    onToggle: () => {},
    onDelete: () => {}
  }
};

export default meta;

export const Active = {};

export const Completed = {
  args: {
    todo: { id: 2, title: "Make tea", completed: true }
  }
};
