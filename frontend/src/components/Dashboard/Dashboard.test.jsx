import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import Dashboard from "./Dashboard";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

const payload = {
  id: 1,
  date: "2026-11-13",
  todos: [{ id: 10, title: "Make tea", completed: false, position: 0 }],
  schedule_items: [{ id: 20, title: "Walk", starts_at: "08:00", ends_at: "08:30" }],
  notes: [{ id: 30, title: "Intention", body: "Go slowly.", updated_at: "2026-11-13T12:00:00Z" }]
};

describe("Dashboard", () => {
  beforeEach(() => {
    api.fetchDay.mockResolvedValue(payload);
    api.createTodo.mockResolvedValue({});
  });

  it("loads the day and can add a todo via + rotate in edit mode", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <MemoryRouter initialEntries={["/dashboard/daily"]}>
        <Dashboard />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();

    expect(await screen.findByText("Make tea")).toBeInTheDocument();
    expect(screen.getByText("Go slowly.")).toBeInTheDocument();
    expect(screen.queryByText("Walk")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Dashboard" })).toHaveLength(1);
    expect(screen.queryByText("Add Task")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit Dashboard" }));
    expect(screen.getByRole("button", { name: "Done editing Dashboard" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.queryByText("Make tea")).not.toBeInTheDocument();
    expect(screen.queryByText("Go slowly.")).not.toBeInTheDocument();

    api.fetchDay.mockResolvedValue({
      ...payload,
      todos: [
        { id: 10, title: "Make tea", completed: false, position: 0 },
        { id: 11, title: "Write", completed: false, position: 1 }
      ]
    });

    await user.click(screen.getByText("Add Task"));
    await user.type(screen.getByLabelText("New todo"), "Write");
    await user.click(screen.getByRole("button", { name: "Save todo" }));

    await waitFor(() => {
      expect(api.createTodo).toHaveBeenCalled();
      expect(api.fetchDay.mock.calls.length).toBeGreaterThan(1);
    });
    expect(await screen.findByText("Write")).toBeInTheDocument();
    expect(screen.queryByText("Make tea")).not.toBeInTheDocument();
  });
});
