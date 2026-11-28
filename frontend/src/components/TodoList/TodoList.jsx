import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import Button from "../Button";
import Card from "../Card";
import { Input } from "../TextInput/TextInput.styles";
import TodoItem from "../TodoItem";
import {
  AddAction,
  AddLabel,
  AddToggleWrap,
  CloseLabel,
  Control,
  Empty,
  FadeForm,
  List
} from "./TodoList.styles";

const TodoList = ({ todos, onAdd, onToggle, onDelete }) => {
  const [adding, setAdding] = useState(() => todos.length === 0);
  const [title, setTitle] = useState("");
  const inputRef = useRef(null);
  const prevCount = useRef(todos.length);

  useEffect(() => {
    const count = todos.length;
    if (count === 0 && prevCount.current > 0) setAdding(true);
    if (count > 0 && prevCount.current === 0) setAdding(false);
    prevCount.current = count;
  }, [todos.length]);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const closeAdd = () => {
    setTitle("");
    setAdding(false);
  };

  const toggleAdd = () => {
    if (adding) closeAdd();
    else setAdding(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    onAdd(nextTitle);
    closeAdd();
  };

  return (
    <Card
      title="Tasks"
      subtitle="Keep the list short enough to finish"
      titleBump
      empty={todos.length === 0 && !adding}
      headerAction={
        <AddAction>
          <AddLabel
            type="button"
            $hidden={adding}
            tabIndex={adding ? -1 : 0}
            aria-hidden={adding || undefined}
            onClick={toggleAdd}
          >
            Add Task
          </AddLabel>
          <CloseLabel
            type="button"
            $hidden={!adding}
            tabIndex={adding ? 0 : -1}
            aria-hidden={!adding || undefined}
            onClick={toggleAdd}
          >
            close
          </CloseLabel>
          <AddToggleWrap $open={adding}>
            <Button
              type="button"
              variant="icon"
              aria-label={adding ? "close" : "Add Task"}
              aria-expanded={adding}
              onClick={toggleAdd}
            >
              +
            </Button>
          </AddToggleWrap>
        </AddAction>
      }
    >
      {todos.length === 0 ? <Empty>No todos yet. Add one small thing.</Empty> : null}
      {todos.length ? (
        <List>
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
          ))}
        </List>
      ) : null}
      <FadeForm $open={adding} onSubmit={handleSubmit} aria-hidden={!adding}>
        <Control>
          <Input
            ref={inputRef}
            id="new-todo"
            aria-label="New todo"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Write a letter, stretch, cook"
            tabIndex={adding ? 0 : -1}
          />
          <Button type="submit" variant="icon" aria-label="Save todo" tabIndex={adding ? 0 : -1}>
            ✓
          </Button>
        </Control>
      </FadeForm>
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
