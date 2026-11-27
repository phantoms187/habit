import styled from "styled-components";

export const Page = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem 3rem;
  background:
    radial-gradient(
      ellipse 90% 60% at 50% -10%,
      ${({ theme }) => theme.colors.parchment} 0%,
      transparent 55%
    ),
    linear-gradient(
      165deg,
      ${({ theme }) => theme.colors.cream} 0%,
      ${({ theme }) => theme.colors.sand} 100%
    );
`;

export const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1.25rem 4rem;
  min-height: 40vh;
`;

export const Welcome = styled.h1`
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.forestDeep};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(2rem, 5vw, 2.85rem);
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.15;
`;

export const Lead = styled.p`
  margin: 0.75rem 0 0;
  max-width: 22rem;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 1.05rem;
`;
