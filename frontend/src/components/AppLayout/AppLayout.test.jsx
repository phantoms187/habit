import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { renderWithTheme } from "../../test-utils";
import AppLayout from "./AppLayout";

describe("AppLayout", () => {
  it("renders the header and page content", () => {
    renderWithTheme(
      <MemoryRouter>
        <AppLayout>
          <p>Daily board</p>
        </AppLayout>
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: "Habit" })).toBeInTheDocument();
    expect(screen.getByText("Daily board")).toBeInTheDocument();
  });
});
