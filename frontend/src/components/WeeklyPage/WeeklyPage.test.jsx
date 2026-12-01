import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import { localIsoDate, startOfWeekSunday, weekRangeLabelParts } from "../../utils/localDate";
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
  it("shows Weekly heading, week-flip nav, and Dashboard sidebar tab", () => {
    const thisWeek = startOfWeekSunday(localIsoDate());

    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly"]}>
        <Routes>
          <Route path="/weekly" element={<WeeklyPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Weekly" })).toBeInTheDocument();
    const { week, year, start, end } = weekRangeLabelParts(thisWeek);
    expect(screen.getByText(`Week ${week}`)).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, node) =>
          node?.tagName === "P" &&
          node.textContent ===
            `${start.weekday}, ${start.month} ${start.day}${start.suffix} - ${end.weekday}, ${end.month} ${end.day}${end.suffix}, ${year}`
      )
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "daily" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "weekly" })).not.toBeInTheDocument();
  });

  it("navigates to Schedule from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/weekly"]}>
        <Routes>
          <Route path="/weekly" element={<WeeklyPage />} />
          <Route path="/schedule" element={<p>Schedule route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Schedule" }));

    expect(screen.getByText("Schedule route")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Weekly" })).not.toBeInTheDocument();
  });
});
