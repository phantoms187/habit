import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import SchedulePage from "./SchedulePage";
import * as api from "../../api/client";

jest.mock("../../api/client");
jest.mock("@clerk/react", () => ({
  UserButton: () => <div data-testid="clerk-user-button" />
}));

const payload = {
  id: 1,
  date: "2026-11-13",
  schedule_items: [{ id: 20, title: "Walk", starts_at: "08:00", ends_at: "08:30" }],
  wake_at: "07:11",
  bed_at: "00:11"
};

describe("SchedulePage", () => {
  beforeEach(() => {
    api.fetchDay.mockResolvedValue(payload);
  });

  it("loads today's schedule and keeps sidebar links", async () => {
    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule"]}>
        <Routes>
          <Route path="/schedule" element={<SchedulePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "schedule" })).toBeInTheDocument();
    expect(await screen.findByText("Walk")).toBeInTheDocument();
    await waitFor(() => {
      expect(api.fetchDay).toHaveBeenCalled();
    });
  });

  it("navigates to /daily from the sidebar", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/schedule"]}>
        <Routes>
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/daily" element={<p>Daily route</p>} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "daily" }));
    expect(screen.getByText("Daily route")).toBeInTheDocument();
  });
});
