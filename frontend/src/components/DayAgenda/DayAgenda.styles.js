import styled from "styled-components";

export const Stack = styled.div`
  display: grid;
  gap: 0.55rem;
`;

export const Empty = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.95rem;
`;
