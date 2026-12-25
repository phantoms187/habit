import {
  HALF_HOUR,
  buildEndCapGaps,
  compressedOffsetMinutes,
  coveredRangesForSchedule,
  visibleSlotsForCovered
} from "./gapRounding";

describe("buildEndCapGaps", () => {
  it("adds only a half-hour before the first item and after the last", () => {
    const gaps = buildEndCapGaps([
      { id: 1, title: "Walk", starts_at: "09:15", ends_at: "09:30" },
      { id: 2, title: "Studio", starts_at: "11:00", ends_at: "11:30" }
    ]);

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

  it("clips the leading gap at midnight and the trailing gap at the end of day", () => {
    const gaps = buildEndCapGaps([{ id: 1, title: "Walk", starts_at: "00:10", ends_at: "23:50" }]);

    expect(gaps).toEqual([
      {
        key: "gap-before-1",
        start: 0,
        end: 10,
        placement: "before-first"
      },
      {
        key: "gap-after-1",
        start: 23 * 60 + 50,
        end: 24 * 60,
        placement: "after-last"
      }
    ]);
  });
});

describe("coveredRangesForSchedule", () => {
  it("keeps end caps + events and drops mid-day filler", () => {
    const covered = coveredRangesForSchedule([
      { id: 1, title: "Walk", starts_at: "09:15", ends_at: "09:30" },
      { id: 2, title: "Studio", starts_at: "11:00", ends_at: "11:30" }
    ]);

    expect(covered).toEqual([
      { start: 8 * 60 + 45, end: 9 * 60 + 30 },
      { start: 11 * 60, end: 12 * 60 }
    ]);
    expect(compressedOffsetMinutes(11 * 60, 8 * 60 + 45, covered)).toBe(45);
    expect(
      visibleSlotsForCovered(
        ["08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00"],
        covered
      )
    ).toEqual(["08:30", "09:00", "11:00", "11:30"]);
  });
});
