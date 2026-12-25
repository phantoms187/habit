import styled from "styled-components";

/** Match SidebarLayout mobile breakpoint. */
export const MOBILE_NAV_MAX = "900px";

/** Thumb-zone bar — visible by default (mobile/tests); hidden on desktop. */
export const BottomNav = styled.nav`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 35;
  gap: 0.15rem;
  padding: 0.45rem 0.65rem calc(0.45rem + env(safe-area-inset-bottom, 0px));
  border-top: 1px solid ${({ theme }) => theme.colors.sage};
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.forest},
    ${({ theme }) => theme.colors.forestDeep}
  );
  box-shadow: 0 -8px 24px rgba(8, 28, 21, 0.18);

  @media (min-width: 901px) {
    display: none;
  }
`;

export const BottomTab = styled.button`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  min-height: 3rem;
  margin: 0;
  padding: 0.35rem 0.4rem;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.fern : "transparent")};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.15;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-user-select: none;
  user-select: none;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 2px;
  }
`;

export const BottomTabIcon = styled.span`
  display: block;
  font-size: 1.15rem;
  line-height: 1;
`;

export const BottomScheduleTab = styled.div`
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  min-width: 0;
  min-height: 3rem;
  margin: 0;
  padding: 0.2rem 0.35rem;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.fern : "transparent")};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
`;

export const BottomScheduleLabel = styled.button`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 2.6rem;
  margin: 0;
  padding: 0.15rem 0.2rem;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 0.78rem;
  font-weight: 700;
  line-height: 1.15;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-user-select: none;
  user-select: none;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 2px;
  }
`;
