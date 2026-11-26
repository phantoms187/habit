import styled from "styled-components";

export const Article = styled.article`
  background: ${({ theme }) => theme.colors.cream};
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 0.9rem;
  display: grid;
  gap: 0.55rem;
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: start;
  color: ${({ theme }) => theme.colors.forest};
`;

export const Title = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 1.05rem;
`;

export const Body = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.ink};
  white-space: pre-wrap;
`;
