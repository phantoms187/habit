import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TodoList from "./TodoList";

describe("TodoList", () => {
  it("expands from + and submits a new todo on Enter", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(
      <TodoList todos={[]} onAdd={onAdd} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByRole("button", { name: "Cancel add" })).toBeInTheDocument();
    await user.type(screen.getByLabelText("New todo"), "Walk after lunch{Enter}");

    expect(onAdd).toHaveBeenCalledWith("Walk after lunch");
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });
});
