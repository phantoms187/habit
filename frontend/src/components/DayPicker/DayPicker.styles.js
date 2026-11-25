import styled from "styled-components";

export const DateLabel = styled.p`
  margin: 0;
  min-width: 12rem;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.2rem;
  font-weight: 700;
  color: ${({ theme, $onHeader }) => ($onHeader ? theme.colors.white : theme.colors.forest)};
  white-space: nowrap;
`;

export const Controls = styled.div`
  display: grid;
  grid-template-columns: auto auto auto;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
`;
