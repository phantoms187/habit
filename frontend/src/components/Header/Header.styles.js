import styled from "styled-components";

export const Bar = styled.header`
  display: grid;
  /* Center column is half the header width for date nav */
  grid-template-columns: minmax(0, 1fr) minmax(0, 50%) minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.75rem;
  background: linear-gradient(
    135deg,
    ${({ theme }) => theme.colors.forestDeep},
    ${({ theme }) => theme.colors.forest}
  );
  color: ${({ theme }) => theme.colors.fern};
`;

export const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-width: 0;
  justify-self: start;
`;

export const NavSlot = styled.div`
  justify-self: stretch;
  width: 100%;
  min-width: 0;
`;

export const ActionSlot = styled.div`
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export const Mark = styled.span`
  width: 2.4rem;
  height: 2.4rem;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.moss};
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 650;
`;

export const Titles = styled.div`
  h1 {
    margin: 0;
    color: ${({ theme }) => theme.colors.white};
    font-size: 1.7rem;
  }

  p {
    margin: 0.15rem 0 0;
    color: ${({ theme }) => theme.colors.sage};
  }
`;
