import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import TodoItem from "./TodoItem";

const todo = { id: 1, title: "Drink water", completed: false };

describe("TodoItem", () => {
  it("toggles and deletes a todo after confirm", async () => {
    const user = userEvent.setup();
    const onToggle = jest.fn();
    const onDelete = jest.fn();
    renderWithTheme(<TodoItem todo={todo} onToggle={onToggle} onDelete={onDelete} />);

    await user.click(screen.getByRole("checkbox", { name: "Complete Drink water" }));
    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("alertdialog", { name: "Are you sure?" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onToggle).toHaveBeenCalledWith(todo);
    expect(onDelete).toHaveBeenCalledWith(todo);
  });

  it("dismisses delete on cancel", async () => {
    const user = userEvent.setup();
    const onDelete = jest.fn();
    renderWithTheme(<TodoItem todo={todo} onToggle={jest.fn()} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("lets the user change category among agenda presets", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();
    renderWithTheme(
      <TodoItem
        todo={{ ...todo, category: "dogs" }}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
        onUpdate={onUpdate}
      />
    );

    await user.click(screen.getByRole("button", { name: "Change category for Drink water" }));
    await user.click(screen.getByRole("button", { name: "music" }));

    expect(onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ category: "dogs" }),
      { category: "music", category_color: null }
    );
  });

  it("paints the whole task row with the category schedule surface", () => {
    renderWithTheme(
      <TodoItem
        todo={{ ...todo, category: "work", category_color: null }}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const entry = screen.getByTestId("todo-entry");
    expect(entry).toHaveAttribute("data-entry-style", "category");
    expect(entry).toHaveTextContent("Drink water");
    expect(screen.getByText("work")).toBeInTheDocument();
  });

  it("uses the default parchment schedule surface when uncategorized", () => {
    renderWithTheme(
      <TodoItem todo={todo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    const entry = screen.getByTestId("todo-entry");
    expect(entry).toHaveAttribute("data-entry-style", "default");
    expect(entry).toHaveTextContent("No category");
  });
});
