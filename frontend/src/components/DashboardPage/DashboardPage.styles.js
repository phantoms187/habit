import styled from "styled-components";

export { Content } from "../Landing/Landing.styles";

export const Title = styled.h1`
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.forestDeep};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(2rem, 5vw, 2.85rem);
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.15;
`;
