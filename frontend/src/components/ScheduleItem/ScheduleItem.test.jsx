import { screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import ScheduleItem from "./ScheduleItem";

describe("ScheduleItem", () => {
  it("shows the time range and title", () => {
    renderWithTheme(
      <ScheduleItem
        item={{ id: 1, title: "Deep work", starts_at: "09:00", ends_at: "11:30" }}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("9:00 AM – 11:30 AM")).toBeInTheDocument();
    expect(screen.getByText("Deep work")).toBeInTheDocument();
  });
});
