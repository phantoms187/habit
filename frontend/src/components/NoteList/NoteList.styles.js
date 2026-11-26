import styled from "styled-components";

export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
`;

export const AddAction = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.12rem;
`;

export const AddLabel = styled.button`
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 0.85)};
  max-width: ${({ $hidden }) => ($hidden ? "0" : "12rem")};
  overflow: hidden;
  pointer-events: ${({ $hidden }) => ($hidden ? "none" : "auto")};
  transition:
    opacity 0.18s ease,
    max-width 0.18s ease;
`;

export const CloseLabel = styled.button`
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 0.85)};
  max-width: ${({ $hidden }) => ($hidden ? "0" : "12rem")};
  overflow: hidden;
  pointer-events: ${({ $hidden }) => ($hidden ? "none" : "auto")};
  transition:
    opacity 0.18s ease,
    max-width 0.18s ease;
`;

export const AddToggleWrap = styled.span`
  display: inline-flex;
  align-items: center;
  transition: transform 0.22s ease;
  transform: rotate(${({ $open }) => ($open ? "45deg" : "0deg")});
  transform-origin: center;

  button,
  button:hover:not(:disabled),
  button:focus-visible {
    width: ${({ $open }) => ($open ? "1.19rem" : "0.85rem")};
    height: ${({ $open }) => ($open ? "1.19rem" : "0.85rem")};
    min-width: ${({ $open }) => ($open ? "1.19rem" : "0.85rem")};
    padding: 0;
    font-size: ${({ $open }) => ($open ? "1.12rem" : "0.8rem")};
    line-height: 1;
  }
`;

export const FadeForm = styled.form`
  display: grid;
  gap: 0.65rem;
  overflow: hidden;
  margin-top: ${({ $open }) => ($open ? "1.5rem" : "0")};
  max-height: ${({ $open }) => ($open ? "22rem" : "0")};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  pointer-events: ${({ $open }) => ($open ? "auto" : "none")};
  transition:
    opacity 0.22s ease,
    max-height 0.22s ease,
    margin-top 0.22s ease;
`;

export const TitleField = styled.div`
  display: grid;
  gap: 0.35rem;
`;

export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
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

export const Empty = styled.p`
  margin: 0;
  height: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  position: absolute;
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;
