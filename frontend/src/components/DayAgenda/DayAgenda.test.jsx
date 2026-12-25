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

  it("shows time, category, edit, and delete on large screens", async () => {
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

    expect(screen.getByRole("button", { name: "Walk" })).toBeInTheDocument();
    expect(screen.getByText("8:00am – 8:30am")).toBeInTheDocument();
    expect(screen.getByText("dogs")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit Walk" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Walk" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Walk" }));
    const description = screen.getByRole("dialog", { name: "Walk description" });
    expect(description).toHaveTextContent("Park loop");
    expect(screen.queryByRole("dialog", { name: "Walk details" })).not.toBeInTheDocument();
  });

  it("hides time, category, and actions on mobile, then shows them in the detail", async () => {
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

    expect(screen.getByRole("button", { name: "Walk" })).toBeInTheDocument();
    expect(screen.queryByText("8:00am – 8:30am")).not.toBeInTheDocument();
    expect(screen.queryByText("dogs")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit Walk" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove Walk" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Walk" }));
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

  it("shows overnight times with a next-day indication in the mobile detail", async () => {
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

    expect(screen.getByRole("button", { name: "Book cab 313 615am" })).toBeInTheDocument();
    expect(screen.queryByText("11:30pm – 12:30am (next day)")).not.toBeInTheDocument();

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

  it("hides all day on the mobile card and shows it in the detail", async () => {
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

    expect(screen.queryByText("all day")).not.toBeInTheDocument();
    expect(screen.queryByText("12:01am – 11:58pm")).not.toBeInTheDocument();
    expect(screen.queryByText("growth")).not.toBeInTheDocument();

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
        category_color: null
      });
    });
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
    expect(screen.getByRole("checkbox", { name: "all day" })).toBeInTheDocument();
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
        category_color: null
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
});
