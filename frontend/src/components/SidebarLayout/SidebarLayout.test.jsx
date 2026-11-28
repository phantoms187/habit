import { screen, within } from "@testing-library/react";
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
              <p>Daily schedule content</p>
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
          path="/weekly-schedule"
          element={
            <SidebarLayout>
              <p>Weekly schedule content</p>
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
        <Route
          path="/monthly-schedule"
          element={
            <SidebarLayout>
              <p>Monthly schedule content</p>
            </SidebarLayout>
          }
        />
      </Routes>
    </MemoryRouter>
  );

describe("SidebarLayout", () => {
  it("nests schedule under daily, weekly, and monthly, and keeps links across route swaps", async () => {
    const user = userEvent.setup();

    renderAppShell();

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Daily section" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Weekly section" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Monthly section" })).toBeInTheDocument();
    expect(
      within(screen.getByRole("navigation", { name: "Daily section" })).getByRole("button", {
        name: "schedule"
      })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("navigation", { name: "Weekly section" })).getByRole("button", {
        name: "schedule"
      })
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("navigation", { name: "Monthly section" })).getByRole("button", {
        name: "schedule"
      })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "weekly" }));
    expect(screen.getByText("Weekly content")).toBeInTheDocument();

    await user.click(
      within(screen.getByRole("navigation", { name: "Weekly section" })).getByRole("button", {
        name: "schedule"
      })
    );
    expect(screen.getByText("Weekly schedule content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();

    await user.click(
      within(screen.getByRole("navigation", { name: "Daily section" })).getByRole("button", {
        name: "schedule"
      })
    );
    expect(screen.getByText("Daily schedule content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "monthly" }));
    expect(screen.getByText("Monthly content")).toBeInTheDocument();

    await user.click(
      within(screen.getByRole("navigation", { name: "Monthly section" })).getByRole("button", {
        name: "schedule"
      })
    );
    expect(screen.getByText("Monthly schedule content")).toBeInTheDocument();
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
