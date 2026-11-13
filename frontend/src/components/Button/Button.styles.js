import styled, { css } from "styled-components";

const variants = {
  primary: css`
    background: ${({ theme }) => theme.colors.forest};
    color: ${({ theme }) => theme.colors.white};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.moss};
    }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.forest};
    border-color: ${({ theme }) => theme.colors.sage};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.parchment};
    }
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.danger};
    color: ${({ theme }) => theme.colors.white};

    &:hover:not(:disabled) {
      filter: brightness(0.92);
    }
  `
};

export const StyledButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.pill};
  padding: ${({ $compact }) => ($compact ? "0.35rem 0.8rem" : "0.65rem 1.15rem")};
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: 0.15s ease;
  ${({ $variant }) => variants[$variant] || variants.primary}

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
