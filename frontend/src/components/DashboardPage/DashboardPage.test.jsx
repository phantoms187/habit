import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import DashboardPage from "./DashboardPage";
import * as api from "../../api/client";

const mockUseAuth = jest.fn();

jest.mock("../../api/client");
jest.mock("@clerk/react", () => {
  const React = require("react");
  return {
    ClerkProvider: ({ children }) => children,
    useAuth: () => mockUseAuth(),
    useClerk: () => ({ signOut: jest.fn() })
  };
});

const payload = {
  id: 1,
  date: "2026-11-13",
  todos: [{ id: 10, title: "Make tea", completed: false, position: 0 }],
  schedule_items: [],
  notes: [],
  excitements: [],
  exercises: [],
  priorities: []
};

describe("DashboardPage", () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: true });
    api.fetchDay.mockResolvedValue(payload);
  });

  it("shows Dashboard heading by default with sidebar daily button", () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Habit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.queryByText("Make tea")).not.toBeInTheDocument();
  });

  it("swaps Daily content in place without leaving /dashboard", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <Routes>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/daily" element={<p>Standalone daily route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "daily" }));

    expect(await screen.findByText("Make tea")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dashboard" })).not.toBeInTheDocument();
    expect(screen.queryByText("Standalone daily route")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();

    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalled();
    });
  });
});
