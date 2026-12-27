import styled from "styled-components";
import { scheduleEntrySurfaceCss } from "../ScheduleList/ScheduleList.styles";
import { MOBILE_NAV_MAX } from "../SidebarLayout/MobileBottomNav.styles";

export const CalendarShell = styled.div`
  display: grid;
  gap: 0.65rem;
  min-width: 0;
  max-width: 100%;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    gap: 0.25rem;
  }
`;

export const WeekdayRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.45rem;
  min-width: 0;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    gap: 1px;
  }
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

  @media (max-width: ${MOBILE_NAV_MAX}) {
    padding: 0.2rem 0;
    font-size: 0.65rem;
  }
`;

export const MonthGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.45rem;
  min-width: 0;
  max-width: 100%;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    gap: 1px;
    border: 1px solid ${({ theme }) => theme.colors.parchment};
    background: ${({ theme }) => theme.colors.parchment};
    box-sizing: border-box;
  }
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

  @media (max-width: ${MOBILE_NAV_MAX}) {
    min-height: 6.5rem;
    padding: 0.2rem 2px;
    gap: 0.25rem;
    border: 0;
    border-radius: 0;
    box-shadow: none;
    background: ${({ theme, $outside }) => ($outside ? theme.colors.parchment : theme.colors.white)};

    &:focus-visible {
      outline-offset: -2px;
    }
  }

  &[aria-current="date"] {
    border: 2px solid ${({ theme }) => theme.colors.forest};
    padding: calc(0.45rem - 1px) calc(0.4rem - 1px) calc(0.5rem - 1px);

    @media (max-width: ${MOBILE_NAV_MAX}) {
      padding: calc(0.2rem - 2px) 0;

      /* Keep the inset focus ring clear of the today border. */
      &:focus-visible {
        outline-offset: -5px;
      }
    }
  }
`;

export const DayNumber = styled.p`
  margin: 0;
  color: ${({ theme, $today }) => ($today ? theme.colors.forest : theme.colors.bark)};
  font-size: 0.85rem;
  font-weight: ${({ $today }) => ($today ? 800 : 700)};
  line-height: 1.2;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    align-self: center;
    display: grid;
    place-items: center;
    min-width: 1.25rem;
    height: 1.25rem;
    font-size: 0.72rem;
    border-radius: ${({ theme }) => theme.radii.pill};
    background: ${({ theme, $today }) => ($today ? theme.colors.forest : "transparent")};
    color: ${({ theme, $today }) => ($today ? theme.colors.white : theme.colors.bark)};
  }
`;

export const EntryStack = styled.div`
  display: grid;
  gap: 0.35rem;
  opacity: 0.69;
  min-width: 0;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
    opacity: 1;
  }
`;

export const EmptyCell = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.75rem;
`;

/** Extend the month grid to the edges of the mobile pane. */
export const MobileMonthShell = styled(CalendarShell).attrs({ "data-month-bleed": "true" })`
  @media (max-width: ${MOBILE_NAV_MAX}) {
    width: calc(100% + 2.3rem);
    max-width: none;
    margin-left: -1.15rem;
    margin-right: -1.15rem;
  }
`;

export const CompactEntry = styled.div`
  ${scheduleEntrySurfaceCss}
  display: block;
  width: 100%;
  min-width: 0;
  padding: 2px;
  border: 0;
  border-radius: 3px;
  box-shadow: none;
  font-size: 0.65rem;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const MoreEntries = styled.span`
  display: block;
  min-width: 0;
  padding: 1px 2px;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;
