import styled, { css } from "styled-components";

export const Root = styled.span`
  position: relative;
  display: ${({ $inline }) => ($inline ? "inline-flex" : "flex")};
  flex-direction: column;
  gap: 0.35rem;
  width: ${({ $inline }) => ($inline ? "auto" : "100%")};
`;

export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const Control = styled.span`
  display: flex;
  align-items: center;
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.sand};
  background: ${({ $disabled, theme }) => ($disabled ? theme.colors.parchment : theme.colors.white)};
  border-radius: ${({ theme }) => theme.radii.md};
  opacity: ${({ $disabled }) => ($disabled ? 0.72 : 1)};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "auto")};

  &:focus-within {
    outline: ${({ $disabled, theme }) => ($disabled ? "none" : `2px solid ${theme.colors.sage}`)};
    outline-offset: 1px;
  }
`;

export const TimeInput = styled.input`
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.ink};
  padding: 0.7rem 0.85rem;
  font-size: 1rem;

  &:focus {
    outline: none;
  }

  &:disabled {
    color: ${({ theme }) => theme.colors.muted};
    -webkit-text-fill-color: ${({ theme }) => theme.colors.muted};
    cursor: not-allowed;
  }
`;

export const InlineRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
`;

export const TimeFit = styled.span`
  position: relative;
  display: inline-block;
`;

export const TimeGhost = styled.span`
  visibility: hidden;
  white-space: pre;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
`;

export const InlineInput = styled.input`
  position: absolute;
  inset: 0;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;

  &:focus {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 1px;
  }
`;

export const SuffixButton = styled.span`
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
`;

export const PickerToggle = styled.button`
  flex-shrink: 0;
  padding: ${({ $inline }) => ($inline ? "0" : "0 0.75rem")};
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;

  &:disabled {
    color: ${({ theme }) => theme.colors.muted};
    cursor: not-allowed;
  }
`;

export const PickerColumn = styled.div`
  display: flex;
  flex-direction: column;
  max-height: 11rem;
  overflow: auto;
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.white};
`;

export const PickerOption = styled.button`
  padding: 0.28rem 0.7rem;
  border: 0;
  background: ${({ $selected, theme }) => ($selected ? theme.colors.forest : "transparent")};
  color: ${({ $selected, theme }) => ($selected ? theme.colors.white : theme.colors.bark)};
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  cursor: pointer;

  &:hover {
    background: ${({ $selected, theme }) => ($selected ? theme.colors.moss : theme.colors.parchment)};
    color: ${({ $selected, theme }) => ($selected ? theme.colors.white : theme.colors.forest)};
  }
`;

export const AmCheck = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-width: 3.1rem;
  padding: 0.45rem 0.55rem;
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  user-select: none;

  input {
    width: 1.05rem;
    height: 1.05rem;
    margin: 0;
    accent-color: ${({ theme }) => theme.colors.forest};
    cursor: pointer;
  }
`;

export const Picker = styled.div`
  ${({ $inline }) =>
    $inline
      ? css`
          position: absolute;
          top: calc(100% + 0.35rem);
          left: 0;
          z-index: 40;
        `
      : css`
          /* In flow, so fields below the time row move down instead of being covered. */
          align-self: flex-start;
          flex-wrap: wrap;
          max-width: 100%;

          > * {
            flex: 0 1 auto;
            min-width: 0;
          }

          ${PickerOption} {
            padding-left: 0.5rem;
            padding-right: 0.5rem;
          }

          ${AmCheck} {
            min-width: 2.5rem;
            padding-left: 0.3rem;
            padding-right: 0.3rem;
          }
        `}
  display: flex;
  gap: 0.35rem;
  padding: 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.cream};
  box-shadow: ${({ theme }) => theme.shadows.soft};
`;
