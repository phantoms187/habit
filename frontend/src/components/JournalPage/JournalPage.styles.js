import styled from "styled-components";
import { SchedulePane, Status } from "../SchedulePage/SchedulePage.styles";

const fillColumn = ({ $fill }) =>
  $fill &&
  `
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
`;

export const JournalPane = styled(SchedulePane)`
  ${fillColumn}
  font-family: ${({ theme }) => theme.fonts.journal};

  > ${Status} {
    margin-bottom: 1.25rem;
  }

  h1,
  h2,
  h3 {
    font-family: ${({ theme }) => theme.fonts.journal};
    font-weight: 700;
    letter-spacing: normal;
  }
`;

export const DailyJournal = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  ${fillColumn}
`;
