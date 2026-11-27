import styled from "styled-components";

/**
 * Mobile: single column — schedule first, then side cards, then notes (≥24px gaps).
 * Desktop: side stack | schedule; notes full width below.
 */
export const Board = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;

  @media (min-width: 960px) {
    /* Side stack ~1/3, schedule ~2/3 — wider event bubbles */
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    column-gap: 2.4rem;
    row-gap: 24px;
    align-items: stretch;
  }
`;

export const ScheduleSlot = styled.div`
  /* Mobile: schedule first in the single column */
  order: -1;
  min-width: 0;
  max-width: 100%;

  @media (min-width: 960px) {
    order: 0;
  }

  > * {
    height: 100%;
    max-width: 100%;
    min-width: 0;
  }
`;

/** Excitement / exercise / priorities / tasks — stacked under schedule on mobile. */
export const SideStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  max-width: 100%;
  min-height: 0;
  order: 0;

  @media (min-width: 960px) {
    height: 100%;
  }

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
  order: 1;

  @media (min-width: 960px) {
    order: 0;
    grid-column: 1 / -1;
  }
`;

export const Status = styled.p`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
`;

export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;
