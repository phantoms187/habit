import PropTypes from "prop-types";
import { entryTint } from "../../utils/categories";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import { CategoryTag } from "../ScheduleList/ScheduleList.styles";
import { Checkbox, Meta, Row, Title } from "./TodoItem.styles";

const TodoItem = ({ todo, onToggle, onDelete }) => {
  const { requestDelete, dialog } = useConfirmDelete();
  const tint = entryTint(todo);

  return (
    <>
      <Row $completed={todo.completed}>
        <Checkbox
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo)}
          aria-label={`Complete ${todo.title}`}
        />
        <Title $completed={todo.completed}>{todo.title}</Title>
        <Button
          variant="remove"
          aria-label="Remove"
          onClick={() => requestDelete(todo.title, () => onDelete(todo))}
        >
          ×
        </Button>
        {todo.category ? (
          <Meta>
            <CategoryTag $category={todo.category} $color={tint || undefined}>
              {todo.category}
            </CategoryTag>
          </Meta>
        ) : null}
      </Row>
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
  onDelete: PropTypes.func.isRequired
};

export default TodoItem;
