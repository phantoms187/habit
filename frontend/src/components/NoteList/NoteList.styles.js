import styled from "styled-components";

export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

export const Form = styled.form`
  display: grid;
  gap: 0.65rem;
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;
