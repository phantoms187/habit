import styled from "styled-components";

export const PageBody = styled.div`
  display: flex;
  align-items: stretch;
  min-height: calc(100vh - 5.5rem);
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

  @media (max-width: 640px) {
    width: 8.5rem;
    padding: 0.85rem 0.55rem;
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
