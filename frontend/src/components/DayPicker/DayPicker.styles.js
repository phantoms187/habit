import styled from "styled-components";

export const DateLabel = styled.p`
  margin: 0;
  min-width: 0;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: ${({ $onHeader }) =>
    $onHeader ? "calc(1.2rem * 1.5 + 4px)" : "1.2rem"};
  font-weight: 700;
  color: ${({ theme, $onHeader }) => ($onHeader ? theme.colors.white : theme.colors.forest)};
  white-space: nowrap;
  justify-self: center;
`;

export const Controls = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  width: 100%;
  gap: 0.75rem;

  /* Prev flush left, next flush right of the nav span */
  > button:first-of-type {
    justify-self: start;
  }

  > button:last-of-type {
    justify-self: end;
  }
`;

/**
 * Prev/Next in header — same Today look (transparent + sage border + white),
 * ~50% bigger overall and elongated horizontally.
 */
export const HeaderNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  margin: 0;
  /* Today compact is 0.35/0.8 @ 0.95rem → ×1.5, then stretch X further */
  padding: calc(0.35rem * 1.5) calc(0.8rem * 1.5 * 1.45);
  min-width: 6.5rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  box-shadow: none;
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: calc(0.95rem * 1.5);
  line-height: 1.2;
  cursor: pointer;
  transition: 0.15s ease;

  &:hover {
    background: transparent;
    filter: brightness(1.08);
  }
`;
