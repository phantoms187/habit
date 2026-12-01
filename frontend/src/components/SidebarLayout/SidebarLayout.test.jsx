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
      </Routes>
    </MemoryRouter>
  );

describe("SidebarLayout", () => {
  it("exposes Dashboard label + pencil hit targets and Schedule tab", async () => {
    const user = userEvent.setup();
    renderAppShell("/dashboard/weekly");

    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    const pencil = screen.getByRole("button", { name: "Edit Dashboard" });
    expect(pencil).toHaveTextContent("✎");
    expect(pencil).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).not.toHaveTextContent("✎");
    expect(screen.getByText("Dashboard view content")).toBeInTheDocument();

    await user.click(pencil);
    expect(screen.getByRole("button", { name: "Done editing Dashboard" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    await user.click(screen.getByRole("button", { name: "Schedule" }));
    expect(screen.getByText("Schedule hub")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Dashboard" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("marks Schedule active on schedule routes", () => {
    renderAppShell("/schedule/monthly");
    expect(screen.getByText("Schedule view content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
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
