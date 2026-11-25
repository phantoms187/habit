import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import AppLayout from "./AppLayout";

describe("AppLayout", () => {
  it("renders the header and page content", () => {
    renderWithTheme(
      <AppLayout>
        <p>Daily board</p>
      </AppLayout>
    );

    expect(screen.getByRole("heading", { name: "Habit" })).toBeInTheDocument();
    expect(screen.getByText("Daily board")).toBeInTheDocument();
  });
});
