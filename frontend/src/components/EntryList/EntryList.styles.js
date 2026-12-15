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

/** Shown beside rotated + (X) while add/edit is open */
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

  /* + and X share the larger dismiss size (~40% up from prior +) */
  button,
  button:hover:not(:disabled),
  button:focus-visible {
    width: 1.19rem;
    height: 1.19rem;
    min-width: 1.19rem;
    padding: 0;
    font-size: 1.12rem;
    line-height: 1;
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

export const Stack = styled.div`
  display: grid;
  gap: 0.75rem;
`;

export const Row = styled.div`
  background: ${({ theme }) => theme.colors.cream};
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 0.9rem;
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  align-items: start;
  color: ${({ theme }) => theme.colors.forest};
`;

export const Title = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 1.05rem;
`;

/** Title inside health-styled schedule chrome (exercise entries). */
export const ExerciseTitle = styled.p`
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 0.1rem 0.15rem;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  font-size: inherit;
  line-height: 1.2;
  text-align: left;
  overflow-wrap: anywhere;
`;
