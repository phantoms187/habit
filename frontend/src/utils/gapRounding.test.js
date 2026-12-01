import {
  buildRoundedGaps,
  ceilHalfHour,
  exclusivePrevHalfHour,
  formatGapDuration,
  nextHourAfter,
  roundGapEdges
} from "./gapRounding";

describe("half-hour / hour marks", () => {
  it("finds the exclusive previous half-hour or hour", () => {
    expect(exclusivePrevHalfHour(9 * 60 + 15)).toBe(9 * 60);
    expect(exclusivePrevHalfHour(9 * 60)).toBe(8 * 60 + 30);
    expect(exclusivePrevHalfHour(9 * 60 + 30)).toBe(9 * 60);
  });

  it("steps to the next hour after :00 or :30", () => {
    expect(nextHourAfter(9 * 60)).toBe(10 * 60);
    expect(nextHourAfter(9 * 60 + 30)).toBe(10 * 60);
    expect(nextHourAfter(9 * 60 + 17)).toBe(10 * 60);
  });

  it("ceils to the next half-hour mark", () => {
    expect(ceilHalfHour(9 * 60 + 17)).toBe(9 * 60 + 30);
    expect(ceilHalfHour(9 * 60 + 30)).toBe(9 * 60 + 30);
  });
});

describe("roundGapEdges", () => {
  it("starts the leading gap at the closest mark before the first item", () => {
    expect(roundGapEdges(7 * 60, 9 * 60 + 15, { afterEventEnd: false })).toEqual({
      start: 9 * 60,
      end: 9 * 60 + 15
    });
    expect(roundGapEdges(7 * 60, 9 * 60, { afterEventEnd: false })).toEqual({
      start: 8 * 60 + 30,
      end: 9 * 60
    });
  });

  it("after :30 end, runs the gap until the next hour (or further before next item)", () => {
    expect(roundGapEdges(9 * 60 + 30, 10 * 60 + 30, { afterEventEnd: true })).toEqual({
      start: 9 * 60 + 30,
      end: 10 * 60
    });
    expect(roundGapEdges(9 * 60 + 30, 12 * 60, { afterEventEnd: true })).toEqual({
      start: 9 * 60 + 30,
      end: 11 * 60 + 30
    });
  });

  it("after :00 end, runs the gap until the next hour (or further before next item)", () => {
    expect(roundGapEdges(9 * 60, 10 * 60 + 30, { afterEventEnd: true })).toEqual({
      start: 9 * 60,
      end: 10 * 60
    });
    expect(roundGapEdges(9 * 60, 11 * 60, { afterEventEnd: true })).toEqual({
      start: 9 * 60,
      end: 10 * 60 + 30
    });
  });
});

describe("buildRoundedGaps", () => {
  it("builds leading, between, and trailing gaps with rounded edges", () => {
    const gaps = buildRoundedGaps(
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
        start: 9 * 60,
        end: 9 * 60 + 15,
        minutes: 15,
        afterId: 1
      },
      {
        key: "gap-after-1",
        start: 9 * 60 + 30,
        end: 10 * 60 + 30,
        minutes: 60,
        afterId: 2
      },
      {
        key: "gap-before-bed",
        start: 11 * 60 + 30,
        end: 12 * 60 + 30,
        minutes: 60,
        afterId: null
      }
    ]);
  });

  it("formats gap durations", () => {
    expect(formatGapDuration(15)).toBe("15m");
    expect(formatGapDuration(60)).toBe("1h");
    expect(formatGapDuration(90)).toBe("1h 30m");
  });
});
