import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import Dashboard from "./Dashboard";
import * as api from "../../api/client";

jest.mock("../../api/client");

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
  });

  it("loads the day without left-stack add controls", async () => {
    renderWithTheme(<Dashboard />);

    expect(await screen.findByText("Make tea")).toBeInTheDocument();
    expect(screen.getByText("Walk")).toBeInTheDocument();
    expect(screen.getByText("Go slowly.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
    expect(api.fetchDay).toHaveBeenCalled();
  });
});
