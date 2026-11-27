import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import Landing from "./Landing";

describe("Landing", () => {
  it("shows welcome copy and defaults the menu to daily", async () => {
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
    expect(screen.getByRole("button", { name: "daily" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "daily" }));
    await user.click(screen.getByRole("option", { name: "daily" }));

    expect(screen.getByText("Daily board")).toBeInTheDocument();
  });
});
