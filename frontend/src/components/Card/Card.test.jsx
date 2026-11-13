import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import Card from "./Card";

describe("Card", () => {
  it("renders title, subtitle, and children", () => {
    renderWithTheme(
      <Card title="Todos" subtitle="Small daily steps">
        <p>Make the bed</p>
      </Card>
    );

    expect(screen.getByRole("heading", { name: "Todos" })).toBeInTheDocument();
    expect(screen.getByText("Small daily steps")).toBeInTheDocument();
    expect(screen.getByText("Make the bed")).toBeInTheDocument();
  });
});
