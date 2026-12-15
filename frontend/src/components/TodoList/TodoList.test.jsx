import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TodoList from "./TodoList";

describe("TodoList", () => {
  it("keeps the add panel closed when empty until Add Task is clicked", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(
      <TodoList todos={[]} onAdd={onAdd} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    expect(screen.getByText("No todos yet. Add one small thing.")).toBeInTheDocument();
    const addToggle = screen.getByRole("button", { name: "Add Task", expanded: false });
    expect(screen.getByLabelText("New todo")).toHaveAttribute("tabIndex", "-1");
    expect(screen.getByLabelText("New todo")).not.toHaveFocus();

    await user.click(addToggle);

    const input = screen.getByLabelText("New todo");
    expect(screen.getByRole("button", { name: "close", expanded: true })).toBeInTheDocument();
    expect(input).toBeInTheDocument();
    await user.type(input, "Walk after lunch");
    await user.click(screen.getByRole("button", { name: "dogs" }));
    await user.click(screen.getByRole("button", { name: "Save todo" }));

    expect(onAdd).toHaveBeenCalledWith({
      title: "Walk after lunch",
      category: "dogs",
      category_color: null
    });
    expect(screen.getByRole("button", { name: "Add Task", expanded: false })).toBeInTheDocument();
  });

  it("shows agenda category colors on the whole task row", () => {
    renderWithTheme(
      <TodoList
        todos={[
          {
            id: 1,
            title: "Deep work",
            completed: false,
            category: "work",
            category_color: null
          }
        ]}
        onAdd={jest.fn()}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const entry = screen.getByTestId("todo-entry");
    expect(entry).toHaveAttribute("data-entry-style", "category");
    expect(entry).toHaveTextContent("Deep work");
    expect(screen.getByText("work")).toBeInTheDocument();
  });

  it("changes an existing task category and color payload", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();
    renderWithTheme(
      <TodoList
        todos={[
          {
            id: 1,
            title: "Deep work",
            completed: false,
            category: "work",
            category_color: null
          }
        ]}
        onAdd={jest.fn()}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
        onUpdate={onUpdate}
      />
    );

    await user.click(screen.getByRole("button", { name: "Change category for Deep work" }));
    await user.click(screen.getByRole("button", { name: "health" }));

    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, title: "Deep work" }),
      { category: "health", category_color: null }
    );
  });

  it("places the add form above existing todos", () => {
    renderWithTheme(
      <TodoList
        todos={[{ id: 1, title: "Existing", completed: false }]}
        onAdd={jest.fn()}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const form = screen.getByLabelText("New todo").closest("form");
    const item = screen.getByText("Existing");
    expect(form.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
