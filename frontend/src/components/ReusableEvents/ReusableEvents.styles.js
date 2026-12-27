import styled from "styled-components";
import { Status } from "../Dashboard/Dashboard.styles";
import { Stack } from "../DayAgenda/DayAgenda.styles";
import { AddEvent, FieldLabel, ScheduleEntryCard } from "../ScheduleList/ScheduleList.styles";

/**
 * Reuses the daily schedule's look. Only the list layout differs: each entry
 * carries the shared opacity so the time form between entries stays solid.
 */
export const EventStack = styled(Stack)`
  grid-template-columns: minmax(0, 1fr);
  opacity: 1;
`;

export const EventEntry = styled(ScheduleEntryCard)`
  opacity: 0.69;
  cursor: pointer;
`;

export const TimeFormHeading = styled(FieldLabel)`
  margin: 0;
  overflow-wrap: anywhere;
`;

export const TimeForm = styled(AddEvent)`
  position: relative;
  z-index: 1;
  margin-top: 0;
  margin-bottom: 0.75rem;
`;

export const FormActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
`;

export const PanelStatus = styled(Status)`
  margin-top: 20px;
`;
