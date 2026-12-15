import styled from "styled-components";

export const Surface = styled.section`
  position: relative;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadows.soft};
  padding: ${({ theme }) => theme.space.lg};
  min-height: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  overflow: ${({ $overflowVisible }) => ($overflowVisible ? "visible" : "hidden")};
  /* Always pin header/content to top (Tasks matches excitement/exercise/priority) */
  justify-content: flex-start;

  input,
  textarea,
  select {
    max-width: 100%;
    box-sizing: border-box;
  }
`;

export const HeaderRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  margin: 0 0
    ${({ $flushHeader, $hasSubtitle, $empty }) =>
      $flushHeader ? "0" : $empty ? "0" : $hasSubtitle ? "0.35rem" : "1.15rem"};
  min-width: 0;
  max-width: 100%;
`;

export const Title = styled.h2`
  margin: 0;
  min-width: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: ${({ $bump }) => ($bump ? "calc(1.55rem + 3px)" : "1.55rem")};
  line-height: 1.2;
`;

export const HeaderAction = styled.div`
  flex-shrink: 0;
  display: inline-flex;
  align-items: flex-end;
  /* Raise Add label so its bottom sits even with the title’s top */
  margin-top: -0.8rem;
`;

export const Subtitle = styled.p`
  margin: ${({ $empty }) => ($empty ? "0.35rem 0 0" : "0 0 1.15rem")};
  color: ${({ theme }) => theme.colors.muted};
`;
