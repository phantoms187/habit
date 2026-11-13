import styled from "styled-components";

export const Board = styled.div`
  display: grid;
  gap: 1.15rem;
  grid-template-columns: 1fr;

  @media (min-width: 960px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

export const Status = styled.p`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
`;
