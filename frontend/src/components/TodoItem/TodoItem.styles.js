import styled from "styled-components";

export const Row = styled.li`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.7rem;
  align-items: center;
  padding: 0.55rem 0.15rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.parchment};
`;

export const Checkbox = styled.input`
  width: 1.1rem;
  height: 1.1rem;
  accent-color: ${({ theme }) => theme.colors.forest};
`;

export const Title = styled.span`
  color: ${({ theme, $completed }) => ($completed ? theme.colors.forest : theme.colors.forest)};
  text-decoration: ${({ $completed }) => ($completed ? "line-through" : "none")};
`;
