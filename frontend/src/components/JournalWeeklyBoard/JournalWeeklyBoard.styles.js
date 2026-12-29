import styled from "styled-components";

export const CenteredTitle = styled.p`
  display: grid;
  flex: 1 1 auto;
  place-items: center;
  margin: 0.75rem 0 0;
  min-height: 6.5rem;
  color: ${({ theme }) => theme.colors.forest};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(0.95rem, 1.2vw, 1.2rem);
  font-weight: 650;
  line-height: 1.3;
  text-align: center;
  overflow-wrap: anywhere;
`;
