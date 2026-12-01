import styled from "styled-components";

export const Title = styled.h1`
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.forestDeep};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(1.75rem, 4vw, 2.35rem);
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.15;
`;

export const ScaffoldNote = styled.p`
  margin: 0.35rem auto 0;
  max-width: 28rem;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 1rem;
  line-height: 1.45;
`;
