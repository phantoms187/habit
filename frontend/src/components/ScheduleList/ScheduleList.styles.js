import styled from "styled-components";

export const List = styled.ul`
  list-style: none;
  margin: 0 0 1rem;
  padding: 0;
`;

export const Form = styled.form`
  display: grid;
  gap: 0.65rem;
`;

export const TimeRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;
