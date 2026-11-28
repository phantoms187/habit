import styled from "styled-components";

/** Side cards then notes — single column (≥24px gaps). */
export const Board = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
`;

/** Excitement / exercise / priorities / tasks. */
export const SideStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  max-width: 100%;
  min-height: 0;

  > * {
    flex: 1 1 auto;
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
`;

export const Status = styled.p`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
`;
