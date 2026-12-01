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

/** Silent half-hour end-cap spacer (no unassigned-time text). */
export const GapSpacer = styled.div`
  height: 2.75rem;
  min-height: 2.75rem;
`;
