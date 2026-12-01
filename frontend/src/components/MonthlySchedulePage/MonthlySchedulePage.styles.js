import styled from "styled-components";

export const CalendarShell = styled.div`
  display: grid;
  gap: 0.65rem;
  min-width: 0;
  max-width: 100%;
`;

export const WeekdayRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.45rem;
  min-width: 0;
`;

export const WeekdayLabel = styled.div`
  margin: 0;
  padding: 0.2rem 0.35rem;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
`;

export const MonthGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.45rem;
  min-width: 0;
  max-width: 100%;
`;

export const DayCell = styled.section`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
  min-height: 7.5rem;
  padding: 0.45rem 0.4rem 0.5rem;
  box-sizing: border-box;
  background: ${({ theme, $outside }) =>
    $outside ? "transparent" : theme.colors.white};
  border: 1px solid
    ${({ theme, $outside }) =>
      $outside ? theme.colors.parchment : theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme, $outside }) => ($outside ? "none" : theme.shadows.soft)};
  opacity: ${({ $outside }) => ($outside ? 0.45 : 1)};
  overflow: hidden;
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};
  transition: border-color 0.15s ease;

  ${({ $clickable, theme }) =>
    $clickable
      ? `
    &:hover {
      border-color: ${theme.colors.forest};
    }
    &:focus-visible {
      outline: 2px solid ${theme.colors.forest};
      outline-offset: 2px;
    }
  `
      : ""}
`;

export const DayNumber = styled.p`
  margin: 0;
  color: ${({ theme, $today }) => ($today ? theme.colors.forest : theme.colors.bark)};
  font-size: 0.85rem;
  font-weight: ${({ $today }) => ($today ? 800 : 700)};
  line-height: 1.2;
`;

export const EntryStack = styled.div`
  display: grid;
  gap: 0.35rem;
  opacity: 0.69;
  min-width: 0;
`;

export const EmptyCell = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.75rem;
`;
