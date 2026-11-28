import styled from "styled-components";

export const DateLabel = styled.p`
  margin: 0;
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: ${({ $onHeader }) =>
    $onHeader ? "calc(1.2rem * 1.5 + 4px)" : "1.2rem"};
  font-weight: 700;
  color: ${({ theme, $onHeader }) => ($onHeader ? theme.colors.white : theme.colors.forest)};
  white-space: ${({ $allowWrap }) => ($allowWrap ? "normal" : "nowrap")};
  overflow: ${({ $allowWrap }) => ($allowWrap ? "visible" : "hidden")};
  text-overflow: ${({ $allowWrap }) => ($allowWrap ? "clip" : "ellipsis")};
  line-height: ${({ $allowWrap }) => ($allowWrap ? 1.25 : "inherit")};

  > sup {
    font-size: 0.55em;
    line-height: 0;
    vertical-align: super;
  }

  @media (max-width: 1100px) {
    font-size: ${({ $onHeader }) => ($onHeader ? "1.35rem" : "1.2rem")};
  }

  @media (max-width: 720px) {
    font-size: ${({ $onHeader }) => ($onHeader ? "1.05rem" : "1.1rem")};
  }
`;

/**
 * Prev | Date | Next — fixed 42px gaps (not space-between / far apart).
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

    > ${DateLabel} {
      order: 0;
      flex: 1 0 100%;
    }

    > button:last-of-type {
      order: 1;
    }
  }
`;

/**
 * Prev/Next in header — match Today (header + compact) exactly.
 * Was ~1.5× elongated; ~70% of that ≈ Today sizing.
 */
export const HeaderNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  margin: 0;
  padding: 0.35rem 0.8rem;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  box-shadow: none;
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: 0.95rem;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: 0.15s ease;

  &:hover {
    background: transparent;
    filter: brightness(1.08);
  }
`;
