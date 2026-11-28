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

export const SidebarButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 0.35rem 0.8rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.moss : "transparent")};
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.body};
  font-weight: 700;
  font-size: 0.95rem;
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

export const Title = styled.h1`
  margin: 0;
  text-align: center;
  color: ${({ theme }) => theme.colors.forestDeep};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(2rem, 5vw, 2.85rem);
  font-weight: 650;
  letter-spacing: -0.02em;
  line-height: 1.15;
  padding: 3rem 1.25rem 4rem;
`;
