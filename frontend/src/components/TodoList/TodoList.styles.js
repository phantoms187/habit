import styled from "styled-components";

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Empty = styled.p`
  margin: 0;
  height: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  position: absolute;
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;
