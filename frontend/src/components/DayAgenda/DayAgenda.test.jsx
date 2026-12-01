import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import DayAgenda, { agendaGapSegments } from "./DayAgenda";

describe("agendaGapSegments", () => {
  it("reports unassigned stretches between wake, events, and bed", () => {
    const gaps = agendaGapSegments(
      [
        { id: 1, title: "Walk", starts_at: "08:00", ends_at: "08:30" },
        { id: 2, title: "Studio", starts_at: "10:00", ends_at: "11:00" }
      ],
      "07:00",
      "12:00"
    );
    expect(gaps).toEqual([
      { key: "gap-before-1", minutes: 60, afterId: 1 },
      { key: "gap-before-2", minutes: 90, afterId: 2 },
      { key: "gap-before-bed", minutes: 60, afterId: null }
    ]);
  });
});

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

  it("keeps gaps minimized by default and expands them from the wake-row toggle", async () => {
    const user = userEvent.setup();
    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        wakeAt="07:00"
        bedAt="12:00"
        items={[
          { id: 1, title: "Walk", starts_at: "08:00", ends_at: "08:30", category: "dogs" },
          { id: 2, title: "Studio", starts_at: "10:00", ends_at: "11:00", category: "music" }
        ]}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("7:00am - Wake Up")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand gap time" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
    expect(screen.queryByText(/unassigned/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Expand gap time" }));
    expect(screen.getAllByText("1h unassigned")).toHaveLength(2);
    expect(screen.getByText("1h 30m unassigned")).toBeInTheDocument();
    expect(screen.getByText("12:00pm - Bed Time")).toBeInTheDocument();
  });
});
