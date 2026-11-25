import styled from "styled-components";

export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: color-mix(in srgb, ${({ theme }) => theme.colors.forestDeep} 55%, transparent);
`;

export const Dialog = styled.div`
  width: min(22rem, 100%);
  padding: 1.35rem 1.4rem 1.2rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: linear-gradient(
    165deg,
    ${({ theme }) => theme.colors.forest} 0%,
    ${({ theme }) => theme.colors.forestDeep} 100%
  );
  box-shadow: ${({ theme }) => theme.shadows.soft};
  color: ${({ theme }) => theme.colors.fern};
`;

export const Title = styled.h2`
  margin: 0 0 0.45rem;
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.35rem;
  font-weight: 650;
  line-height: 1.25;
`;

export const Message = styled.p`
  margin: 0 0 1.15rem;
  color: ${({ theme }) => theme.colors.fern};
  font-size: 0.95rem;
  line-height: 1.4;
`;

export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
`;

export const CancelButton = styled.button`
  margin: 0;
  padding: 0.45rem 0.95rem;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent;
  color: ${({ theme }) => theme.colors.fern};
  font: inherit;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, ${({ theme }) => theme.colors.sage} 22%, transparent);
  }
`;

export const ConfirmButton = styled.button`
  margin: 0;
  padding: 0.45rem 0.95rem;
  border: 1px solid ${({ theme }) => theme.colors.burgundy};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.burgundy};
  color: ${({ theme }) => theme.colors.white};
  font: inherit;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;

  &:hover {
    filter: brightness(1.08);
  }
`;
