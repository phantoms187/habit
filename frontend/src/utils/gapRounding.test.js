import { buildEndCapGaps, HALF_HOUR } from "./gapRounding";

describe("buildEndCapGaps", () => {
  it("adds a fixed half-hour before the first item and after the last", () => {
    const gaps = buildEndCapGaps(
      [
        { id: 1, title: "Walk", starts_at: "09:15", ends_at: "09:30" },
        { id: 2, title: "Studio", starts_at: "11:00", ends_at: "11:30" }
      ],
      "07:00",
      "13:00"
    );

    expect(gaps).toEqual([
      {
        key: "gap-before-1",
        start: 9 * 60 + 15 - HALF_HOUR,
        end: 9 * 60 + 15,
        placement: "before-first"
      },
      {
        key: "gap-after-2",
        start: 11 * 60 + 30,
        end: 11 * 60 + 30 + HALF_HOUR,
        placement: "after-last"
      }
    ]);
  });

  it("clips the leading gap to wake and the trailing gap to bed", () => {
    const gaps = buildEndCapGaps(
      [{ id: 1, title: "Walk", starts_at: "07:10", ends_at: "12:50" }],
      "07:00",
      "13:00"
    );

    expect(gaps).toEqual([
      {
        key: "gap-before-1",
        start: 7 * 60,
        end: 7 * 60 + 10,
        placement: "before-first"
      },
      {
        key: "gap-after-1",
        start: 12 * 60 + 50,
        end: 13 * 60,
        placement: "after-last"
      }
    ]);
  });

  it("returns no gaps when the day has no items", () => {
    expect(buildEndCapGaps([], "07:00", "22:00")).toEqual([]);
  });
});
