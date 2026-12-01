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

export const ViewSwitcher = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  max-width: 100%;
`;

export const ViewButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0.35rem 0.85rem;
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
  transition: 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;

export const PeriodHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 0.85rem 1rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.md};
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.forestDeep},
    ${({ theme }) => theme.colors.forest}
  );
  color: ${({ theme }) => theme.colors.fern};
`;

export const AgendaStack = styled.div`
  display: grid;
  gap: 1rem;
  align-content: start;
`;
