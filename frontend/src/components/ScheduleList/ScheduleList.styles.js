import styled, { css } from "styled-components";
import { forestOrVanilla } from "./chromeSets";

const colorBorder = (hex) => `color-mix(in srgb, ${hex} 55%, transparent)`;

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
  /* All schedule colors (blocks, labels, grid, wake/bed) @ 69% opacity */
  opacity: 0.69;
`;

export const MarkerRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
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

export const GapsToggle = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  margin: 0;
  padding: 0.15rem 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0.85;

  &[aria-pressed="true"] {
    opacity: 1;
  }

  span[aria-hidden="true"] {
    font-size: 0.95em;
    line-height: 1;
  }
`;

export const Square = styled.span`
  flex-shrink: 0;
  align-self: center;
  width: 0.5em;
  height: 0.5em;
  margin: 0;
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
  padding: 0;
  background: transparent;
`;

export const AddEvent = styled.form`
  width: 100%;
  margin-top: 1.5rem;
  display: flex;
  flex-direction: column;
  align-items: stretch;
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
    width: 1.19rem;
    height: 1.19rem;
    min-width: 1.19rem;
    padding: 0;
    font-size: 1.12rem;
    line-height: 1;
  }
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

export const TimeRow = styled.div`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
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

/*
 * Locked permanent fills:
 * - dogs = 30% darker than prior auburn #9E5436 →#6be0db (white text)
 * - music = former "lightest" pumpkin shade#00d8d8
 */
const CATEGORY_FILLS = {
  work: "#EEC4D6",
  dogs: "#6be0db",
  music: "#F0C080",
  health: "#F0E4A8",
  growth: "#B8DCB0"
};

/* Deeper cousins of chip pastels — entry row tint only. */
const CATEGORY_DEEP_FILLS = {
  work: "#D992B0",
  dogs: "#6be0db",
  music: "#EBA85F",
  health: "#D4C86A",
  growth: "#8FC48A"
};

/** Dogs always white; others forest|vanilla by contrast. */
export const categoryInk = (name, fill, theme) => {
  return forestOrVanilla(fill, theme);
};

export const categoryFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_FILLS[name] || "#DECDB8";
};

const categoryDeepFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_DEEP_FILLS[name] || "#C4B090";
};

/** Classic day calendar: hour rail + half-hour grid lane. */
export const DayGrid = styled.div`
  /* Taller slots so stacked title→time fits in a half-hour bubble */
  --slot-h: 2.75rem;
  display: grid;
  /* Narrower hour rail → wider event lane */
  grid-template-columns: 2.5rem minmax(0, 1fr);
  margin: 0.65rem 0 0.75rem;
  position: relative;
`;

export const HourRail = styled.div`
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
`;

export const GridLane = styled.div`
  position: relative;
  min-width: 0;
  overflow: visible;
  border-left: 1px solid
    ${({ theme }) => `color-mix(in srgb, ${theme.colors.bark} 28%, transparent)`};
`;

export const GridRow = styled.div`
  box-sizing: border-box;
  height: var(--slot-h);
  border-top: 1px solid
    ${({ $hourMark, theme }) =>
      $hourMark
        ? `color-mix(in srgb, ${theme.colors.bark} 32%, transparent)`
        : `color-mix(in srgb, ${theme.colors.bark} 12%, transparent)`};
`;

export const SlotTime = styled.div`
  box-sizing: border-box;
  height: var(--slot-h);
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 0 0.3rem 0 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 12px;
  font-weight: 700;
  line-height: 1.1;
  transform: translateY(-0.35em);
`;

export const OverflowFlag = styled.p`
  margin: 0 0 0.65rem;
  padding: 0.55rem 0.75rem;
  border-left: 3px solid ${({ theme }) => theme.colors.burgundy};
  color: ${({ theme }) => theme.colors.bark};
  background: color-mix(in srgb, ${({ theme }) => theme.colors.burgundy} 12%, transparent);
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 1.35;
`;

export const BoundsPrompt = styled.p`
  margin: 0.35rem 0 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.9rem;
  font-weight: 700;
  font-style: italic;
`;

/** Shared visual chrome for schedule bubbles (day grid + week agenda). */
export const scheduleEntrySurfaceCss = css`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  /* Title/time/edit/delete stay at the top — never centered on tall multi-hour spans */
  justify-content: flex-start;
  gap: ${({ $compact }) => ($compact ? "0.1rem" : "0.28rem")};
  margin: 0;
  padding: ${({ $compact }) => ($compact ? "0.18rem 0.3rem" : "0.4rem 0.55rem")};
  border: 1px solid
    ${({ $category, $color, theme }) =>
      $category || $color
        ? colorBorder(categoryDeepFill($category, $color), theme)
        : theme.colors.parchment};
  border-radius: ${({ theme }) => theme.radii.md};
  box-shadow: ${({ theme }) => theme.shadows.soft};
  color: ${({ $category, $color, theme }) =>
    $category || $color
      ? categoryInk($category, categoryFill($category, $color), theme)
      : theme.colors.forest};
  font-size: ${({ $compact }) => ($compact ? "11px" : "13px")};
  font-weight: 700;
  background: ${({ $category, $color }) => {
    if ($category || $color) {
      const fill = categoryFill($category, $color);
      const deep = categoryDeepFill($category, $color);
      return `linear-gradient(180deg, ${fill} 0%, ${deep} 100%)`;
    }
    return "linear-gradient(180deg, #E8DCC8 0%, #DECDB8 100%)";
  }};
`;

