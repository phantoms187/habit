import { fireEvent, screen } from "@testing-library/react";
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
        <Route
          path="/journal/:view"
          element={
            <SidebarLayout>
              <p>Journal view content</p>
            </SidebarLayout>
          }
        />
      </Routes>
    </MemoryRouter>
  );

describe("SidebarLayout", () => {
  it("exposes mobile bottom tabs for Dashboard, Schedule, and Journal", async () => {
    const user = userEvent.setup();
    renderAppShell("/dashboard/weekly");

    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Journal" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Dashboard" })).not.toBeInTheDocument();
    expect(screen.getByText("Dashboard view content")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Open navigation" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Schedule" }));
    expect(screen.getByText("Schedule view content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Journal" }));
    expect(screen.getByText("Journal view content")).toBeInTheDocument();
  });

  it("marks Schedule active on schedule routes", () => {
    renderAppShell("/schedule/monthly");
    expect(screen.getByText("Schedule view content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Schedule" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  it("swipes left/right between dashboard, schedule, and journal", () => {
    renderAppShell("/dashboard/daily");
    const pane = screen.getByText("Dashboard view content").parentElement;

    fireEvent.touchStart(pane, { touches: [{ clientX: 200, clientY: 120 }] });
    fireEvent.touchEnd(pane, { changedTouches: [{ clientX: 80, clientY: 125 }] });
    expect(screen.getByText("Schedule view content")).toBeInTheDocument();

    fireEvent.touchStart(pane, { touches: [{ clientX: 200, clientY: 120 }] });
    fireEvent.touchEnd(pane, { changedTouches: [{ clientX: 80, clientY: 125 }] });
    expect(screen.getByText("Journal view content")).toBeInTheDocument();

    fireEvent.touchStart(pane, { touches: [{ clientX: 80, clientY: 120 }] });
    fireEvent.touchEnd(pane, { changedTouches: [{ clientX: 220, clientY: 118 }] });
    expect(screen.getByText("Schedule view content")).toBeInTheDocument();

    fireEvent.touchStart(pane, { touches: [{ clientX: 80, clientY: 120 }] });
    fireEvent.touchEnd(pane, { changedTouches: [{ clientX: 220, clientY: 118 }] });
    expect(screen.getByText("Dashboard view content")).toBeInTheDocument();
  });

  it("does not offer a dashboard edit mode toggle", () => {
    renderAppShell("/dashboard/daily");
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Done editing" })).not.toBeInTheDocument();
  });
});
