import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  DEFAULT_CUSTOM_COLOR,
  PRESET_CATEGORIES
} from "../../utils/categories";
import Button from "../Button";
import Card from "../Card";
import {
  CategoryField,
  CategoryOption,
  CategoryOptions,
  ColorPicker,
  CustomCategoryRow,
  FieldLabel
} from "../ScheduleList/ScheduleList.styles";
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

const emptyCategoryForm = {
  category: "",
  customCategory: "",
  customColor: DEFAULT_CUSTOM_COLOR,
  customOpen: false
};

const TodoList = ({
  todos,
  onAdd,
  onToggle,
  onDelete,
  onUpdate,
  showAdd = true,
  empty = DEFAULT_EMPTY
}) => {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const inputRef = useRef(null);

  useEffect(() => {
    if (adding) inputRef.current?.focus();
  }, [adding]);

  const closeAdd = () => {
    setTitle("");
    setCategoryForm(emptyCategoryForm);
    setAdding(false);
  };

  useEffect(() => {
    if (!showAdd) {
      setTitle("");
      setCategoryForm(emptyCategoryForm);
      setAdding(false);
    }
  }, [showAdd]);

  const toggleAdd = () => {
    if (adding) closeAdd();
    else setAdding(true);
  };

  const selectPreset = (category) => {
    setCategoryForm({
      category,
      customOpen: false,
      customCategory: "",
      customColor: DEFAULT_CUSTOM_COLOR
    });
  };

  const openCustom = () => {
    setCategoryForm((current) => ({
      ...current,
      category: "",
      customOpen: true,
      customColor: current.customColor || DEFAULT_CUSTOM_COLOR
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextTitle = title.trim();
    if (!nextTitle) return;
    const selectedCategory = categoryForm.customOpen
      ? categoryForm.customCategory.trim()
      : categoryForm.category;
    const isCustom = categoryForm.customOpen && Boolean(selectedCategory);
    onAdd({
      title: nextTitle,
      category: selectedCategory || null,
      category_color: isCustom
        ? (categoryForm.customColor || DEFAULT_CUSTOM_COLOR).toUpperCase()
        : null
    });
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
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onUpdate={onUpdate}
            />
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
        {adding ? (
          <CategoryField>
            <FieldLabel id="todo-category-label">Category</FieldLabel>
            <CategoryOptions role="group" aria-labelledby="todo-category-label">
              {PRESET_CATEGORIES.map((category) => {
                const active = !categoryForm.customOpen && categoryForm.category === category;
                return (
                  <CategoryOption
                    key={category}
                    type="button"
                    $category={category}
                    $active={active}
                    aria-pressed={active}
                    onClick={() => selectPreset(category)}
                  >
                    {category}
                  </CategoryOption>
                );
              })}
              <Button
                type="button"
                variant="icon"
                aria-label="Add custom category"
                aria-pressed={categoryForm.customOpen}
                onClick={openCustom}
              >
                +
              </Button>
            </CategoryOptions>
            {categoryForm.customOpen ? (
              <CustomCategoryRow>
                <Input
                  id="todo-custom-category"
                  name="customCategory"
                  type="text"
                  aria-label="Custom category"
                  value={categoryForm.customCategory}
                  onChange={(event) =>
                    setCategoryForm((current) => ({
                      ...current,
                      customCategory: event.target.value
                    }))
                  }
                  placeholder="Type a category"
                  maxLength={40}
                />
                <ColorPicker
                  id="todo-custom-color"
                  aria-label="Custom category color"
                  value={categoryForm.customColor || DEFAULT_CUSTOM_COLOR}
                  onChange={(event) =>
                    setCategoryForm((current) => ({
                      ...current,
                      customColor: event.target.value
                    }))
                  }
                />
              </CustomCategoryRow>
            ) : null}
          </CategoryField>
        ) : null}
      </FadeForm>
    </Card>
  );
};

TodoList.propTypes = {
  todos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      completed: PropTypes.bool.isRequired,
      category: PropTypes.string,
      category_color: PropTypes.string
    })
  ).isRequired,
  onAdd: PropTypes.func.isRequired,
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onUpdate: PropTypes.func,
  showAdd: PropTypes.bool,
  empty: PropTypes.string
};

export default TodoList;
