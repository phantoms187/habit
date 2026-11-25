import styled from "styled-components";

export const Board = styled.div`
  display: grid;
  gap: 1.15rem;
  grid-template-columns: 1fr;

  @media (min-width: 960px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1.15fr);
  }
`;

const span = (start, end, row) => `
  @media (min-width: 960px) {
    grid-column: ${start} / ${end};
    ${row ? `grid-row: ${row};` : ""}
  }
`;

export const ExcitementSlot = styled.div`
  ${span(1, 3)}
`;

export const ExerciseSlot = styled.div`
  ${span(3, 5)}
`;

export const PrioritiesSlot = styled.div`
  ${span(1, 3)}
  /* Hug content — leftover below stays page bg (don't stretch with schedule). */
  align-self: start;

  > * {
    min-height: 0;
    height: auto;
  }
`;

export const TodosSlot = styled.div`
  ${span(1, 3)}
  align-self: start;

  > * {
    min-height: 0;
    height: auto;
  }
`;

export const ScheduleSlot = styled.div`
  ${span(3, 5, "2 / 4")}

  > * {
    height: 100%;
  }
`;

export const NotesSlot = styled.div`
  ${span(1, 5)}
`;

export const Status = styled.p`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
`;
