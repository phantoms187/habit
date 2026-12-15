import styled from "styled-components";

export const Row = styled.li`
  background: ${({ theme }) => theme.colors.cream};
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 0.9rem;
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 0.45rem 0.75rem;
  align-items: start;
  color: ${({ theme, $completed }) => ($completed ? theme.colors.muted : theme.colors.forest)};
`;

export const Checkbox = styled.input`
  width: 1.1rem;
  height: 1.1rem;
  margin-top: 0.2rem;
  accent-color: ${({ theme }) => theme.colors.forest};
`;

export const Title = styled.h3`
  margin: 0;
  color: ${({ theme, $completed }) => ($completed ? theme.colors.muted : theme.colors.forest)};
  font-size: 1.05rem;
  text-decoration: ${({ $completed }) => ($completed ? "line-through" : "none")};
`;

export const Meta = styled.div`
  grid-column: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.muted};
`;

export const Picker = styled.div`
  grid-column: 1 / -1;
`;
