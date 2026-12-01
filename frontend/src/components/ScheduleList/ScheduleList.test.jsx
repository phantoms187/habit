import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import ScheduleList, {
  boundsReady,
  compressedOffsetMinutes,
  coveredMinuteRanges,
  eventOffsetMinutes,
  eventWithinBounds,
  halfHourSlots,
  hourLabelBlockedByEvents,
  isHourLabel,
  layoutDayBlocks,
  MAX_OVERLAP_COLS,
  visibleHalfHourSlots
} from "./ScheduleList";

const readyBounds = { wakeAt: "06:00", bedAt: "22:00" };

describe("layoutDayBlocks", () => {
  const min = (h, m) => h * 60 + m;

  it("assigns Pro=1 Donnie=2 Mia=3 (unique cols, shortest first)", () => {
    /* Pro 7–7:30, Mia 7–8:45, Donnie 8–9 — Donnie under Pro in time, own col */
    const { layout, overflow } = layoutDayBlocks([
      { id: "pro", start: min(7, 0), end: min(7, 30) },
      { id: "mia", start: min(7, 0), end: min(8, 45) },
      { id: "don", start: min(8, 0), end: min(9, 0) }
    ]);
    expect(overflow).toBe(false);
    expect(layout.get("pro").col).toBe(0);
    expect(layout.get("don").col).toBe(1);
    expect(layout.get("mia").col).toBe(2);
    expect(layout.get("pro").cols).toBe(3);
  });

  it("gives each event in a connected cluster its own column", () => {
    const { layout, overflow } = layoutDayBlocks([
      { id: "mi", start: min(18, 15), end: min(21, 30) },
      { id: "pro", start: min(19, 0), end: min(19, 30) },
      { id: "mia", start: min(19, 56), end: min(20, 45) },
      { id: "don", start: min(20, 53), end: min(21, 0) }
    ]);
    expect(overflow).toBe(false);
    expect(layout.get("don").col).toBe(0);
    expect(layout.get("pro").col).toBe(1);
    expect(layout.get("mia").col).toBe(2);
    expect(layout.get("mi").col).toBe(3);
    expect(layout.get("mi").cols).toBe(4);
  });

  it("flags overflow when more than MAX_OVERLAP_COLS concurrent", () => {
    const blocks = Array.from({ length: MAX_OVERLAP_COLS + 1 }, (_, i) => ({
      id: i,
      start: 100,
      end: 200
    }));
    const { layout, overflow } = layoutDayBlocks(blocks);
    expect(overflow).toBe(true);
    expect(layout.get(0).cols).toBe(MAX_OVERLAP_COLS);
  });
});

describe("halfHourSlots", () => {
  it("uses clock half-hours after wake until bed", () => {
    expect(halfHourSlots("08:45", "11:00")).toEqual([
      "09:00",
      "09:30",
      "10:00",
      "10:30"
    ]);
  });

  it("includes wake when wake is already on a half-hour", () => {
    expect(halfHourSlots("07:00", "09:00")[0]).toBe("07:00");
    expect(halfHourSlots("07:00", "09:00")).toContain("07:30");
  });

  it("pins Mia 7:00 to the 7:00 grid line (not ~7:50)", () => {
    const slots = halfHourSlots("06:00", "22:00");
    expect(slots[0]).toBe("06:00");
    expect(eventOffsetMinutes("07:00", "06:00", slots[0])).toBe(60);
    expect(eventOffsetMinutes("07:00", "06:00", slots[0]) / 30).toBe(2);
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

  it("collapses uncovered half-hours when gaps are minimized", () => {
    const slots = halfHourSlots("08:45", "12:00");
    const blocks = [
      { id: 1, start: 9 * 60 + 15, end: 10 * 60 },
      { id: 2, start: 11 * 60, end: 11 * 60 + 30 }
    ];
    expect(visibleHalfHourSlots(slots, "08:45", blocks, true)).toEqual(slots);
    expect(visibleHalfHourSlots(slots, "08:45", blocks, false)).toEqual([
      "09:00",
      "09:30",
      "11:00"
    ]);
    const covered = coveredMinuteRanges(blocks);
    expect(compressedOffsetMinutes(11 * 60, 9 * 60, covered, false)).toBe(45);
    expect(compressedOffsetMinutes(11 * 60, 9 * 60, covered, true)).toBe(120);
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
    await user.click(screen.getByText("Add Event"));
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

    await user.click(screen.getByText("Add Event"));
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

    await user.click(screen.getByText("Add Event"));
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
        items={[{ id: 1, title: "Walk", starts_at: "08:00", ends_at: "09:00", category: "dogs" }]}
        onAdd={jest.fn()}
        onDelete={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Edit Walk" })).toBeInTheDocument();
    expect(screen.getAllByText("dogs").length).toBeGreaterThan(0);
  });

  it("flags when more than six events overlap at once", () => {
    const items = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      title: `E${i + 1}`,
      starts_at: "08:00",
      ends_at: "09:00"
    }));
    renderWithTheme(
      <ScheduleList {...readyBounds} items={items} onAdd={jest.fn()} onDelete={jest.fn()} />
    );
    expect(
      screen.getByText(/More than 6 events overlap at once — ask trip\./)
    ).toBeInTheDocument();
  });

  it("defaults gap time to minimized and expands from the wake-row toggle", async () => {
    const user = userEvent.setup();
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

    const toggle = screen.getByRole("button", { name: "Expand gap time" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByLabelText("Half-hour schedule").querySelectorAll("[data-slot]")).toHaveLength(
      3
    );

    await user.click(toggle);
    expect(screen.getByRole("button", { name: "Minimize gap time" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByLabelText("Half-hour schedule").querySelectorAll("[data-slot]")).toHaveLength(
      6
    );
  });

  it("plots events on the wake→bed half-hour grid with hour-only labels", async () => {
    const user = userEvent.setup();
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

    await user.click(screen.getByRole("button", { name: "Expand gap time" }));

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
