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

/** Prev/Next in header — identical to Today (bg, border, text, size). */
export const HeaderNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  margin: 0;
  padding: 0.35rem 0.8rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  box-shadow: none;
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: 0.15s ease;

  &:hover {
    background: transparent;
    filter: brightness(1.08);
  }
`;
