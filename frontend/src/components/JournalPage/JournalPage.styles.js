import styled from "styled-components";
import { SchedulePane } from "../SchedulePage/SchedulePage.styles";

export const JournalPane = styled(SchedulePane)`
  ${({ $fill }) =>
    $fill &&
    `
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
  `}
`;

export const DailyJournal = styled.div`
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  width: 100%;
  min-width: 0;
`;
