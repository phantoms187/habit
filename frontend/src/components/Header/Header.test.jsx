import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import Header from "./Header";

describe("Header", () => {
  it("renders the product name", () => {
    renderWithTheme(<Header />);
    expect(screen.getByRole("heading", { name: "Grove" })).toBeInTheDocument();
  });
});
