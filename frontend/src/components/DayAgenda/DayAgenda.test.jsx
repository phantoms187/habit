import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import DayAgenda from "./DayAgenda";

const mockViewport = (width) => {
  window.matchMedia = jest.fn().mockImplementation((query) => {
    const max = /max-width:\s*(\d+)px/.exec(query);
    const matches = max ? width <= Number(max[1]) : false;
    return {
      matches,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      dispatchEvent: jest.fn()
    };
  });
};

describe("DayAgenda", () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    mockViewport(1280);
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("shows time and category inline with the title and keeps desktop actions", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();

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
        onUpdate={onUpdate}
      />
    );

    const row = screen.getByRole("button", { name: "Walk" }).parentElement;
    expect(screen.getByText("8:00am – 8:30am").parentElement).toBe(row);
    expect(screen.getByText("dogs").parentElement).toBe(row);
    expect(screen.getByRole("button", { name: "Edit Walk" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Walk" })).toBeInTheDocument();
    const actions = screen.getByRole("button", { name: "Edit Walk" }).parentElement;
    expect(row.nextElementSibling).toBe(actions);
    expect(actions).toHaveStyle({ marginLeft: "auto" });
    expect(screen.getByRole("button", { name: "Walk" })).toHaveStyle({ flexGrow: "0" });

    await user.click(screen.getByRole("button", { name: "Walk" }));
    const description = screen.getByRole("dialog", { name: "Walk description" });
    expect(description).toHaveTextContent("Park loop");
    expect(screen.queryByRole("dialog", { name: "Walk details" })).not.toBeInTheDocument();
  });

  it("shows time and category inline on mobile while keeping actions in the detail", async () => {
    mockViewport(390);
    const user = userEvent.setup();
    const onUpdate = jest.fn();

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
        onUpdate={onUpdate}
      />
    );

    const row = screen.getByRole("button", { name: "Walk" }).parentElement;
    expect(screen.getByText("8:00am – 8:30am").parentElement).toBe(row);
    expect(screen.getByText("dogs").parentElement).toBe(row);
    expect(screen.queryByRole("button", { name: "Edit Walk" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Walk" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "8:00am – 8:30am" }));
    const detail = screen.getByRole("dialog", { name: "Walk details" });
    expect(detail).toHaveTextContent("8:00am – 8:30am");
    expect(detail).toHaveTextContent("dogs");
    expect(detail).toHaveTextContent("Park loop");
    expect(within(detail).getByRole("button", { name: "Edit Walk" })).toBeInTheDocument();
    expect(within(detail).getByRole("button", { name: "Delete Walk" })).toBeInTheDocument();
  });

  it("shows overnight times with a next-day indication on large screens", () => {
    renderWithTheme(
      <DayAgenda
        title="Tue, Mar 15"
        items={[
          {
            id: 3,
            title: "Book cab 313 615am",
            starts_at: "23:30",
            ends_at: "00:30"
          }
        ]}
        onDelete={jest.fn()}
        onUpdate={jest.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Book cab 313 615am" })).toBeInTheDocument();
    expect(screen.getByText("11:30pm – 12:30am (next day)")).toBeInTheDocument();
  });

  it("shows overnight times inline and in the mobile detail without an empty category pill", async () => {
    mockViewport(390);
    const user = userEvent.setup();

    renderWithTheme(
      <DayAgenda
        title="Tue, Mar 15"
        items={[
          {
            id: 3,
            title: "Book cab 313 615am",
            starts_at: "23:30",
            ends_at: "00:30"
          }
        ]}
        onDelete={jest.fn()}
        onUpdate={jest.fn()}
      />
    );

    const row = screen.getByRole("button", { name: "Book cab 313 615am" }).parentElement;
    expect(screen.getByText("11:30pm – 12:30am (next day)").parentElement).toBe(row);
    expect(row.children).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Book cab 313 615am" }));
    const detail = screen.getByRole("dialog", { name: "Book cab 313 615am details" });
    expect(detail).toHaveTextContent("11:30pm – 12:30am (next day)");
  });

  it("shows all day and category on large screens for near-midnight spans", async () => {
    const user = userEvent.setup();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[
          {
            id: 2,
            title: "Holiday",
            starts_at: "00:01",
            ends_at: "23:58",
            category: "growth"
          }
        ]}
        onDelete={jest.fn()}
        onUpdate={jest.fn()}
      />
    );

    expect(screen.getByText("all day")).toBeInTheDocument();
    expect(screen.queryByText("12:01am – 11:58pm")).not.toBeInTheDocument();
    expect(screen.getByText("growth")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Holiday" }));
    expect(screen.getByRole("dialog", { name: "Holiday description" })).toBeInTheDocument();
  });

  it("shows all day and category inline on mobile and in the detail", async () => {
    mockViewport(390);
    const user = userEvent.setup();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[
          {
            id: 2,
            title: "Holiday",
            starts_at: "00:01",
            ends_at: "23:58",
            category: "growth"
          }
        ]}
        onDelete={jest.fn()}
        onUpdate={jest.fn()}
      />
    );

    const row = screen.getByRole("button", { name: "Holiday" }).parentElement;
    expect(screen.getByText("all day").parentElement).toBe(row);
    expect(screen.queryByText("12:01am – 11:58pm")).not.toBeInTheDocument();
    expect(screen.getByText("growth").parentElement).toBe(row);

    await user.click(screen.getByRole("button", { name: "Holiday" }));
    const detail = screen.getByRole("dialog", { name: "Holiday details" });
    expect(detail).toHaveTextContent("all day");
    expect(detail).toHaveTextContent("growth");
  });

  it("renders events only — no wake-up, bedtime, or half-hour end-caps", () => {
    const { container } = renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[
          { id: 1, title: "Walk", starts_at: "09:15", ends_at: "09:30", category: "dogs" },
          { id: 2, title: "Studio", starts_at: "11:00", ends_at: "11:30", category: "music" }
        ]}
        onDelete={jest.fn()}
      />
    );

    expect(screen.queryByText(/Wake Up/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Bed Time/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Walk" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Studio" })).toBeInTheDocument();
    expect(container.querySelector('[data-gap="before-first"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-gap="after-last"]')).not.toBeInTheDocument();
    expect(screen.queryByText(/unassigned/i)).not.toBeInTheDocument();
  });

  it("hides Add Event unless onAdd is provided", () => {
    renderWithTheme(<DayAgenda title="Sun, Nov 22" items={[]} onDelete={jest.fn()} />);
    expect(screen.queryByRole("button", { name: "Add Event" })).not.toBeInTheDocument();
  });

  it("adds a schedule item from the day card when onAdd is provided", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();

    renderWithTheme(
      <DayAgenda title="Sun, Nov 22" items={[]} onAdd={onAdd} onDelete={jest.fn()} />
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
        category_color: null,
        daily_task: false
      });
    });
  });

  it("saves the end time computed from a duration", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();
    renderWithTheme(<DayAgenda title="Sun, Nov 22" items={[]} onAdd={onAdd} onDelete={jest.fn()} />);

    await user.click(screen.getByText("Add Event"));
    await user.type(screen.getByLabelText("Event title"), "Walk");
    await user.type(screen.getByLabelText("Event start time"), "9:00am{Enter}");
    await user.type(screen.getByLabelText("Duration"), "soon");
    await user.click(screen.getByRole("button", { name: "Add event" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a duration under 24 hours");
    expect(onAdd).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("Duration"));
    await user.type(screen.getByLabelText("Duration"), "1 hr");
    expect(screen.getByLabelText("Event end time")).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Add event" }));
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ starts_at: "09:00", ends_at: "10:00" }));
  });

  it("keeps an existing event's times editable and applies a new duration", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();
    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[{ id: 1, title: "Walk", starts_at: "09:00", ends_at: "09:37" }]}
        onDelete={jest.fn()}
        onUpdate={onUpdate}
      />
    );

    await user.click(screen.getByRole("button", { name: "Edit Walk" }));
    expect(screen.getByLabelText("Duration")).toHaveValue("");
    expect(screen.getByLabelText("Event end time")).toHaveValue("9:37am");
    expect(screen.getByLabelText("Event end time")).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Choose Duration" }));
    await user.click(screen.getByRole("button", { name: "45 min" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onUpdate).toHaveBeenCalledWith(1, expect.objectContaining({ ends_at: "09:45" }));
  });

  it("keeps the create form times and all day checkbox on mobile", async () => {
    mockViewport(390);
    const user = userEvent.setup();

    renderWithTheme(
      <DayAgenda title="Sun, Nov 22" items={[]} onAdd={jest.fn()} onDelete={jest.fn()} />
    );

    await user.click(screen.getByText("Add Event"));
    expect(screen.getByLabelText("Event start time")).toBeInTheDocument();
    expect(screen.getByLabelText("Event end time")).toBeInTheDocument();
    expect(screen.getByLabelText("Duration")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "all day" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "daily task" })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "dogs" })).toBeInTheDocument();
  });

  it("disables time inputs when all day is checked and saves sentinel times", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[]}
        onAdd={onAdd}
        onDelete={jest.fn()}
      />
    );

    await user.click(screen.getByText("Add Event"));
    await user.type(screen.getByLabelText("Event title"), "Holiday");
    await user.click(screen.getByRole("button", { name: "Choose Event start time" }));
    const startPicker = screen.getByRole("listbox", { name: "Event start time" });
    await user.click(within(startPicker).getByRole("button", { name: "3" }));
    await user.click(within(startPicker).getByRole("button", { name: "00" }));
    const startPm = within(startPicker).getByLabelText("AM (unchecked is PM)");
    if (startPm.checked) await user.click(startPm);
    await user.click(screen.getByLabelText("Event title"));

    expect(screen.getByLabelText("Event start time")).toHaveValue("3:00pm");
    await user.click(screen.getByRole("checkbox", { name: "all day" }));

    expect(screen.getByLabelText("Event start time")).toBeDisabled();
    expect(screen.getByLabelText("Event end time")).toBeDisabled();
    expect(screen.getByLabelText("Event start time")).toHaveValue("");
    expect(screen.getByLabelText("Event end time")).toHaveValue("");

    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    expect(screen.getByLabelText("Event start time")).not.toBeDisabled();
    expect(screen.getByLabelText("Event end time")).not.toBeDisabled();
    expect(screen.getByLabelText("Event start time")).toHaveValue("3:00pm");

    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    await user.click(screen.getByRole("button", { name: "Add event" }));

    await waitFor(() => {
      expect(onAdd).toHaveBeenCalledWith({
        title: "Holiday",
        starts_at: "00:01",
        ends_at: "23:58",
        description: "",
        category: null,
        category_color: null,
        daily_task: false
      });
    });
  });

  it("edits an activity from the large-screen pencil", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[{ id: 1, title: "Walk", starts_at: "09:00", ends_at: "09:30", category: "dogs" }]}
        onDelete={jest.fn()}
        onUpdate={onUpdate}
      />
    );

    await user.click(screen.getByRole("button", { name: "Edit Walk" }));
    const titleInput = screen.getByLabelText("Event title");
    await user.clear(titleInput);
    await user.type(titleInput, "Park walk");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          title: "Park walk",
          starts_at: "09:00",
          ends_at: "09:30",
          category: "dogs"
        })
      );
    });
  });

  it("edits an activity from the mobile detail view", async () => {
    mockViewport(390);
    const user = userEvent.setup();
    const onUpdate = jest.fn();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[{ id: 1, title: "Walk", starts_at: "09:00", ends_at: "09:30", category: "dogs" }]}
        onDelete={jest.fn()}
        onUpdate={onUpdate}
      />
    );

    await user.click(screen.getByRole("button", { name: "Walk" }));
    await user.click(screen.getByRole("button", { name: "Edit Walk" }));
    const titleInput = screen.getByLabelText("Event title");
    await user.clear(titleInput);
    await user.type(titleInput, "Park walk");
    await user.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          title: "Park walk",
          starts_at: "09:00",
          ends_at: "09:30",
          category: "dogs"
        })
      );
    });
  });
  it("creates a daily task when the daily task checkbox is checked", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();

    renderWithTheme(
      <DayAgenda title="Sun, Nov 22" items={[]} onAdd={onAdd} onDelete={jest.fn()} />
    );

    await user.click(screen.getByText("Add Event"));
    await user.type(screen.getByLabelText("Event title"), "Water plants");
    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    const dailyTask = screen.getByRole("checkbox", { name: "daily task" });
    expect(dailyTask).not.toBeChecked();
    await user.click(dailyTask);
    await user.click(screen.getByRole("button", { name: "Add event" }));

    await waitFor(() => {
      expect(onAdd).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Water plants", daily_task: true })
      );
    });

    await user.click(screen.getByText("Add Event"));
    expect(screen.getByRole("checkbox", { name: "daily task" })).not.toBeChecked();
  });

  it("keeps and updates the daily task flag when editing", async () => {
    const user = userEvent.setup();
    const onUpdate = jest.fn();

    renderWithTheme(
      <DayAgenda
        title="Sun, Nov 22"
        items={[{ id: 4, title: "Water plants", starts_at: "09:00", daily_task: true }]}
        onDelete={jest.fn()}
        onUpdate={onUpdate}
      />
    );

    await user.click(screen.getByRole("button", { name: "Edit Water plants" }));
    expect(screen.getByRole("checkbox", { name: "daily task" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onUpdate).toHaveBeenLastCalledWith(4, expect.objectContaining({ daily_task: true }));

    await user.click(screen.getByRole("button", { name: "Edit Water plants" }));
    await user.click(screen.getByRole("checkbox", { name: "daily task" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onUpdate).toHaveBeenLastCalledWith(4, expect.objectContaining({ daily_task: false }));
  });
});
