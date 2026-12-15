import { useState } from "react";
import TodoList from "./TodoList";

const meta = {
  title: "Habits/TodoList",
  component: TodoList
};

export default meta;

export const Interactive = {
  render: function InteractiveList() {
    const [todos, setTodos] = useState([
      { id: 1, title: "Water plants", completed: true },
      { id: 2, title: "Read ten pages", completed: false }
    ]);

    return (
      <TodoList
        todos={todos}
        onAdd={(todo) =>
          setTodos((current) => [
            {
              id: Date.now(),
              title: todo.title,
              completed: false,
              category: todo.category,
              category_color: todo.category_color
            },
            ...current
          ])
        }
        onToggle={(todo) =>
          setTodos((current) =>
            current.map((item) => (item.id === todo.id ? { ...item, completed: !item.completed } : item))
          )
        }
        onDelete={(todo) => setTodos((current) => current.filter((item) => item.id !== todo.id))}
      />
    );
  }
};
