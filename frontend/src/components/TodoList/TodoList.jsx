import { useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { Input } from "../TextInput/TextInput.styles";
import TodoItem from "../TodoItem";
import { Control, Empty, FieldLabel, Form, List } from "./TodoList.styles";

const TodoList = ({ todos, onAdd, onToggle, onDelete }) => {
  const [title, setTitle] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    onAdd(nextTitle);
    setTitle("");
  };

  return (
    <Card title="Tasks" subtitle="Keep the list short enough to finish">
      {todos.length === 0 ? (
        <Empty>No todos yet. Add one small thing.</Empty>
      ) : (
        <List>
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </List>
      )}
      <Form onSubmit={handleSubmit}>
        <FieldLabel htmlFor="new-todo">New todo</FieldLabel>
        <Control>
          <Input
            id="new-todo"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Write a letter, stretch, cook"
          />
          <Button type="submit" variant="icon" aria-label="Add">
            +
          </Button>
        </Control>
      </Form>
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
