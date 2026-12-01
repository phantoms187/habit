import styled from "styled-components";

/** Week N (28px/1.2) + gap + range (16px/1.25) — tallest period label in the header. */
export const HEADER_PERIOD_LABEL_MIN_HEIGHT = "calc(28px * 1.2 + 0.15rem + 16px * 1.25)";

export const DateLabel = styled.p`
  margin: 0;
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  /* Header: daily/monthly/week title 28px; week date range 16px. */
  font-size: ${({ $onHeader, $tone }) => {
    if ($tone === "weekRange") return "16px";
    if ($onHeader) return "28px";
    return "1.2rem";
  }};
  font-weight: 700;
  color: ${({ theme, $onHeader }) => ($onHeader ? theme.colors.white : theme.colors.forest)};
  white-space: ${({ $allowWrap }) => ($allowWrap ? "normal" : "nowrap")};
  overflow: ${({ $allowWrap }) => ($allowWrap ? "visible" : "hidden")};
  text-overflow: ${({ $allowWrap }) => ($allowWrap ? "clip" : "ellipsis")};
  line-height: ${({ $allowWrap, $onHeader }) => {
    if ($allowWrap) return 1.25;
    if ($onHeader) return 1.2;
    return "inherit";
  }};

  > sup {
    font-size: 0.55em;
    line-height: 0;
    vertical-align: super;
  }

  @media (max-width: 720px) {
    font-size: ${({ $onHeader, $tone }) => {
      if ($tone === "weekRange") return "16px";
      if ($onHeader) return "28px";
      return "1.1rem";
    }};
  }
`;

/** Stacked week title + date range, centered between prev/next. */
export const WeekLabelStack = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  min-height: ${HEADER_PERIOD_LABEL_MIN_HEIGHT};
  text-align: center;
`;

/**
 * Prev | Date | Next — fixed 42px gaps (not space-between / far apart).
 * min-height matches weekly/agenda so daily/monthly don't shrink the header.
 */
export const Controls = styled.div`
  display: inline-flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 42px;
  width: auto;
  max-width: 100%;
  min-width: 0;
  min-height: ${HEADER_PERIOD_LABEL_MIN_HEIGHT};
  box-sizing: border-box;
  margin: 0 auto;

  > button {
    flex: 0 0 auto;
  }

  @media (max-width: 520px) {
    flex-wrap: wrap;
    row-gap: 0.45rem;
    column-gap: 42px;

    > button:first-of-type {
      order: 1;
    }

    > ${DateLabel},
    > ${WeekLabelStack} {
      order: 0;
      flex: 1 0 100%;
    }

    > button:last-of-type {
      order: 1;
    }
  }
`;

/** Icon-only prev/next in the header (left/right arrows). */
export const HeaderNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0.35rem;
  min-width: 2.1rem;
  min-height: 2.1rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  box-shadow: none;
  color: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  transition: 0.15s ease;

  svg {
    display: block;
    width: 1.15rem;
    height: 1.15rem;
  }

  &:hover:not(:disabled),
  &:focus-visible:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;