/** Flow/stack card — same look as day-grid Entry without absolute positioning. */
export const ScheduleEntryCard = styled.div`
  ${scheduleEntrySurfaceCss}
  position: relative;
  width: 100%;
  overflow: ${({ $open }) => ($open ? "visible" : "hidden")};
`;

/** Day-calendar block; overlaps split into side-by-side columns that stretch full slot. */
export const Entry = styled.div`
  ${scheduleEntrySurfaceCss}
  position: absolute;
  left: ${({ $left }) => $left};
  right: ${({ $right }) => $right};
  width: auto;
  top: ${({ $top }) => $top};
  height: ${({ $height }) => $height};
  min-height: ${({ $height }) => $height};
  z-index: ${({ $open, $col }) => ($open ? 40 : 8 + ($col || 0))};
  overflow: hidden;
`;

/** Title + icon actions stay on one row so edit/delete never fall off a narrow col. */
export const EntryChrome = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ $compact }) => ($compact ? "0.25rem" : "0.45rem")};
  min-width: 0;
  width: 100%;
  padding: 0.05rem 0;
`;

export const EntryMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.4rem;
  min-width: 0;
  padding: 0.05rem 0;
`;

export const EntryTime = styled.button`
  flex-shrink: 0;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.15rem;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: ${({ $compact }) => ($compact ? "9px" : "11px")};
  font-weight: 700;
  line-height: 1.15;
  white-space: nowrap;
  opacity: 0.9;
  cursor: pointer;
`;

export const TitleToggle = styled.button`
  flex: 1 1 auto;
  min-width: 0;
  display: inline-flex;
  align-items: flex-start;
  margin: 0;
  padding: 0.1rem 0.15rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  font-size: ${({ $compact }) => ($compact ? "11px" : "inherit")};
  line-height: 1.2;
  text-align: left;
  white-space: normal;
  overflow: hidden;
  overflow-wrap: anywhere;
  cursor: pointer;
`;

export const Popover = styled.div`
  position: absolute;
  top: calc(100% + 0.25rem);
  left: 0;
  z-index: 50;
  width: min(18rem, 70vw);
  padding: 0.85rem 1rem;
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
  gap: ${({ $compact }) => ($compact ? "0.12rem" : "0.25rem")};
  margin-left: 0;
  padding: 0.05rem;

  button,
  button:hover:not(:disabled),
  button:focus-visible {
    width: ${({ $compact }) => ($compact ? "1.15rem" : "1.6rem")};
    height: ${({ $compact }) => ($compact ? "1.15rem" : "1.6rem")};
    min-width: ${({ $compact }) => ($compact ? "1.15rem" : "1.6rem")};
    padding: 0.1rem;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    font-size: ${({ $compact }) => ($compact ? "1rem" : "1.36rem")};
    line-height: 1;
    color: inherit;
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

export const CategoryOption = styled.button`
  margin: 0;
  padding: 0.28rem 0.7rem;
  border: 1px solid
    ${({ $category, $color, theme }) =>
      categoryInk($category, categoryFill($category, $color), theme)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, theme }) =>
    categoryInk($category, categoryFill($category, $color), theme)};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.2;
  cursor: pointer;
  transition:
    filter 0.15s ease,
    border-color 0.15s ease,
    border-width 0.15s ease;
  /* Locked: selected = brightness lift + thicker pastel border. */
  filter: ${({ $active }) => ($active ? "brightness(1.08)" : "none")};
  ${({ $active, $category, $color }) =>
    $active
      ? `
    border: 3px solid ${categoryFill($category, $color)};
  `
      : ""}

  &:hover {
    filter: brightness(1.08);
  }
`;

export const CategoryTag = styled.span`
  flex-shrink: 0;
  padding: 0.12rem 0.45rem;
  border: 1px solid
    ${({ $category, $color, theme }) =>
      categoryInk($category, categoryFill($category, $color), theme)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, theme }) =>
    categoryInk($category, categoryFill($category, $color), theme)};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: lowercase;
`;

export const CustomCategoryRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  input[type="text"] {
    flex: 1;
    min-width: 0;
  }
`;

export const ColorPicker = styled.input.attrs({ type: "color" })`
  flex-shrink: 0;
  width: 2.1rem;
  height: 2.1rem;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.white};
  cursor: pointer;

  &::-webkit-color-swatch-wrapper {
    padding: 2px;
  }

  &::-webkit-color-swatch {
    border: 0;
    border-radius: 4px;
  }
`;
