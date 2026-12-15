import { screen, waitFor, within } from "@testing-library/react";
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

  it("renders events only with 15px below wake and above bed — no half-hour end-caps", () => {
    const { container } = renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        wakeAt="07:00"
        bedAt="13:00"
        items={[
          { id: 1, title: "Walk", starts_at: "09:15", ends_at: "09:30", category: "dogs" },
          { id: 2, title: "Studio", starts_at: "11:00", ends_at: "11:30", category: "music" }
        ]}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByText("7:00am - Wake Up")).toHaveStyle({
      marginTop: "20px",
      marginBottom: "15px"
    });
    expect(screen.getByText("1:00pm - Bed Time")).toHaveStyle({ marginTop: "15px" });
    expect(screen.getByRole("button", { name: "Walk" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Studio" })).toBeInTheDocument();
    expect(container.querySelector('[data-gap="before-first"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-gap="after-last"]')).not.toBeInTheDocument();
    expect(screen.queryByText(/unassigned/i)).not.toBeInTheDocument();
  });

  it("hides Add Event unless onAdd is provided", () => {
    renderWithTheme(
      <DayAgenda title="Sun, Nov 22" items={[]} wakeAt="07:00" bedAt="22:00" onDelete={jest.fn()} />
    );
    expect(screen.queryByRole("button", { name: "Add Event" })).not.toBeInTheDocument();
  });

  it("adds a schedule item from the day card when onAdd is provided", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[]}
        wakeAt="07:00"
        bedAt="22:00"
        onAdd={onAdd}
        onDelete={jest.fn()}
      />
    );

    await user.click(screen.getByText("Add Event"));
    await user.type(screen.getByLabelText("Event title"), "Walk");

    await user.click(screen.getByRole("button", { name: "Choose Event start time" }));
    const startPicker = screen.getByRole("listbox", { name: "Event start time" });
    await user.click(within(startPicker).getByRole("button", { name: "9" }));
    await user.click(within(startPicker).getByRole("button", { name: "00" }));
    const startAm = within(startPicker).getByLabelText("AM (unchecked is PM)");
    if (!startAm.checked) await user.click(startAm);

    await user.click(screen.getByRole("button", { name: "Choose Event end time" }));
    const endPicker = screen.getByRole("listbox", { name: "Event end time" });
    await user.click(within(endPicker).getByRole("button", { name: "9" }));
    await user.click(within(endPicker).getByRole("button", { name: "30" }));
    const endAm = within(endPicker).getByLabelText("AM (unchecked is PM)");
    if (!endAm.checked) await user.click(endAm);

    await user.click(screen.getByRole("button", { name: "dogs" }));
    await user.click(screen.getByRole("button", { name: "Add event" }));

    await waitFor(() => {
      expect(onAdd).toHaveBeenCalledWith({
        title: "Walk",
        starts_at: "09:00",
        ends_at: "09:30",
        description: "",
        category: "dogs",
        category_color: null
      });
    });
  });
});
