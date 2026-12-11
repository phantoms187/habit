import styled, { keyframes } from "styled-components";

/** Shared vertical stack used by Daily + Weekly schedule boards. */
export const Board = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
`;

/**
 * Figma Daily display (Tripp): three stacked columns —
 * Excited / Tasks / Notes | Priorities / Exercise / Recordings | Days until / Dogs / Times this month
 */
export const DailyBoardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: start;
  min-width: 0;
  max-width: 100%;

  @media (min-width: 900px) {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr) minmax(0, 0.95fr);
  }
`;

export const BoardColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-width: 0;
  max-width: 100%;

  > * {
    min-width: 0;
    max-width: 100%;
  }
`;

/** Two equal columns when space allows; stacks on narrow screens. */
export const CardRow = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  min-width: 0;
  max-width: 100%;

  @media (min-width: 640px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: stretch;
  }

  > * {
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

export const PrioritiesSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const RecordingsSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const TodosSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const ExerciseSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const DaysUntilSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const DogsSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const TimesThisMonthSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const ExcitementSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const NotesSlot = styled.div`
  min-width: 0;
  max-width: 100%;
`;

export const Status = styled.p`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

/** Fixed overlay — no document flow, no layout shift. */
export const LoadingOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: grid;
  place-items: center;
  pointer-events: none;
  background: ${({ theme }) => theme.colors.overlay};
`;

export const LoadingSpinner = styled.div`
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  border: 3px solid ${({ theme }) => theme.colors.parchment};
  border-top-color: ${({ theme }) => theme.colors.forest};
  animation: ${spin} 0.7s linear infinite;
`;
