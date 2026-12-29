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

  it("shows the year beside the logo in the title's type", () => {
    renderWithTheme(
      <MemoryRouter>
        <Header year={2026} action={<button type="button">Today</button>} />
      </MemoryRouter>
    );
    const year = screen.getByText("2026");
    expect(screen.getByRole("link", { name: "Habit home" }).nextElementSibling).toBe(year);
    expect(year).toHaveStyle({ fontSize: "1.7rem" });
    expect(getComputedStyle(year).fontFamily).toContain("Fraunces");
    expect(screen.getByRole("heading", { name: "Habit" })).toHaveStyle({ fontSize: "1.7rem" });
  });

  describe("with a date in the header", () => {
    const renderHeader = (mobile, year = 2026) => {
      window.matchMedia = jest.fn().mockReturnValue({
        matches: mobile,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn()
      });
      renderWithTheme(
        <MemoryRouter>
          <Header year={year} nav={<span data-testid="date">Jan 5</span>} />
        </MemoryRouter>
      );
    };

    afterEach(() => {
      delete window.matchMedia;
    });

    it("puts the year above the date on desktop", () => {
      renderHeader(false);
      const year = screen.getByText("2026");
      expect(year.nextElementSibling).toBe(screen.getByTestId("date"));
      expect(getComputedStyle(year).fontFamily).toContain("Nunito");
    });

    it("keeps the year beside the logo on smaller screens", () => {
      renderHeader(true);
      expect(screen.getByRole("link", { name: "Habit home" }).nextElementSibling).toBe(
        screen.getByText("2026")
      );
    });

    it("shows no year when none is given", () => {
      renderHeader(false, null);
      expect(screen.getByTestId("date").previousElementSibling).toBeNull();
    });
  });

  it("navigates to /dashboard when the brand is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <MemoryRouter initialEntries={["/daily"]}>
        <Routes>
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
          <Route path="/daily" element={<Header />} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("link", { name: "Habit home" }));
    expect(await screen.findByText("Dashboard page")).toBeInTheDocument();
  });
});
