import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { formatWeekRangeLabel, localIsoDate, startOfWeekSunday } from "../../utils/localDate";
import WeeklyPage from "./WeeklyPage";

jest.mock("@clerk/react", () => {
  const React = require("react");
  return {
    ClerkProvider: ({ children }) => children,
    UserButton: () => <button type="button">Account</button>,
    useAuth: () => ({ isLoaded: true, isSignedIn: true }),
    useClerk: () => ({ signOut: jest.fn() })
  };
});

describe("WeeklyPage", () => {
  it("shows Weekly heading, week-flip nav, and sidebar links", () => {
    const thisWeek = startOfWeekSunday(localIsoDate());

    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly"]}>
        <Routes>
          <Route path="/weekly" element={<WeeklyPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Weekly" })).toBeInTheDocument();
    const expected = formatWeekRangeLabel(thisWeek);
    expect(
      screen.getByText((_, node) => node?.tagName === "P" && node.textContent === expected)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "schedule" })).toHaveLength(1);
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
