import styled from "styled-components";

export const Empty = styled.p`
  margin: 0;
  height: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  position: absolute;
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.75rem;
`;

export const Row = styled.li`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.55rem 0.75rem;
  align-items: center;
  min-width: 0;
`;

export const Meta = styled.div`
  min-width: 0;
  display: grid;
  gap: 0.35rem;
`;

export const Name = styled.p`
  margin: 0;
  min-width: 0;
  color: ${({ theme }) => theme.colors.ink};
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export const Player = styled.audio`
  display: block;
  width: 100%;
  max-width: 100%;
  height: 2rem;
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: ${({ $flush }) => ($flush ? "0" : "0.85rem")};
`;

export const HiddenFile = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;

export const StatusLine = styled.p`
  margin: 0.65rem 0 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
  font-size: 0.9rem;
`;
