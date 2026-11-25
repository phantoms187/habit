import PropTypes from "prop-types";
import Card from "../Card";
import TodoItem from "../TodoItem";
import { Empty, List } from "./TodoList.styles";

const TodoList = ({ todos, onToggle, onDelete }) => (
  <Card
    title="Tasks"
    subtitle="Keep the list short enough to finish"
    titleBump
    empty={todos.length === 0}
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
  </Card>
);

TodoList.propTypes = {
  todos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      completed: PropTypes.bool.isRequired
    })
  ).isRequired,
  onToggle: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
};

export default TodoList;
