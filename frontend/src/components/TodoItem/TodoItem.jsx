import PropTypes from "prop-types";
import Button from "../Button";
import { useConfirmDelete } from "../ConfirmDialog";
import { Checkbox, Row, Title } from "./TodoItem.styles";

const TodoItem = ({ todo, onToggle, onDelete }) => {
  const { requestDelete, dialog } = useConfirmDelete();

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
      </Row>
      {dialog}
    </>
  );
};

TodoItem.propTypes = {
  todo: PropTypes.shape({
    id: PropTypes.number.isRequired,
    title: PropTypes.string.isRequired,
    completed: PropTypes.bool.isRequired
  }).isRequired,
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default TodoItem;
