import styled from "styled-components";

export const DateLabel = styled.p`
  margin: 0;
  min-width: 0;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: ${({ $onHeader }) => ($onHeader ? "calc(1.2rem * 1.5)" : "1.2rem")};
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

/** Prev/Next in header: solid sage fill (was outline color), no border. */
export const HeaderNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0.35rem 0.8rem;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.sage};
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: filter 0.15s ease;

  &:hover {
    filter: brightness(1.08);
  }
`;
