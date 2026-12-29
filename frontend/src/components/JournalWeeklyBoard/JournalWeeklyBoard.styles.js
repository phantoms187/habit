import styled from "styled-components";
import { Surface } from "../Card/Card.styles";
import { notebookCellCss } from "../JournalEntryCount/JournalEntryCount.styles";
import { WeekBoard } from "../WeeklySchedulePage/WeeklySchedulePage.styles";

export const JournalWeekBoard = styled(WeekBoard)`
  > ${Surface} {
    ${notebookCellCss}
  }
`;
