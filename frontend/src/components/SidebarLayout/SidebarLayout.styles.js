import styled from "styled-components";

const MOBILE_NAV_MAX = "900px";

/** Space reserved for the mobile thumb tab bar (icon + label + safe area). */
export const MOBILE_BOTTOM_NAV_SPACE = "4.75rem";

export const PageBody = styled.div`
  display: flex;
  align-items: stretch;
  min-height: calc(100vh - 5.5rem);
`;

export const Sidebar = styled.aside`
  /* Desktop rail only — mobile uses the bottom tab bar. */
  display: none;
  flex-shrink: 0;
  width: 10.5rem;
  box-sizing: border-box;
  padding: 1rem 0.75rem;
  flex-direction: column;
  gap: 0.5rem;
  background: linear-gradient(
    180deg,
    ${({ theme }) => theme.colors.forestDeep},
    ${({ theme }) => theme.colors.forest}
  );
  color: ${({ theme }) => theme.colors.fern};

  @media (min-width: 901px) {
    display: flex;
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

export const SidebarButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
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

/**
 * Continuous Dashboard pill with two hit targets:
 * label hover → full pill highlight; pencil hover → circle (default) + icon (moss).
 */
export const SidebarDashTab = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 0 0.28rem 0 0;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
  transition: 0.15s ease;

  &:hover:not(:has([data-sidebar-pencil]:hover)) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;

export const SidebarDashLabel = styled.button`
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  min-width: 0;
  margin: 0;
  padding: 0.35rem 0.55rem 0.35rem 0.8rem;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  color: inherit;
  font-family: ${({ theme }) => theme.fonts.body};
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
`;

export const SidebarDashPencil = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.7rem;
  height: 1.7rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 0.95rem;
  line-height: 1;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover,
  &:focus-visible {
    /* Invert of label hover: circle = default (unselected) fill, icon = moss highlight. */
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.moss};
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
  touch-action: pan-y;

  @media (max-width: ${MOBILE_NAV_MAX}) {
    /* Keep content above the fixed bottom tabs (never under the header). */
    padding: 1rem 1.15rem calc(${MOBILE_BOTTOM_NAV_SPACE} + env(safe-area-inset-bottom, 0px) + 1rem);
  }
`;
