import styled from "styled-components";

export const Empty = styled.p`
  /* Keep for a11y/status; visually quiet so empty title can center */
  margin: 0;
  height: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  position: absolute;
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.7rem;
  align-items: center;
  padding: 0.55rem 0.15rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.parchment};
`;

export const Title = styled.span`
  color: ${({ theme }) => theme.colors.ink};
`;
