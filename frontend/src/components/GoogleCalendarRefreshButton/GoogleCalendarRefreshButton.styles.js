import styled, { keyframes } from "styled-components";

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export const RefreshIconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0 0.1rem 0 0;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.forestDeep};
  color: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  line-height: 1;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.forestDeep};
  }

  &:disabled {
    cursor: default;
    opacity: 0.7;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 2px;
  }

  svg {
    width: 0.85rem;
    height: 0.85rem;
    animation: ${({ $busy }) => ($busy ? spin : "none")} 0.8s linear infinite;
  }
`;
