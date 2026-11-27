import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import Landing from "./Landing";

describe("Landing", () => {
  it("shows welcome copy and links to daily", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/daily" element={<p>Daily board</p>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Welcome to Habit" })).toBeInTheDocument();
    const dailyLink = screen.getByRole("link", { name: "daily" });
    expect(dailyLink).toHaveAttribute("href", "/daily");

    await user.click(dailyLink);

    expect(screen.getByText("Daily board")).toBeInTheDocument();
  });
});
