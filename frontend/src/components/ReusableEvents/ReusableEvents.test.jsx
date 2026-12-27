import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithTheme } from "../../test-utils";
import * as api from "../../api/client";
import ReusableEvents from "./ReusableEvents";
import ReusableEventsPanel from "./ReusableEventsPanel";

jest.mock("../../api/client");

const walk = { id: 1, title: "Walk", category: "dogs", category_color: null, daily_task: true };
const errand = { id: 2, title: "Post office", category: "errands", category_color: "#112233", daily_task: false };

const renderList = (props = {}) => {
  const handlers = {
    onCreate: jest.fn(),
    onUpdate: jest.fn(),
    onDelete: jest.fn(),
    onSchedule: jest.fn()
  };
  renderWithTheme(
    <ReusableEvents events={[walk, errand]} dayLabel="Sun, Nov 22" {...handlers} {...props} />
  );
  return handlers;
};

const typeTime = async (user, label, value) => {
  await user.type(screen.getByLabelText(label), `${value}{Enter}`);
};

describe("ReusableEvents", () => {
  it("shows an empty state", () => {
    renderList({ events: [] });
    expect(screen.getByText(/No reusable events yet/)).toBeInTheDocument();
  });

  it("creates a reusable event with category and daily task", async () => {
    const user = userEvent.setup();
    const { onCreate } = renderList({ events: [] });
    await user.click(screen.getByText("Add Reusable"));
    await user.click(screen.getByRole("button", { name: "Add reusable" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Add an event title.");

    await user.type(screen.getByLabelText("Reusable event title"), "Stretch");
    expect(screen.getByRole("checkbox", { name: "daily task" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "health" }));
    await user.click(screen.getByRole("button", { name: "Add reusable" }));

    expect(onCreate).toHaveBeenCalledWith({
      title: "Stretch",
      category: "health",
      category_color: null,
      daily_task: true
    });
    await waitFor(() => expect(screen.queryByLabelText("Reusable event title")).not.toBeInTheDocument());
  });

  it("edits a reusable event and keeps its custom category", async () => {
    const user = userEvent.setup();
    const { onUpdate } = renderList();
    await user.click(screen.getByRole("button", { name: "Edit reusable event Post office" }));
    const title = screen.getByLabelText("Reusable event title");
    expect(title).toHaveValue("Post office");
    expect(screen.getByLabelText("Custom category")).toHaveValue("errands");
    expect(screen.getByRole("checkbox", { name: "daily task" })).not.toBeChecked();
    await user.type(title, " run");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onUpdate).toHaveBeenCalledWith(2, {
      title: "Post office run",
      category: "errands",
      category_color: "#112233",
      daily_task: false
    });
  });

  it("saves a new reusable event with daily task unchecked", async () => {
    const user = userEvent.setup();
    const { onCreate } = renderList({ events: [] });
    await user.click(screen.getByText("Add Reusable"));
    await user.type(screen.getByLabelText("Reusable event title"), "Meeting");
    await user.click(screen.getByRole("checkbox", { name: "daily task" }));
    await user.click(screen.getByRole("button", { name: "Add reusable" }));
    expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ title: "Meeting", daily_task: false }));
  });

  it("defaults to a daily task when an event has no saved value", async () => {
    const user = userEvent.setup();
    const { onSchedule } = renderList({ events: [{ id: 3, title: "Read" }] });
    await user.click(screen.getByRole("button", { name: "Edit reusable event Read" }));
    expect(screen.getByRole("checkbox", { name: "daily task" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "Read" }));
    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));
    expect(onSchedule).toHaveBeenCalledWith(expect.objectContaining({ title: "Read", daily_task: true }));
  });

  it("keeps the form open when saving fails", async () => {
    const user = userEvent.setup();
    renderList({ onUpdate: jest.fn().mockRejectedValue(new Error("Nope")) });
    await user.click(screen.getByRole("button", { name: "Edit reusable event Walk" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nope");
    expect(screen.getByLabelText("Reusable event title")).toHaveValue("Walk");
  });

  it("deletes a reusable event after confirmation", async () => {
    const user = userEvent.setup();
    const { onDelete } = renderList();
    await user.click(screen.getByRole("button", { name: "Remove reusable event Walk" }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    expect(onDelete).toHaveBeenCalledWith(walk);
  });

  it("adds a reusable event to the schedule with the entered time and its details", async () => {
    const user = userEvent.setup();
    const { onSchedule } = renderList();
    await user.click(screen.getByRole("button", { name: "Walk" }));
    expect(screen.getByText("Add Walk to Sun, Nov 22")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Pick or type a start time.");

    await typeTime(user, "Start time", "9:00am");
    await typeTime(user, "End time", "9:30am");
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));
    expect(onSchedule).toHaveBeenCalledWith({
      title: "Walk",
      starts_at: "09:00",
      ends_at: "09:30",
      category: "dogs",
      category_color: null,
      daily_task: true
    });
    await waitFor(() => expect(screen.queryByLabelText("Start time")).not.toBeInTheDocument());
  });

  it("keeps the category beside the title and the actions apart", () => {
    renderList();
    const summary = screen.getByRole("button", { name: "Walk" }).parentElement;
    expect(screen.getByText("dogs").parentElement).toBe(summary);
    const actions = screen.getByRole("button", { name: "Edit reusable event Walk" }).parentElement;
    expect(summary.nextElementSibling).toBe(actions);
    expect(actions).toHaveStyle({ marginLeft: "auto" });
  });

  it("schedules a reusable event using a duration", async () => {
    const user = userEvent.setup();
    const { onSchedule } = renderList();
    await user.click(screen.getByRole("button", { name: "Walk" }));
    await typeTime(user, "Start time", "9:00am");
    await user.type(screen.getByLabelText("Duration"), "30");
    expect(screen.getByLabelText("End time")).toBeDisabled();
    expect(screen.getByLabelText("End time")).toHaveValue("9:30am");

    await user.clear(screen.getByLabelText("Duration"));
    expect(screen.getByLabelText("End time")).toBeEnabled();

    await user.type(screen.getByLabelText("Duration"), "2h");
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));
    expect(onSchedule).toHaveBeenCalledWith(
      expect.objectContaining({ starts_at: "09:00", ends_at: "11:00" })
    );
  });

  it("carries custom colors and supports all day", async () => {
    const user = userEvent.setup();
    const { onSchedule } = renderList();
    await user.click(screen.getByRole("button", { name: "Post office" }));
    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    await user.click(screen.getByRole("button", { name: "Add to schedule" }));
    expect(onSchedule).toHaveBeenCalledWith({
      title: "Post office",
      starts_at: "00:01",
      ends_at: "23:58",
      category: "errands",
      category_color: "#112233",
      daily_task: false
    });
  });

  it("keeps edit and delete inside the opened event on mobile", async () => {
    const original = window.matchMedia;
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: true,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    }));
    try {
      const user = userEvent.setup();
      const { onDelete } = renderList();
      expect(screen.queryByRole("button", { name: "Edit reusable event Walk" })).not.toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Walk" }));
      await user.click(screen.getByRole("button", { name: "Delete reusable event Walk" }));
      await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
      expect(onDelete).toHaveBeenCalledWith(walk);
      await user.click(screen.getByRole("button", { name: "Edit reusable event Walk" }));
      expect(screen.getByLabelText("Reusable event title")).toHaveValue("Walk");
    } finally {
      window.matchMedia = original;
    }
  });

  it("cancels scheduling", async () => {
    const user = userEvent.setup();
    const { onSchedule } = renderList();
    await user.click(screen.getByRole("button", { name: "Walk" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByLabelText("Start time")).not.toBeInTheDocument();
    expect(onSchedule).not.toHaveBeenCalled();
  });
});

