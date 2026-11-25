import styled, { keyframes } from "styled-components";

export const Split = styled.div`
  display: grid;
  gap: 1.15rem;

  @media (min-width: 720px) {
    grid-template-columns: minmax(0, 1.1fr) minmax(180px, 0.9fr);
    align-items: stretch;
  }
`;

export const Timeline = styled.div`
  display: flex;
  flex-direction: column;
`;

export const Marker = styled.p`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 14px;
  font-weight: 700;
`;

export const Square = styled.span`
  width: 0.5em;
  height: 0.5em;
  background: ${({ theme }) => theme.colors.forest};
`;

export const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

export const Panel = styled.div`
  flex: 1;
  margin: 0.75rem 0;
  padding: 1rem;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.parchment};
`;

export const AddEvent = styled.form`
  width: 100%;
  margin-top: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.75rem;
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

  input {
    flex: 1;
    min-width: 0;
    width: auto;
  }

  button {
    flex-shrink: 0;
  }
`;

export const TimeRow = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
  align-items: end;
`;

export const EventDescription = styled.div`
  width: 100%;

  textarea {
    min-height: calc(1.55em * 4 + 1.4rem);
  }
`;

export const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-style: italic;
`;

export const Entries = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  margin: 0.75rem 0 0.75rem 1rem;
`;

export const Entry = styled.div`
  position: relative;
  z-index: ${({ $open }) => ($open ? 20 : 1)};
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  color: ${({ theme }) => theme.colors.forest};
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
`;

export const EntryTime = styled.button`
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 14px;
  font-weight: inherit;
  line-height: inherit;
  cursor: pointer;
`;

export const TitleToggle = styled.button`
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  line-height: inherit;
  text-align: left;
  cursor: pointer;
`;

export const Popover = styled.div`
  position: absolute;
  top: calc(100% + 0.35rem);
  left: 0;
  z-index: 30;
  width: min(18rem, 70vw);
  padding: 0.75rem 0.85rem;
  border: 1px solid ${({ theme }) => theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.white};
  box-shadow: ${({ theme }) => theme.shadows.soft};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
  font-weight: 400;
  font-style: italic;
  line-height: 1.45;
  white-space: normal;
`;

export const MiniActions = styled.div`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.15rem;
  margin-left: auto;

  button,
  button:hover:not(:disabled) {
    width: 1rem;
    height: 1rem;
    min-width: 1rem;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    font-size: 0.85rem;
    line-height: 1;
    color: ${({ theme }) => theme.colors.bark};
  }
`;

export const CategoryField = styled.div`
  display: grid;
  gap: 0.45rem;
`;

export const CategoryOptions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
`;

const CATEGORY_PASTELS = {
  work: "#F7D6E8",
  dogs: "#FDE0C8",
  music: "#FDE0C8",
  health: "#F8F0C4",
  growth: "#D8F0D4"
};

const CATEGORY_NEONS = {
  work: "#FF4FD8",
  dogs: "#FF8A1A",
  music: "#FF8A1A",
  health: "#FFE600",
  growth: "#39FF14"
};

const categoryFill = (name, active = false) => {
  if (active && CATEGORY_NEONS[name]) return CATEGORY_NEONS[name];
  return CATEGORY_PASTELS[name] || "#E8DCC8";
};

const ORBIT_DURATION_S = 14;

const orbitClockwise = keyframes`
  to {
    offset-distance: 100%;
  }
`;

/*
 * Christmas-chaser flash traveling CCW (0 → −360 → 0 around the ring),
 * opposite the clockwise orbit. Base = forest green; flash = lighter gold.
 */
const FOREST_GREEN = "#1B4332";
const LIGHT_GOLD = "#E8B923";

/*
 * Five gold flashes 72° apart (0/20/40/60/80%), sweeping CCW together.
 * Each flash head is a trio of stars sharing one chase delay.
 */
const christmasChaser = keyframes`
  0%,
  100% {
    color: ${FOREST_GREEN};
    opacity: 0.9;
    filter: none;
  }
  1.2%,
  21.2%,
  41.2%,
  61.2%,
  81.2% {
    color: ${LIGHT_GOLD};
    opacity: 1;
    filter: brightness(1.2);
  }
  3.5%,
  23.5%,
  43.5%,
  63.5%,
  83.5% {
    color: ${FOREST_GREEN};
    opacity: 0.9;
    filter: none;
  }
`;

export const ORBIT_STAR_COUNT = 30;
export const ORBIT_GROUP_COUNT = 5;
export const ORBIT_TRIO_SIZE = 3;
export const ORBIT_DURATION = ORBIT_DURATION_S;

export const CategoryOption = styled.button`
  position: relative;
  margin: 0;
  padding: 0.28rem 0.7rem;
  overflow: visible;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $active }) => categoryFill($category, $active)};
  color: ${({ theme }) => theme.colors.bark};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
  box-shadow: none;
  transition: background 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    box-shadow: ${({ $active, theme }) =>
      $active ? theme.shadows.soft : "none"};
  }
`;

export const OrbitStar = styled.span`
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 0.85em;
  height: 0.85em;
  margin: 0;
  padding: 0;
  pointer-events: none;
  color: ${FOREST_GREEN};
  font-size: 0.62rem;
  line-height: 1;
  text-shadow: 0 0 1px rgba(252, 250, 246, 0.85);
  offset-path: border-box;
  offset-anchor: center;
  offset-rotate: 0deg;
  offset-distance: 0%;
  /* Keyframes must be interpolated at rule level — not inside a string callback. */
  animation:
    ${orbitClockwise} ${ORBIT_DURATION_S}s linear infinite,
    ${christmasChaser} ${ORBIT_DURATION_S}s linear infinite;
  animation-delay: ${({ $delay, $chaseDelay }) =>
    `${$delay || "0s"}, ${$chaseDelay || "0s"}`};
  animation-play-state: running, ${({ $chase }) => ($chase ? "running" : "paused")};

  &::before {
    content: "★";
  }
`;

export const CategoryTag = styled.span`
  flex-shrink: 0;
  padding: 0.12rem 0.45rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: lowercase;
`;

export const CustomCategoryRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  input {
    flex: 1;
    min-width: 0;
  }
`;
