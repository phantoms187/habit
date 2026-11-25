import styled from "styled-components";
import {
  CHROME_SETS,
  resolveEntryGradient,
  resolveEntryInk,
  resolveEntryOutline,
  resolveTagBorder,
  resolveTagText
} from "./chromeSets";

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
  flex-shrink: 0;
  width: 0.5em;
  height: 0.5em;
  margin-top: 0.35em;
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

/*
 * dogs = auburn; music = pumpkin (distinct orangey-browns).
 */
const CATEGORY_FILLS = {
  work: "#EEC4D6",
  dogs: "#9E5436",
  music: "#E0893A",
  health: "#F0E4A8",
  growth: "#B8DCB0"
};

/* Deeper cousins of chip pastels — entry row tint only. */
const CATEGORY_DEEP_FILLS = {
  work: "#D992B0",
  dogs: "#7A3A22",
  music: "#C46A22",
  health: "#D4C86A",
  growth: "#8FC48A"
};

const categoryFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_FILLS[name] || "#DECDB8";
};

const categoryDeepFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_DEEP_FILLS[name] || "#C4B090";
};

const activeSet = ($set) => $set || CHROME_SETS[0];

export const Entry = styled.div`
  position: relative;
  z-index: ${({ $open }) => ($open ? 20 : 1)};
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  min-width: 0;
  margin: 0 -0.35rem;
  padding: 0.28rem 0.35rem;
  border: ${({ $category, $color, $set, theme }) => {
    if (!$category) return "0";
    return resolveEntryOutline(
      activeSet($set),
      categoryFill($category, $color),
      theme
    );
  }};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ $category, $color, $set, theme }) => {
    if (!$category) return theme.colors.forest;
    return resolveEntryInk(
      activeSet($set),
      categoryFill($category, $color),
      theme
    );
  }};
  font-size: 14px;
  font-weight: 700;
  background: ${({ $category, $color, $set, theme }) => {
    if (!$category) return "transparent";
    return resolveEntryGradient(
      activeSet($set),
      categoryDeepFill($category, $color),
      theme.colors.white
    );
  }};
`;

export const EntryTime = styled.button`
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 14px;
  font-weight: inherit;
  line-height: inherit;
  white-space: nowrap;
  cursor: pointer;
`;

export const TitleToggle = styled.button`
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  line-height: 1.35;
  text-align: left;
  white-space: normal;
  overflow: visible;
  overflow-wrap: anywhere;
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
  /* +50% vs prior 0.15rem between pencil and × */
  gap: 0.225rem;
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

export const CategoryOption = styled.button`
  margin: 0;
  padding: 0.28rem 0.7rem;
  border: 1px solid
    ${({ $category, $set, theme }) =>
      resolveTagBorder(activeSet($set), categoryFill($category), theme, false)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ $category, $set, theme }) =>
    resolveTagText(activeSet($set), categoryFill($category), theme, false)};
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
  ${({ $active, $category }) =>
    $active
      ? `
    border: 3px solid ${categoryFill($category)};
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
    ${({ $category, $color, $set, theme }) =>
      resolveTagBorder(
        activeSet($set),
        categoryFill($category, $color),
        theme,
        Boolean($color)
      )};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, $set, theme }) =>
    resolveTagText(
      activeSet($set),
      categoryFill($category, $color),
      theme,
      Boolean($color)
    )};
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: lowercase;
`;

export const ChromeTrial = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10000;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0.65rem 0.85rem;
  border-bottom: 3px solid ${({ theme }) => theme.colors.bark};
  background: ${({ theme }) => theme.colors.forest};
  box-shadow: 0 8px 24px rgba(8, 28, 21, 0.35);
  color: ${({ theme }) => theme.colors.white};
`;

export const ChromeTrialSpacer = styled.div`
  height: 3.75rem;
  flex-shrink: 0;
`;

export const ChromeTrialLabel = styled.span`
  flex: 1 1 14rem;
  min-width: 10rem;
  color: ${({ theme }) => theme.colors.white};
  font-size: 0.85rem;
  font-weight: 700;
`;

export const ChromeTrialButton = styled.button`
  margin: 0;
  padding: 0.35rem 0.75rem;
  border: 2px solid ${({ theme }) => theme.colors.white};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.white : "transparent"};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.forest : theme.colors.white};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.forest};
  }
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
