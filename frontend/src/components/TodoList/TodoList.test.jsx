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
    await user.click(screen.getByRole("button", { name: "Save todo" }));

    expect(onAdd).toHaveBeenCalledWith("Walk after lunch");
    expect(screen.getByRole("button", { name: "Add Task", expanded: false })).toBeInTheDocument();
  });
});
