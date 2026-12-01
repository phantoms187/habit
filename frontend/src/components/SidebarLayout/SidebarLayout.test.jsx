import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import SidebarLayout from "./SidebarLayout";

const renderAppShell = (initialPath = "/dashboard") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/dashboard"
          element={
            <SidebarLayout>
              <h1>Dashboard</h1>
            </SidebarLayout>
          }
        />
        <Route
          path="/daily"
          element={
            <SidebarLayout>
              <p>Daily content</p>
            </SidebarLayout>
          }
        />
        <Route
          path="/schedule"
          element={
            <SidebarLayout>
              <p>Schedule hub</p>
            </SidebarLayout>
          }
        />
        <Route
          path="/schedule/:view"
          element={
            <SidebarLayout>
              <p>Schedule view content</p>
            </SidebarLayout>
          }
        />
        <Route
          path="/weekly"
          element={
            <SidebarLayout>
              <p>Weekly content</p>
            </SidebarLayout>
          }
        />
        <Route
          path="/monthly"
          element={
            <SidebarLayout>
              <p>Monthly content</p>
            </SidebarLayout>
          }
        />
      </Routes>
    </MemoryRouter>
  );

describe("SidebarLayout", () => {
  it("exposes flat daily/weekly/monthly/schedule tabs without nested schedule links", async () => {
    const user = userEvent.setup();

    renderAppShell();

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Daily section" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Weekly section" })).not.toBeInTheDocument();
    expect(screen.queryByRole("navigation", { name: "Monthly section" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "weekly" }));
    expect(screen.getByText("Weekly content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "schedule" }));
    expect(screen.getByText("Schedule hub")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "monthly" }));
    expect(screen.getByText("Monthly content")).toBeInTheDocument();
  });

  it("marks schedule active for nested schedule view paths", () => {
    renderAppShell("/schedule/weekly");
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(screen.getByText("Schedule view content")).toBeInTheDocument();
  });

  it("toggles the mobile nav drawer from the hamburger control", async () => {
    const user = userEvent.setup();
    renderAppShell();

    const menu = screen.getByRole("button", { name: "Open navigation" });
    expect(menu).toHaveAttribute("aria-expanded", "false");

    await user.click(menu);
    expect(screen.getByRole("button", { name: "Close navigation" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );

    await user.click(screen.getByRole("button", { name: "Open navigation" }));
    await user.click(screen.getByRole("button", { name: "daily" }));
    expect(screen.getByText("Daily content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });
});
