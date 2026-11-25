import styled from "styled-components";

export const DateLabel = styled.p`
  margin: 0;
  min-width: 0;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.2rem;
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
