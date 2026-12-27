import { calendarEvents } from "./dailyTask";

describe("calendarEvents", () => {
  it("drops daily tasks and keeps regular and unflagged events", () => {
    const event = { id: 1, title: "Meeting", daily_task: false };
    const legacy = { id: 2, title: "Walk" };
    const task = { id: 3, title: "Water plants", daily_task: true };

    expect(calendarEvents([event, task, legacy])).toEqual([event, legacy]);
  });

  it("treats missing items as an empty list", () => {
    expect(calendarEvents(undefined)).toEqual([]);
  });
});
