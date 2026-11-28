import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import WeeklyPage from "./WeeklyPage";

const mockUseAuth = jest.fn();

jest.mock("@clerk/react", () => {
  const React = require("react");
  return {
    ClerkProvider: ({ children }) => children,
    useAuth: () => mockUseAuth(),
    useClerk: () => ({ signOut: jest.fn() })
  };
});

describe("WeeklyPage", () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ isLoaded: true, isSignedIn: true });
  });

  it("shows the Weekly heading with sidebar nav buttons", () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly"]}>
        <Routes>
          <Route path="/weekly" element={<WeeklyPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
  });

  it("navigates to /monthly from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly"]}>
        <Routes>
          <Route path="/weekly" element={<WeeklyPage />} />
          <Route path="/monthly" element={<p>Monthly route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "monthly" }));

    expect(screen.getByText("Monthly route")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Weekly" })).not.toBeInTheDocument();
  });
});
