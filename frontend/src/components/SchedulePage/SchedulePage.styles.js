import styled from "styled-components";

export { Status } from "../Dashboard/Dashboard.styles";

export const SchedulePane = styled.div`
  min-width: 0;
  max-width: 100%;

  > * {
    max-width: 100%;
    min-width: 0;
  }
`;

/** Date row + view switcher stacked in the app header. */
export const HeaderTimeframe = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  width: 100%;
  min-width: 0;
`;

export const ViewSwitcher = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  max-width: 100%;
`;

/** Trailing letters — collapsed by default, fan out on hover/focus (~0.6s). */
export const ViewLabelRest = styled.span`
  display: inline-block;
  max-width: 0;
  margin: 0;
  opacity: 0;
  overflow: hidden;
  vertical-align: bottom;
  white-space: nowrap;
  transition:
    max-width 0.6s ease,
    opacity 0.6s ease,
    margin 0.6s ease;
`;

export const ViewButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0.28rem 0.55rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: 0.95rem;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease;

  &:hover:not(:disabled),
  &:focus-visible:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }

  &:hover ${ViewLabelRest},
  &:focus-visible ${ViewLabelRest} {
    max-width: 4.75rem;
    margin-left: 0;
    opacity: 1;
  }
`;

export const AgendaStack = styled.div`
  display: grid;
  gap: 1rem;
  align-content: start;
`;
