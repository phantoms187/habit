import styled from "styled-components";
import { entryGradientShiftedRight, forestOrVanilla } from "./chromeSets";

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

/*
 * dogs = auburn; music = pumpkin (distinct orangey-browns).
 * dogs/music offer 7 selectable shades (lighter → deeper); index 3 = current.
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

/** Side-by-side shade picks for dogs + music only (7 steps, live restyle). */
export const SHADE_OPTIONS = {
  dogs: [
    { id: "s1", label: "lightest", fill: "#D4A088", deep: "#C47A58" },
    { id: "s2", label: "lighter", fill: "#C47A58", deep: "#B06648" },
    { id: "s3", label: "light", fill: "#B06648", deep: "#9E5436" },
    { id: "s4", label: "current", fill: "#9E5436", deep: "#7A3A22" },
    { id: "s5", label: "deep", fill: "#8A4630", deep: "#6E3420" },
    { id: "s6", label: "deeper", fill: "#7A3A22", deep: "#5A2A18" },
    { id: "s7", label: "deepest", fill: "#5A2A18", deep: "#3E1C10" }
  ],
  music: [
    { id: "s1", label: "lightest", fill: "#F0C080", deep: "#EBA85F" },
    { id: "s2", label: "lighter", fill: "#EBA85F", deep: "#E6984A" },
    { id: "s3", label: "light", fill: "#E6984A", deep: "#E0893A" },
    { id: "s4", label: "current", fill: "#E0893A", deep: "#C46A22" },
    { id: "s5", label: "deep", fill: "#D07830", deep: "#B85C1E" },
    { id: "s6", label: "deeper", fill: "#C46A22", deep: "#9A4E18" },
    { id: "s7", label: "deepest", fill: "#9A4E18", deep: "#6E3610" }
  ]
};

export const SHADE_CATEGORIES = Object.keys(SHADE_OPTIONS);

/** Default live shade = middle "current" step. */
export const defaultShadeFill = (category) =>
  SHADE_OPTIONS[category]?.[3]?.fill || CATEGORY_FILLS[category];

const normalizeHex = (hex) => String(hex || "").trim().toUpperCase();

export const shadeDeepFor = (name, fillHex) => {
  const opts = SHADE_OPTIONS[name];
  if (!opts || !fillHex) return null;
  const match = opts.find((o) => normalizeHex(o.fill) === normalizeHex(fillHex));
  return match?.deep || null;
};

export const categoryFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_FILLS[name] || "#DECDB8";
};

const categoryDeepFill = (name, customColor) => {
  if (customColor) {
    return shadeDeepFor(name, customColor) || customColor;
  }
  return CATEGORY_DEEP_FILLS[name] || "#C4B090";
};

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
  justify-content: flex-start;
  gap: 0.45rem;
  min-width: 0;
  margin: 0 -0.35rem;
  padding: 0.28rem 0.35rem;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  /* Locked set7: forest|vanilla fonts */
  color: ${({ $category, $color, theme }) =>
    $category
      ? forestOrVanilla(categoryFill($category, $color), theme)
      : theme.colors.forest};
  font-size: 14px;
  font-weight: 700;
  /* Locked set7: dual-end deep, white mid ~30% toward edit/delete */
  background: ${({ $category, $color, theme }) => {
    if (!$category) return "transparent";
    return entryGradientShiftedRight(
      categoryDeepFill($category, $color),
      theme.colors.white
    );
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
  font-size: 14px;
  font-weight: inherit;
  line-height: inherit;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
`;

export const TitleToggle = styled.button`
  flex: 1;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  padding: 0;
  border: 0;
  background: none;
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
      forestOrVanilla(categoryFill($category, $color), theme)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, theme }) =>
    forestOrVanilla(categoryFill($category, $color), theme)};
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

export const ShadeGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
`;

export const CategoryTag = styled.span`
  flex-shrink: 0;
  padding: 0.12rem 0.45rem;
  border: 1px solid
    ${({ $category, $color, theme }) =>
      forestOrVanilla(categoryFill($category, $color), theme)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, theme }) =>
    forestOrVanilla(categoryFill($category, $color), theme)};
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
