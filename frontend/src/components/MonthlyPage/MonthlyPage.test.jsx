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

  it("shows the Monthly heading with sidebar nav buttons", () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly"]}>
        <Routes>
          <Route path="/monthly" element={<MonthlyPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "monthly" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Monthly section" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "schedule" })).toHaveLength(3);
  });

  it("navigates to /weekly from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/monthly"]}>
        <Routes>
          <Route path="/monthly" element={<MonthlyPage />} />
          <Route path="/weekly" element={<p>Weekly route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "weekly" }));

    expect(screen.getByText("Weekly route")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Monthly" })).not.toBeInTheDocument();
  });
});
