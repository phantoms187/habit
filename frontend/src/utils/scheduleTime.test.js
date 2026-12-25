import { endsOnNextDay, withNextDayLabel } from "./scheduleTime";

describe("endsOnNextDay", () => {
  it("detects overnight clock ranges", () => {
    expect(endsOnNextDay("23:30", "00:30")).toBe(true);
    expect(endsOnNextDay("23:59", "03:55")).toBe(true);
  });

  it("leaves same-day ranges alone", () => {
    expect(endsOnNextDay("09:30", "10:00")).toBe(false);
    expect(endsOnNextDay("23:30", "23:59")).toBe(false);
    expect(endsOnNextDay("23:30", "")).toBe(false);
  });
});

describe("withNextDayLabel", () => {
  it("marks overnight ranges", () => {
    expect(withNextDayLabel("11:30pm – 12:30am", "23:30", "00:30")).toBe(
      "11:30pm – 12:30am (next day)"
    );
  });

  it("does not mark same-day ranges", () => {
    expect(withNextDayLabel("9:30am – 10:00am", "09:30", "10:00")).toBe("9:30am – 10:00am");
  });
});
