import styled from "styled-components";

export const Wrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`;

export const DateLabel = styled.p`
  margin: 0;
  min-width: 15rem;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.45rem;
  color: ${({ theme }) => theme.colors.forest};
`;

export const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;
