import styled from "styled-components";
import { notebookCellCss } from "../JournalEntryCount/JournalEntryCount.styles";
import { DayCell } from "../MonthlySchedulePage/MonthlySchedulePage.styles";

export const JournalDayCell = styled(DayCell)`
  ${({ $outside }) => !$outside && notebookCellCss}
`;
