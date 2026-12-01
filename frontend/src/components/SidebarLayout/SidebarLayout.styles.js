import styled from "styled-components";

const MOBILE_NAV_MAX = "900px";

export const PageBody = styled.div`
  display: flex;
  align-items: stretch;
  min-height: calc(100vh - 5.5rem);
`;

export const MenuButton = styled.button`
  /* Visible by default so tests / narrow viewports can reach it; hide on desktop. */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  margin: 0;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  transition: 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }

  @media (min-width: 901px) {
    display: none;
  }

  svg {
    display: block;
    width: 1.25rem;
    height: 1.25rem;
  }
`;

export const NavBackdrop = styled.div`
  display: none;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    display: ${({ $open }) => ($open ? "block" : "none")};
    position: fixed;
    inset: 0;
    z-index: 40;
    background: color-mix(in srgb, ${({ theme }) => theme.colors.forestDeep} 55%, transparent);
  }
`;

export const Sidebar = styled.aside`
  flex-shrink: 0;
  width: 10.5rem;
  box-sizing: border-box;
  padding: 1rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.forestDeep},
    ${({ theme }) => theme.colors.forest}
  );
  color: ${({ theme }) => theme.colors.fern};

  @media (max-width: ${MOBILE_NAV_MAX}) {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 50;
    width: min(16rem, 85vw);
    padding: 1.15rem 0.9rem;
    transform: translateX(${({ $open }) => ($open ? "0" : "-105%")});
    visibility: ${({ $open }) => ($open ? "visible" : "hidden")};
    pointer-events: ${({ $open }) => ($open ? "auto" : "none")};
    transition: transform 0.2s ease, visibility 0.2s ease;
    box-shadow: ${({ $open, theme }) => ($open ? theme.shadows.soft : "none")};
    overflow-y: auto;
  }
`;

export const NavGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
`;

export const SidebarSubnav = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-left: 0.85rem;
  margin-left: 0.35rem;
  border-left: 1px solid ${({ theme }) => theme.colors.sage};
`;

export const SidebarTabRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.3rem;
  width: 100%;
  min-width: 0;
`;

export const SidebarButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  width: ${({ $grow }) => ($grow ? "100%" : "auto")};
  flex: ${({ $grow }) => ($grow ? "1 1 auto" : "0 0 auto")};
  min-width: 0;
  box-sizing: border-box;
  margin: 0;
  padding: ${({ $nested }) => ($nested ? "0.28rem 0.7rem" : "0.35rem 0.8rem")};
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.body};
  font-weight: 700;
  font-size: ${({ $nested }) => ($nested ? "0.88rem" : "0.95rem")};
  cursor: pointer;
  transition: 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;

/** Placeholder edit control beside Dashboard — toggle display/edit later. */
export const SidebarEditButton = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.85rem;
  height: 1.85rem;
  margin: 0;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-size: 0.95rem;
  line-height: 1;
  cursor: pointer;
  transition: 0.15s ease;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;

export const Pane = styled.div`
  flex: 1;
  min-width: 0;
  box-sizing: border-box;
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 1.5rem 1.75rem 2.5rem;
  display: grid;
  gap: 1.25rem;
  align-content: start;

  @media (max-width: 900px) {
    padding: 1rem 1.15rem 2rem;
  }
`;
