import styled from "styled-components";

export const Empty = styled.p`
  /* Keep for a11y/status; visually quiet so empty title can center */
  margin: 0;
  height: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  position: absolute;
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;

export const AddToggleWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.22s ease;
  transform: rotate(${({ $open }) => ($open ? "45deg" : "0deg")});
  transform-origin: center;

  button {
    width: 1.85rem;
    height: 1.85rem;
    min-width: 1.85rem;
    border: 1px solid ${({ theme }) => theme.colors.sage};
    border-radius: ${({ theme }) => theme.radii.pill};
    background: ${({ theme }) => theme.colors.parchment};
    box-shadow: none;
    font-size: 1.2rem;
    line-height: 1;
  }

  button:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.parchment};
    filter: brightness(1.04);
  }
`;

export const FadeForm = styled.form`
  display: grid;
  gap: 0.35rem;
  overflow: hidden;
  margin-top: ${({ $open }) => ($open ? "1.5rem" : "0")};
  max-height: ${({ $open }) => ($open ? "5rem" : "0")};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  pointer-events: ${({ $open }) => ($open ? "auto" : "none")};
  transition:
    opacity 0.22s ease,
    max-height 0.22s ease,
    margin-top 0.22s ease;
`;

export const Control = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  max-width: 100%;
  min-width: 0;

  input {
    flex: 1 1 0;
    min-width: 0;
    width: 0;
    max-width: 100%;
  }

  button {
    flex-shrink: 0;
  }
`;

export const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.7rem;
  align-items: center;
  padding: 0.55rem 0.15rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.parchment};
`;

export const Title = styled.span`
  color: ${({ theme }) => theme.colors.ink};
`;
