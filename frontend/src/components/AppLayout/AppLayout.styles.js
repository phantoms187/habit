import styled from "styled-components";

export const Shell = styled.div`
  min-height: 100vh;
`;

export const Main = styled.main`
  /* 80% of available width, centered */
  width: 80%;
  max-width: none;
  box-sizing: border-box;
  margin: 1.5rem auto 2.5rem;
  display: grid;
  gap: 1.25rem;
`;
