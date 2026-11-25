import styled from "styled-components";

export const Shell = styled.div`
  min-height: 100vh;
`;

export const Main = styled.main`
  /* Fill browser width; keep a thin edge gutter only */
  width: 100%;
  max-width: none;
  box-sizing: border-box;
  padding: 0 0.75rem;
  margin: 1.5rem 0 2.5rem;
  display: grid;
  gap: 1.25rem;
`;
