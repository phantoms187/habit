import styled from "styled-components";

/** Match ScheduleList Timeline opacity so entry fills look identical. */
export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
  margin-top: ${({ $spaced }) => ($spaced ? "20px" : "0")};
  opacity: 0.69;
`;

export const Empty = styled.p`
  margin: ${({ $spaced }) => ($spaced ? "20px 0 0" : "0")};
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.95rem;
`;
