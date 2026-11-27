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

export const BrandMark = styled.span`
  width: 3.25rem;
  height: 3.25rem;
  display: grid;
  place-items: center;
  margin-bottom: 1.25rem;
  border-radius: 14px;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.forestDeep},
    ${({ theme }) => theme.colors.moss}
  );
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.55rem;
  font-weight: 650;
  box-shadow: ${({ theme }) => theme.shadows.soft};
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

export const Chooser = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  width: min(100%, 18rem);
  margin-top: 2.25rem;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const MenuRoot = styled.div`
  position: relative;
  width: 100%;
`;

export const Trigger = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  border: 1px solid ${({ theme }) => theme.colors.sand};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 0.75rem 0.9rem;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadows.soft};
  text-align: left;

  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 1px;
  }

  &::after {
    content: "";
    width: 0.55rem;
    height: 0.55rem;
    border-right: 2px solid ${({ theme }) => theme.colors.forest};
    border-bottom: 2px solid ${({ theme }) => theme.colors.forest};
    transform: rotate(${({ $open }) => ($open ? "225deg" : "45deg")});
    transition: transform 0.15s ease;
    flex-shrink: 0;
  }
`;

export const Menu = styled.ul`
  position: absolute;
  z-index: 5;
  top: calc(100% + 0.35rem);
  left: 0;
  right: 0;
  margin: 0;
  padding: 0.35rem;
  list-style: none;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.sand};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.soft};
`;

export const Option = styled.li`
  margin: 0;
`;

export const OptionButton = styled.button`
  width: 100%;
  border: 0;
  background: ${({ $active, theme }) => ($active ? theme.colors.parchment : "transparent")};
  color: ${({ theme }) => theme.colors.ink};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: 0.65rem 0.75rem;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 1rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.parchment};
  }
`;
