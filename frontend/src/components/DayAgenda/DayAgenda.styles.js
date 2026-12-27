import styled from "styled-components";
import { CategoryTag, EntryChrome, EntryTime, TitleToggle } from "../ScheduleList/ScheduleList.styles";

/** Keep the agenda title, time and category in one row when space permits. */
export const InlineEntryChrome = styled(EntryChrome)`
  flex-wrap: wrap;
  gap: 0.25rem 0.45rem;

  > ${TitleToggle} {
    flex: 1 1 3rem;
    min-width: min(3rem, 100%);
  }

  > ${EntryTime} {
    max-width: 100%;
    white-space: normal;
    overflow-wrap: anywhere;
    text-align: left;
  }

  > ${CategoryTag} {
    max-width: 100%;
    overflow-wrap: anywhere;
  }
`;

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

export const AllDayCheck = styled.label`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 0.55rem;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;

  input {
    margin: 0;
  }
`;

export const DailyTaskCheck = styled(AllDayCheck)`
  align-self: flex-start;
  margin: 0;
`;

export const TimeRowWithAllDay = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  align-items: end;
  gap: 0.5rem;

  &:has([role="listbox"]) {
    align-items: start;

    > ${AllDayCheck} {
      margin-top: var(--all-day-open-offset, 2.75rem);
    }
  }

  @media (max-width: 520px) {
    grid-template-columns: minmax(0, 1fr) auto;

    & > *:nth-child(1) {
      grid-column: 1;
      grid-row: 1;
    }

    & > *:nth-child(2) {
      grid-column: 1 / -1;
      grid-row: 2;
    }

    & > *:nth-child(3) {
      grid-column: 2;
      grid-row: 1;
    }
  }
`;

export const DetailActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.55rem;
`;

export const DetailTime = styled.p`
  margin: 0 0 0.35rem;
  font-style: normal;
  font-weight: 700;
`;

export const DetailPanel = styled.div`
  margin-top: 0.35rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
  font-weight: 400;
  line-height: 1.45;
  white-space: normal;

  p {
    margin: 0.35rem 0 0;
    font-style: italic;
  }
`;
