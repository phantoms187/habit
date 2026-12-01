import styled from "styled-components";

/** Match ScheduleList Timeline opacity so entry fills look identical. */
export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
  opacity: 0.69;
`;

export const Empty = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.95rem;
`;

export const GapBlock = styled.p`
  margin: 0;
  padding: 0.35rem 0.15rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.8rem;
  font-style: italic;
  font-weight: 600;
`;
