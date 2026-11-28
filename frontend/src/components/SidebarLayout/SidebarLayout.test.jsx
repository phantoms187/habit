import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import SidebarLayout from "./SidebarLayout";

describe("SidebarLayout", () => {
  it("keeps daily, schedule, weekly, and monthly across route swaps", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/dashboard"]}>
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
                <p>Schedule content</p>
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

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Daily section" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "monthly" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "daily" }));
    expect(screen.getByText("Daily content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "schedule" }));
    expect(screen.getByText("Schedule content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Daily section" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "weekly" }));
    expect(screen.getByText("Weekly content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "monthly" }));
    expect(screen.getByText("Monthly content")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "weekly" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dashboard" })).not.toBeInTheDocument();
  });
});
