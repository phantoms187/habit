import styled from "styled-components";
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

export const ExpandAdd = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 1.25rem;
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
 * - dogs = 30% darker than prior auburn #9E5436 → #6E3B26 (white text)
 * - music = former "lightest" pumpkin shade #F0C080
 */
const CATEGORY_FILLS = {
  work: "#EEC4D6",
  dogs: "#6E3B26",
  music: "#F0C080",
  health: "#F0E4A8",
  growth: "#B8DCB0"
};

/* Deeper cousins of chip pastels — entry row tint only. */
const CATEGORY_DEEP_FILLS = {
  work: "#D992B0",
  dogs: "#552819",
  music: "#EBA85F",
  health: "#D4C86A",
  growth: "#8FC48A"
};

/** Dogs always white; others forest|vanilla by contrast. */
export const categoryInk = (name, fill, theme) => {
  if (name === "dogs") return "#FFFFFF";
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

export const Entries = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  margin: 0.75rem 0 0.75rem 0.35rem;
  position: relative;
`;

/** One half-hour division between wake and bed. */
export const Slot = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  /* Even half-hour beat wake→bed (empty :30 rows stay as rhythm spacers). */
  min-height: ${({ $emptyHalf }) => ($emptyHalf ? "1.15rem" : "2.35rem")};
  /* Subtle whole-hour separator */
  ${({ $hourMark, theme }) =>
    $hourMark
      ? `
    margin-top: 0.2rem;
    padding-top: 0.2rem;
    border-top: 1px solid color-mix(in srgb, ${theme.colors.bark} 20%, transparent);
  `
      : ""}
`;

export const SlotTime = styled.div`
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 13px;
  font-weight: 700;
  line-height: 1.2;
  opacity: 0.85;
  position: relative;
  z-index: 2;
`;

export const BoundsPrompt = styled.p`
  margin: 0.35rem 0 0;
  color: ${({ theme }) => theme.colors.bark};
  font-size: 0.9rem;
  font-weight: 700;
  font-style: italic;
`;

export const SlotEntries = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-left: 0.35rem;
`;

/**
 * Waterfall oval on a half-hour line.
 * Cascades LEFT→RIGHT down the day (no vertical stack overlap).
 * Width scales with event duration (longer → wider).
 */
export const Entry = styled.div`
  --cascade-indent: ${({ $cascade }) =>
    `${Math.min(($cascade || 0) * 0.72, 4.2)}rem`};
  --duration-width: ${({ $durationMin }) => {
    const mins = Math.max(15, $durationMin || 30);
    /* ~42% at 30m → ~78% at 2h → cap ~92% */
    const pct = Math.min(92, 28 + (mins / 30) * 14);
    return `${pct}%`;
  }};
  position: relative;
  z-index: ${({ $open, $cascade }) => ($open ? 50 : 6 + ($cascade || 0))};
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 0.45rem;
  box-sizing: border-box;
  min-width: 7.5rem;
  max-width: calc(100% - var(--cascade-indent));
  width: min(var(--duration-width), calc(100% - var(--cascade-indent)));
  margin: 0 0 0 var(--cascade-indent);
  padding: 0.55rem 1rem;
  border: 1px solid
    ${({ $category, $color, theme }) =>
      $category
        ? colorBorder(categoryDeepFill($category, $color), theme)
        : theme.colors.parchment};
  border-radius: 999px;
  box-shadow: ${({ theme }) => theme.shadows.soft};
  color: ${({ $category, $color, theme }) =>
    $category
      ? categoryInk($category, categoryFill($category, $color), theme)
      : theme.colors.forest};
  font-size: 14px;
  font-weight: 700;
  background: ${({ $category, $color }) => {
    if (!$category) {
      return "linear-gradient(135deg, #E8DCC8 0%, #DECDB8 100%)";
    }
    const fill = categoryFill($category, $color);
    const deep = categoryDeepFill($category, $color);
    return `linear-gradient(135deg, ${fill} 0%, ${deep} 100%)`;
  }};
`;

export const EntryTime = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  font-size: 13px;
  font-weight: inherit;
  line-height: inherit;
  text-align: center;
  white-space: nowrap;
  opacity: 0.92;
  cursor: pointer;
`;

export const TitleToggle = styled.button`
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  margin: 0;
  padding: 0.1rem 0.35rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: inherit;
  line-height: 1.35;
  text-align: center;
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
  color: inherit;

  button,
  button:hover:not(:disabled),
  button:focus-visible {
    /* 80% of the 2× schedule edit/delete glyphs */
    width: 1.6rem;
    height: 1.6rem;
    min-width: 1.6rem;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
    font-size: 1.36rem;
    line-height: 1;
    /* Match set7 row text (forest|vanilla) — dark with dark, light with light */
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
