import PropTypes from "prop-types";
import { useState } from "react";
import { PRESET_CATEGORIES, entryTint } from "../../utils/categories";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import {
  CategoryOption,
  CategoryOptions,
  CategoryTag,
  EntryChrome,
  EntryMeta,
  MiniActions,
  ScheduleEntryCard
} from "../ScheduleList/ScheduleList.styles";
import { Checkbox, Item, Picker, Title } from "./TodoItem.styles";

const TodoItem = ({ todo, onToggle, onDelete, onUpdate }) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const [picking, setPicking] = useState(false);
  const tint = entryTint(todo);
  const canUpdate = typeof onUpdate === "function";
  const hasCategory = Boolean(todo.category);

  const applyCategory = (category) => {
    if (!canUpdate) return;
    const next = todo.category === category ? null : category;
    onUpdate(todo, {
      category: next,
      category_color: null
    });
    setPicking(false);
  };

  return (
    <>
      <Item>
        <ScheduleEntryCard
          $open={picking}
          $category={todo.category || ""}
          $color={tint || undefined}
          data-entry-style={hasCategory ? "category" : "default"}
          data-testid="todo-entry"
        >
          <EntryChrome>
            <Checkbox
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo)}
              aria-label={`Complete ${todo.title}`}
            />
            <Title $completed={todo.completed}>{todo.title}</Title>
            <MiniActions>
              <Button
                variant="remove"
                aria-label="Remove"
                onClick={() => requestDelete(todo.title, () => onDelete(todo))}
              >
                ×
              </Button>
            </MiniActions>
          </EntryChrome>
          <EntryMeta>
            {hasCategory ? (
              <CategoryTag $category={todo.category} $color={tint || undefined}>
                {todo.category}
              </CategoryTag>
            ) : (
              <span>No category</span>
            )}
            {canUpdate ? (
              <Button
                type="button"
                variant="icon"
                aria-label={`Change category for ${todo.title}`}
                aria-expanded={picking}
                onClick={() => setPicking((open) => !open)}
              >
                {picking ? "×" : "◎"}
              </Button>
            ) : null}
          </EntryMeta>
          {picking && canUpdate ? (
            <Picker>
              <CategoryOptions role="group" aria-label={`Category for ${todo.title}`}>
                {PRESET_CATEGORIES.map((category) => {
                  const active = todo.category === category;
                  return (
                    <CategoryOption
                      key={category}
                      type="button"
                      $category={category}
                      $active={active}
                      aria-pressed={active}
                      onClick={() => applyCategory(category)}
                    >
                      {category}
                    </CategoryOption>
                  );
                })}
              </CategoryOptions>
            </Picker>
          ) : null}
        </ScheduleEntryCard>
      </Item>
      {dialog}
    </>
  );
};

TodoItem.propTypes = {
  todo: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    completed: PropTypes.bool.isRequired,
    category: PropTypes.string,
    category_color: PropTypes.string
  }).isRequired,
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onUpdate: PropTypes.func
};

export default TodoItem;
