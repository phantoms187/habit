import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import DashboardPage from "./DashboardPage";

jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

const renderDashboard = (path = "/dashboard/daily") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/dashboard/:view" element={<DashboardPage />} />
        <Route path="/schedule" element={<p>Schedule hub</p>} />
      </Routes>
    </MemoryRouter>
  );

describe("DashboardPage", () => {
  it("scaffolds timeframe chrome with date above Daily|Weekly|Monthly|Agenda in the header", () => {
    renderDashboard();

    expect(screen.getByRole("tablist", { name: "Dashboard views" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Daily" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Weekly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Monthly" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Agenda" })).toBeInTheDocument();
    const previous = screen.getByRole("button", { name: "Previous" });
    const tablist = screen.getByRole("tablist", { name: "Dashboard views" });
    expect(previous.compareDocumentPosition(tablist) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(
      screen.getByText("Daily main page — scaffold for trip. to build out.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
  });

  it("switches scaffold copy with the timeframe tabs", async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByRole("tab", { name: "Weekly" }));
    expect(screen.getByRole("tab", { name: "Weekly" })).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText("Weekly main page — scaffold for trip. to build out.")
    ).toBeInTheDocument();
  });

  it("navigates to Schedule from the sidebar", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await user.click(screen.getByRole("button", { name: "Schedule" }));
    expect(screen.getByText("Schedule hub")).toBeInTheDocument();
  });
});
