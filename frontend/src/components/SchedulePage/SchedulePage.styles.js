import styled, { css } from "styled-components";
import { MOBILE_VIEWPORT_MAX_PX } from "../../hooks/useIsMobileViewport";
import { TimeRowWithAllDay } from "../DayAgenda/DayAgenda.styles";
import { TitleRow } from "../ScheduleList/ScheduleList.styles";

export { Status } from "../Dashboard/Dashboard.styles";

export const SchedulePane = styled.div`
  min-width: 0;
  max-width: 100%;

  > * {
    max-width: 100%;
    min-width: 0;
  }

  /* Monthly mobile grid cancels pane side padding; do not clamp it back. */
  @media (max-width: 900px) {
    > [data-month-bleed="true"] {
      max-width: none;
    }
  }
`;

const DAILY_COLUMNS_MIN_PX = MOBILE_VIEWPORT_MAX_PX + 1;

/** Give form fields their own row when a daily card is narrow. */
const narrowDailyFormCss = css`
  ${TitleRow} {
    flex-wrap: wrap;

    input {
      flex-basis: 100%;
    }
  }

  ${TimeRowWithAllDay} {
    --all-day-open-offset: 0;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);

    > *:nth-child(1),
    > *:nth-child(2) {
      grid-column: auto;
      grid-row: auto;
    }

    > *:nth-child(3) {
      grid-column: 1 / -1;
      grid-row: auto;
      justify-self: start;
      margin-bottom: 0;
    }
  }
`;

/** Daily view: schedule and reusable events side by side; stacked on mobile. */
export const DailyScheduleGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  min-width: 0;
  max-width: 100%;

  @media (min-width: ${DAILY_COLUMNS_MIN_PX}px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 520px), (min-width: ${DAILY_COLUMNS_MIN_PX}px) and (max-width: 1200px) {
    ${narrowDailyFormCss}
  }
`;

/** Date row + view switcher stacked in the app header. */
export const HeaderTimeframe = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  width: 100%;
  min-width: 0;
  overflow: visible;
`;

export const ViewSwitcher = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  max-width: 100%;
`;

export const ViewButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0.35rem 0.85rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: 0.95rem;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;
