import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { Input } from "../TextInput/TextInput.styles";
import TodoItem from "../TodoItem";
import { Control, Empty, Form, List } from "./TodoList.styles";

const TodoList = ({ todos, onAdd, onToggle, onDelete }) => {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    onAdd(nextTitle);
    setTitle("");
    setAdding(false);
  };

  return (
    <Card
      title="Tasks"
      subtitle="Keep the list short enough to finish"
      titleBump
      headerAction={
        <Button
          type="button"
          variant="icon"
          aria-label="Add"
          aria-expanded={adding}
          onClick={() => setAdding((open) => !open)}
        >
          +
        </Button>
      }
    >
      {todos.length === 0 ? (
        <Empty>No todos yet. Add one small thing.</Empty>
      ) : (
        <List>
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </List>
      )}
      {adding ? (
        <Form onSubmit={handleSubmit}>
          <Control>
            <Input
              ref={inputRef}
              id="new-todo"
              aria-label="New todo"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Write a letter, stretch, cook"
            />
            <Button type="submit" variant="icon" aria-label="Save todo">
              ✓
            </Button>
          </Control>
        </Form>
      ) : null}
    </Card>
  );
};

TodoList.propTypes = {
  todos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      completed: PropTypes.bool.isRequired
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default TodoList;
