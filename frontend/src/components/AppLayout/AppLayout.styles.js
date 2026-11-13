import styled from "styled-components";

export const Shell = styled.div`
  min-height: 100vh;
`;

export const Main = styled.main`
  width: min(1180px, calc(100% - 2rem));
  margin: 1.5rem auto 2.5rem;
  display: grid;
  gap: 1.25rem;
`;
