import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import SidebarLayout from "./SidebarLayout";

const renderAppShell = (initialPath = "/dashboard/daily") =>
  renderWithTheme(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/dashboard"
          element={
            <SidebarLayout>
              <p>Dashboard hub</p>
            </SidebarLayout>
          }
        />
        <Route
          path="/dashboard/:view"
          element={
            <SidebarLayout>
              <p>Dashboard view content</p>
            </SidebarLayout>
          }
        />
      </Routes>
    </MemoryRouter>
  );

describe("SidebarLayout", () => {
  it("exposes a single Dashboard tab and marks it active on dashboard routes", () => {
    renderAppShell("/dashboard/weekly");

    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "daily" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "weekly" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "monthly" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "schedule" })).not.toBeInTheDocument();
    expect(screen.getByText("Dashboard view content")).toBeInTheDocument();
  });

  it("navigates to /dashboard from the Dashboard tab", async () => {
    const user = userEvent.setup();
    renderAppShell("/dashboard/monthly");

    await user.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Dashboard hub")).toBeInTheDocument();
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
    await user.click(screen.getByRole("button", { name: "Dashboard" }));
    expect(screen.getByText("Dashboard hub")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });
});
