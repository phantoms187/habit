import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import TodoList from "./TodoList";

describe("TodoList", () => {
  it("renders todos without an add control", () => {
    renderWithTheme(
      <TodoList
        todos={[{ id: 1, title: "Make tea", completed: false }]}
        onToggle={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("Make tea")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
  });

  it("centers empty state with no add button", () => {
    renderWithTheme(<TodoList todos={[]} onToggle={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText("Tasks")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
  });
});