describe("ReusableEventsPanel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.fetchReusableEvents.mockResolvedValue([walk]);
  });

  it("persists create, edit, and delete through the API", async () => {
    const user = userEvent.setup();
    api.createReusableEvent.mockResolvedValue(errand);
    api.updateReusableEvent.mockResolvedValue({ ...walk, title: "Stroll" });
    api.deleteReusableEvent.mockResolvedValue(null);
    renderWithTheme(<ReusableEventsPanel dayLabel="Sun, Nov 22" onSchedule={jest.fn()} />);
    expect(await screen.findByRole("button", { name: "Walk" })).toBeInTheDocument();

    await user.click(screen.getByText("Add Reusable"));
    await user.type(screen.getByLabelText("Reusable event title"), "Post office");
    await user.click(screen.getByRole("button", { name: "Add reusable" }));
    expect(await screen.findByRole("button", { name: "Post office" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit reusable event Walk" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("button", { name: "Stroll" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove reusable event Stroll" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Stroll" })).not.toBeInTheDocument());
    expect(api.deleteReusableEvent).toHaveBeenCalledWith(1);
  });

  it("shows a delete error", async () => {
    const user = userEvent.setup();
    api.deleteReusableEvent.mockRejectedValue(new Error("Delete failed"));
    renderWithTheme(<ReusableEventsPanel dayLabel="Sun, Nov 22" onSchedule={jest.fn()} />);
    await user.click(await screen.findByRole("button", { name: "Remove reusable event Walk" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Delete failed");
    expect(screen.getByRole("button", { name: "Walk" })).toBeInTheDocument();
  });

  it("shows a load error", async () => {
    api.fetchReusableEvents.mockRejectedValue(new Error("Load failed"));
    renderWithTheme(<ReusableEventsPanel dayLabel="Sun, Nov 22" onSchedule={jest.fn()} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Load failed");
  });
});
