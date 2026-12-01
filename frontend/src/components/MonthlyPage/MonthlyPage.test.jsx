import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import MonthlyPage from "./MonthlyPage";

const mockUseAuth = jest.fn();

jest.mock("@clerk/react", () => {
  const React = require("react");
  return {
    ClerkProvider: ({ children }) => children,
    useAuth: () => mockUseAuth(),
    useClerk: () => ({ signOut: jest.fn() })
  };
});

describe("MonthlyPage", () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: true });
  });

  it("shows the Monthly heading with a Dashboard sidebar tab", () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly"]}>
        <Routes>
          <Route path="/monthly" element={<MonthlyPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "daily" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "weekly" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "monthly" })).not.toBeInTheDocument();
  });

  it("navigates to Schedule from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly"]}>
        <Routes>
          <Route path="/monthly" element={<MonthlyPage />} />
          <Route path="/schedule" element={<p>Schedule route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Schedule" }));

    expect(screen.getByText("Schedule route")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Monthly" })).not.toBeInTheDocument();
  });
});
