import PropTypes from "prop-types";
import Button from "../Button";
import { Checkbox, Row, Title } from "./TodoItem.styles";

const TodoItem = ({ todo, onToggle, onDelete }) => (
  <Row>
    <Checkbox
      type="checkbox"
      checked={todo.completed}
      onChange={() => onToggle(todo)}
      aria-label={`Complete ${todo.title}`}
    />
    <Title $completed={todo.completed}>{todo.title}</Title>
    <Button variant="ghost" compact onClick={() => onDelete(todo)}>
      Remove
    </Button>
  </Row>
);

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
