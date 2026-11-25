import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import ScheduleList, {
  boundsReady,
  eventWithinBounds,
  halfHourSlots,
  hourLabelBlockedByEvents,
  isHourLabel
} from "./ScheduleList";

const readyBounds = { wakeAt: "07:00", bedAt: "22:00" };

describe("halfHourSlots", () => {
  it("uses clock half-hours after wake until bed", () => {
    expect(halfHourSlots("08:45", "11:00")).toEqual([
      "09:00",
      "09:30",
      "10:00",
      "10:30"
    ]);
  });

  it("marks whole hours for grid labels only", () => {
    expect(isHourLabel("09:00")).toBe(true);
    expect(isHourLabel("09:30")).toBe(false);
  });

  it("blocks hour labels that hit event end or overlapping spans", () => {
    const items = [
      { id: 1, title: "A", starts_at: "09:15", ends_at: "10:00" },
      { id: 2, title: "B", starts_at: "11:00", ends_at: "11:30" }
    ];
    expect(hourLabelBlockedByEvents("10:00", items, "08:45")).toBe(true);
    expect(hourLabelBlockedByEvents("11:00", items, "08:45")).toBe(true);
    expect(hourLabelBlockedByEvents("09:00", items, "08:45")).toBe(false);
  });

  it("requires wake and bed before events are in bounds", () => {
    expect(boundsReady("", "")).toBe(false);
    expect(boundsReady("07:00", "22:00")).toBe(true);
    expect(eventWithinBounds("08:00", "08:30", "07:00", "22:00")).toBe(true);
    expect(eventWithinBounds("06:00", null, "07:00", "22:00")).toBe(false);
  });
});

describe("ScheduleList", () => {
  it("shows only wake/bed message when empty (no hour grid)", () => {
    renderWithTheme(
      <ScheduleList wakeAt="08:45" bedAt="12:00" items={[]} onAdd={jest.fn()} onDelete={jest.fn()} />
    );
    expect(screen.getByText("Nothing scheduled yet.")).toBeInTheDocument();
    expect(screen.queryByLabelText("Half-hour schedule")).not.toBeInTheDocument();
    expect(screen.queryByText("9am")).not.toBeInTheDocument();
  });

  it("prompts when wake or bed is unset", async () => {
    const user = userEvent.setup();
    renderWithTheme(<ScheduleList items={[]} onAdd={jest.fn()} onDelete={jest.fn()} />);
    await user.click(screen.getByRole("button", { name: "Add event" }));
    expect(
      screen.getByText("Set wake-up and bedtime before adding events.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add event" })).toBeDisabled();
  });

  it("adds a schedule block", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(
      <ScheduleList items={[]} onAdd={onAdd} onDelete={jest.fn()} {...readyBounds} />
    );

    await user.click(screen.getByRole("button", { name: "Add event" }));
    await user.type(screen.getByLabelText("Event title"), "Garden");

    await user.click(screen.getByRole("button", { name: "Choose Event start time" }));
    const startPicker = screen.getByRole("listbox", { name: "Event start time" });
    await user.click(within(startPicker).getByRole("button", { name: "8" }));
    await user.click(within(startPicker).getByRole("button", { name: "00" }));
    const startAm = within(startPicker).getByLabelText("AM (unchecked is PM)");
    if (!startAm.checked) await user.click(startAm);

    await user.click(screen.getByRole("button", { name: "Choose Event end time" }));
    const endPicker = screen.getByRole("listbox", { name: "Event end time" });
    await user.click(within(endPicker).getByRole("button", { name: "8" }));
    await user.click(within(endPicker).getByRole("button", { name: "30" }));
    const endAm = within(endPicker).getByLabelText("AM (unchecked is PM)");
    if (!endAm.checked) await user.click(endAm);

    await user.click(screen.getByRole("button", { name: "Add event" }));

    expect(onAdd).toHaveBeenCalledWith({
      title: "Garden",
      starts_at: "08:00",
      ends_at: "08:30",
      description: "",
      category: null,
      category_color: null
    });
  });

  it("adds an event with a preset category tag", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(
      <ScheduleList items={[]} onAdd={onAdd} onDelete={jest.fn()} {...readyBounds} />
    );

    await user.click(screen.getByRole("button", { name: "Add event" }));
    await user.type(screen.getByLabelText("Event title"), "Studio");
    await user.click(screen.getByRole("button", { name: "music" }));

    await user.click(screen.getByRole("button", { name: "Choose Event start time" }));
    const startPicker = screen.getByRole("listbox", { name: "Event start time" });
    await user.click(within(startPicker).getByRole("button", { name: "9" }));
    await user.click(within(startPicker).getByRole("button", { name: "00" }));
    const startAm = within(startPicker).getByLabelText("AM (unchecked is PM)");
    if (!startAm.checked) await user.click(startAm);

    await user.click(screen.getByRole("button", { name: "Add event" }));

    expect(onAdd).toHaveBeenCalledWith({
      title: "Studio",
      starts_at: "09:00",
      ends_at: null,
      description: "",
      category: "music",
      category_color: null
    });
  });

  it("shows category tags on scheduled items", () => {
    renderWithTheme(
      <ScheduleList
        {...readyBounds}
        items={[{ id: 1, title: "Walk", starts_at: "08:00", ends_at: "08:30", category: "dogs" }]}
        onAdd={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Edit Walk" })).toBeInTheDocument();
    expect(screen.getAllByText("dogs").length).toBeGreaterThan(0);
  });

  it("plots events on the wake→bed half-hour grid with hour-only labels", () => {
    renderWithTheme(
      <ScheduleList
        wakeAt="08:45"
        bedAt="12:00"
        items={[
          { id: 1, title: "Walk", starts_at: "09:15", ends_at: "10:00", category: "dogs" },
          { id: 2, title: "Studio", starts_at: "11:00", ends_at: "11:30", category: "music" }
        ]}
        onAdd={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    const grid = screen.getByLabelText("Half-hour schedule");
    expect(within(grid).getByText("9am")).toBeInTheDocument();
    // Event ends on 10:00 → skip 10am; event starts on 11:00 → skip 11am.
    expect(within(grid).queryByText("10am")).not.toBeInTheDocument();
    expect(within(grid).queryByText("11am")).not.toBeInTheDocument();
    expect(within(grid).queryByText("9:30am")).not.toBeInTheDocument();
    expect(within(grid).getByText("Walk")).toBeInTheDocument();
    expect(within(grid).getByText("9:15am – 10:00am")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Walk" })).toBeInTheDocument();
  });

  it("opens an entry for edit from the pencil control", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();
    renderWithTheme(
      <ScheduleList
        {...readyBounds}
        items={[{ id: 7, title: "Walk", starts_at: "08:00", ends_at: "08:30", category: "dogs" }]}
        onAdd={jest.fn()}
        onUpdate={onUpdate}
        onDelete={jest.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Edit Walk" }));
    expect(screen.getByLabelText("Event title")).toHaveValue("Walk");
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();

    await user.clear(screen.getByLabelText("Event title"));
    await user.type(screen.getByLabelText("Event title"), "Long walk");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(onUpdate).toHaveBeenCalledWith(7, {
      title: "Long walk",
      starts_at: "08:00",
      ends_at: "08:30",
      description: "",
      category: "dogs",
      category_color: null
    });
  });
});
