import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TodoItem from "./TodoItem";

const todo = { id: 1, title: "Drink water", completed: false };

describe("TodoItem", () => {
  it("toggles and deletes a todo", async () => {
    const user = userEvent.setup();
    const onToggle = jest.fn();
    const onDelete = jest.fn();
    renderWithTheme(<TodoItem todo={todo} onToggle={onToggle} onDelete={onDelete} />);

    await user.click(screen.getByRole("checkbox", { name: "Complete Drink water" }));
    await user.click(screen.getByRole("button", { name: "Remove" }));

    expect(onToggle).toHaveBeenCalledWith(todo);
    expect(onDelete).toHaveBeenCalledWith(todo);
  });
});
