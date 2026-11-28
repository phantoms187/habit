import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import DayAgenda from "./DayAgenda";

describe("DayAgenda", () => {
  it("renders note-chrome entries with category background", () => {
    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[
          {
            id: 1,
            title: "Walk",
            starts_at: "08:00",
            ends_at: "08:30",
            category: "dogs"
          }
        ]}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "Walk" })).toBeInTheDocument();
    expect(screen.getByText("8:00 AM – 8:30 AM")).toBeInTheDocument();
    const entry = screen.getByRole("heading", { name: "Walk" }).closest("article");
    expect(entry).toHaveStyle({ background: "#6be0db" });
  });
});
