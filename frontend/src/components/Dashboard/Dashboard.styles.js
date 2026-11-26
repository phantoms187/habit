import styled from "styled-components";

/**
 * Top: side stack 2/5 + schedule 3/5 (matched height).
 * Notes: full width below.
 */
export const Board = styled.div`
  display: grid;
  row-gap: 1.15rem;
  column-gap: 1.15rem;
  grid-template-columns: 1fr;

  @media (min-width: 960px) {
    /* Side stack ~1/3, schedule ~2/3 — wider event bubbles */
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    /* ~30% under prior 4.6rem middle gap */
    column-gap: 2.4rem;
    align-items: stretch;
  }
`;

export const ScheduleSlot = styled.div`
  min-width: 0;
  max-width: 100%;

  > * {
    height: 100%;
    max-width: 100%;
    min-width: 0;
  }
`;

/** Priorities / tasks / exercise / excitement — left 3/5, fills schedule height. */
export const SideStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  min-width: 0;
  max-width: 100%;
  min-height: 0;

  @media (min-width: 960px) {
    height: 100%;
  }

  > * {
    flex: 1 1 0;
    min-height: 0;
    min-width: 0;
    max-width: 100%;
    display: flex;
    flex-direction: column;
  }

  > * > * {
    flex: 1 1 auto;
    min-height: 0;
    min-width: 0;
    max-width: 100%;
    height: auto;
    overflow: hidden;
  }
`;

export const PrioritiesSlot = styled.div``;

export const TodosSlot = styled.div``;

export const ExerciseSlot = styled.div``;

export const ExcitementSlot = styled.div``;

export const NotesSlot = styled.div`
  min-width: 0;
  max-width: 100%;

  @media (min-width: 960px) {
    grid-column: 1 / -1;
  }
`;

export const Status = styled.p`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
`;
