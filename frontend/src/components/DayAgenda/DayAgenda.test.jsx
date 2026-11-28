import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import DayAgenda from "./DayAgenda";

describe("DayAgenda", () => {
  it("matches ScheduleList entry chrome: title, time, category outline tag", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[
          {
            id: 1,
            title: "Walk",
            starts_at: "08:00",
            ends_at: "08:30",
            category: "dogs",
            description: "Park loop"
          }
        ]}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Walk" })).toBeInTheDocument();
    expect(screen.getByText("8:00am – 8:30am")).toBeInTheDocument();
    expect(screen.getByText("dogs")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Walk" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Walk" }));
    expect(screen.getByRole("dialog", { name: "Walk description" })).toHaveTextContent("Park loop");
  });
});
