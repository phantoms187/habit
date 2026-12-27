import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithTheme } from "../../test-utils";
import EventTimeFields from "./EventTimeFields";

const Harness = ({ initial = { start: "09:00", end: "09:20", duration: "" } }) => {
  const [times, setTimes] = useState(initial);
  const [allDay, setAllDay] = useState(false);
  return (
    <EventTimeFields
      idPrefix="test"
      {...times}
      onChange={setTimes}
      allDay={allDay}
      onAllDayChange={setAllDay}
    />
  );
};

const startField = () => screen.getByLabelText("Event start time");
const endField = () => screen.getByLabelText("Event end time");
const durationField = () => screen.getByLabelText("Duration");

describe("EventTimeFields", () => {
  it("leaves the end time editable until a duration is entered", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    expect(endField()).toBeEnabled();
    expect(endField()).toHaveValue("9:20am");

    await user.type(durationField(), "45");
    expect(endField()).toBeDisabled();
    expect(screen.getByRole("button", { name: "Choose Event end time" })).toBeDisabled();
    expect(endField()).toHaveValue("9:45am");

    await user.tab();
    expect(durationField()).toHaveValue("45 min");
  });

  it("re-enables the end time when the duration is cleared", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    await user.type(durationField(), "1 hr{Enter}");
    expect(endField()).toHaveValue("10:00am");

    await user.clear(durationField());
    expect(endField()).toBeEnabled();
    expect(endField()).toHaveValue("10:00am");
  });

  it("restores the earlier end time when an uncommitted duration is erased", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    await user.type(durationField(), "30{Backspace}{Backspace}");
    expect(endField()).toBeEnabled();
    expect(endField()).toHaveValue("9:20am");

    await user.type(durationField(), "30");
    await user.click(screen.getByRole("button", { name: "Clear Duration" }));
    expect(durationField()).toHaveValue("");
    expect(endField()).toBeEnabled();
    expect(endField()).toHaveValue("9:20am");
  });

  it("moves the end time with the start time while a duration is set", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness initial={{ start: "", end: "", duration: "" }} />);
    await user.click(screen.getByRole("button", { name: "Choose Duration" }));
    await user.click(screen.getByRole("button", { name: "1 hr 30 min" }));
    expect(durationField()).toHaveValue("1 hr 30 min");
    expect(endField()).toBeDisabled();

    await user.type(startField(), "11:00pm{Enter}");
    expect(endField()).toHaveValue("12:30am");
  });

  it("closes the presets only after an outside click completes", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    await user.click(screen.getByRole("button", { name: "Choose Duration" }));
    fireEvent.mouseDown(document.body);
    expect(screen.getByRole("group", { name: "Duration presets" })).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByRole("group", { name: "Duration presets" })).not.toBeInTheDocument();
  });

  it("closes the presets when a time field is clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    await user.click(screen.getByRole("button", { name: "Choose Duration" }));
    await user.click(startField());
    expect(screen.queryByRole("group", { name: "Duration presets" })).not.toBeInTheDocument();
  });

  it("flags an invalid duration after leaving the field", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    await user.type(durationField(), "soon");
    expect(endField()).toBeDisabled();
    await user.tab();
    expect(durationField()).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/Enter a duration under 24 hours/)).toBeInTheDocument();
  });

  it("disables every field for all day and keeps the duration afterwards", async () => {
    const user = userEvent.setup();
    renderWithTheme(<Harness />);
    await user.type(durationField(), "30{Enter}");
    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    [startField(), endField(), durationField()].forEach((field) => {
      expect(field).toBeDisabled();
      expect(field).toHaveValue("");
    });

    await user.click(screen.getByRole("checkbox", { name: "all day" }));
    expect(durationField()).toHaveValue("30 min");
    expect(endField()).toBeDisabled();
    expect(endField()).toHaveValue("9:30am");
  });
});
