import styled from "styled-components";

export const Surface = styled.section`
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.soft};
  padding: ${({ theme }) => theme.space.lg};
  min-height: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  /* Keep form controls inside the card; pickers may scroll within. */
  overflow-x: hidden;

  input,
  textarea,
  select {
    max-width: 100%;
    box-sizing: border-box;
  }
`;

export const Title = styled.h2`
  margin: 0 0 0.35rem;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 1.55rem;
`;

export const Subtitle = styled.p`
  margin: 0 0 1.15rem;
  color: ${({ theme }) => theme.colors.muted};
`;
