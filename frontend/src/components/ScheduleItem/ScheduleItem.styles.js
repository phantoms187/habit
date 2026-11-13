import styled from "styled-components";

export const Row = styled.li`
  display: grid;
  grid-template-columns: 7.5rem 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.7rem 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.parchment};
`;

export const Time = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.moss};
  font-weight: 700;
`;

export const Title = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.ink};
`;
