import styled, { css } from "styled-components";

const glyphBase = css`
  /* 80% of the 2× glyph size (X / + / pencil) */
  width: 1.6rem;
  height: 1.6rem;
  min-width: 1.6rem;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  font-size: 1.44rem;
  line-height: 1;

  &:hover:not(:disabled) {
    background: transparent;
  }
`;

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
  `,
  header: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.white};
    border: 1px solid ${({ theme }) => theme.colors.sage};

    &:hover:not(:disabled),
    &:focus-visible:not(:disabled) {
      background: ${({ theme }) => theme.colors.moss};
    }
  `,
  /* + create / pencil — same green as card titles */
  icon: css`
    ${glyphBase}
    color: ${({ theme }) => theme.colors.forest};

    &:hover:not(:disabled) {
      color: ${({ theme }) => theme.colors.forest};
    }
  `,
  /* Delete × — match surrounding item text (inherit) */
  remove: css`
    ${glyphBase}
    color: inherit;

    &:hover:not(:disabled) {
      color: inherit;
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
  ${({ $dirty, theme }) =>
    $dirty
      ? `
    box-shadow:
      0 0 0 2px ${theme.colors.white},
      0 0 0 4px ${theme.colors.sage};
  `
      : `
    box-shadow: none;
  `}

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;
