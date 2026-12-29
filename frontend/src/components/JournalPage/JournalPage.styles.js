import styled from "styled-components";
import { SchedulePane } from "../SchedulePage/SchedulePage.styles";

const fillColumn = ({ $fill }) =>
  $fill &&
  `
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
`;

export const JournalPane = styled(SchedulePane)`
  ${fillColumn}
`;

export const DailyJournal = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  ${fillColumn}
`;
