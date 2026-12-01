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

const DEFAULT_EMPTY = "No todos yet. Add one small thing.";

const TodoList = ({ todos, onAdd, onToggle, onDelete, showAdd = true, empty = DEFAULT_EMPTY }) => {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const closeAdd = () => {
    setTitle("");
    setAdding(false);
  };

  useEffect(() => {
    if (!showAdd) {
      setTitle("");
      setAdding(false);
    }
  }, [showAdd]);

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
        showAdd ? (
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
        ) : null
      }
    >
      {todos.length === 0 && empty ? <Empty>{empty}</Empty> : null}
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
  onDelete: PropTypes.func.isRequired,
  showAdd: PropTypes.bool,
  empty: PropTypes.string
};

export default TodoList;
