import styled from "styled-components";

/** List wrapper so ScheduleEntryCard (div) stays valid inside TodoList `<ul>`. */
export const Item = styled.li`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Checkbox = styled.input`
  flex-shrink: 0;
  width: 1.1rem;
  height: 1.1rem;
  margin: 0.15rem 0 0;
  accent-color: ${({ theme }) => theme.colors.forest};
`;

/** Title inside schedule chrome — inherits category ink from the entry surface. */
export const Title = styled.p`
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 0.1rem 0.15rem;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  font-size: inherit;
  line-height: 1.2;
  text-align: left;
  overflow-wrap: anywhere;
  opacity: ${({ $completed }) => ($completed ? 0.65 : 1)};
  text-decoration: ${({ $completed }) => ($completed ? "line-through" : "none")};
`;

export const Picker = styled.div`
  width: 100%;
  padding-top: 0.15rem;
`;
