import styled from "styled-components";

export const List = styled.ul`
  list-style: none;
  margin: 0 0 1rem;
  padding: 0;
`;

export const Form = styled.form`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.6rem;
  align-items: end;
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;
