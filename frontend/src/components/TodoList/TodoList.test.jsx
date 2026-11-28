import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TodoList from "./TodoList";

describe("TodoList", () => {
  it("opens add form by default when empty and saves a new todo", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(
      <TodoList todos={[]} onAdd={onAdd} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    const input = screen.getByLabelText("New todo");
    expect(input).toBeInTheDocument();
    await user.type(input, "Walk after lunch");
    await user.click(screen.getByRole("button", { name: "Save todo" }));

    expect(onAdd).toHaveBeenCalledWith("Walk after lunch");
  });
});
