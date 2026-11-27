import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import Header from "./Header";

describe("Header", () => {
  it("renders the product name", () => {
    renderWithTheme(
      <MemoryRouter>
        <Header />
      </MemoryRouter>
    );
    expect(screen.getByRole("heading", { name: "Habit" })).toBeInTheDocument();
  });

  it("navigates to the landing page when the brand is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <MemoryRouter initialEntries={["/daily"]}>
        <Routes>
          <Route path="/" element={<p>Landing page</p>} />
          <Route path="/daily" element={<Header />} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("link", { name: "Habit home" }));
    expect(await screen.findByText("Landing page")).toBeInTheDocument();
  });
});
