import styled from "styled-components";

export const Empty = styled.p`
  /* Quiet empty copy so title can vertically center */
  margin: 0;
  height: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  position: absolute;
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;

export const AddAction = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
`;

export const AddLabel = styled.span`
  color: ${({ theme }) => theme.colors.forest};
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 0.85)};
  max-width: ${({ $hidden }) => ($hidden ? "0" : "12rem")};
  overflow: hidden;
  transition:
    opacity 0.18s ease,
    max-width 0.18s ease;
`;

export const AddToggleWrap = styled.span`
  display: inline-flex;
  transition: transform 0.22s ease;
  transform: rotate(${({ $open }) => ($open ? "45deg" : "0deg")});
  transform-origin: center;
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
  color: ${({ theme }) => theme.colors.ink};
`;

export const Title = styled.span`
  color: ${({ theme }) => theme.colors.ink};
`;
