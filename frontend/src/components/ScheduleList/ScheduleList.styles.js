import styled from "styled-components";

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

/* Deeper cousins of chip pastels — entry row tint only. */
const CATEGORY_DEEP_FILLS = {
  work: "#D992B0",
  dogs: "#7A3A22",
  music: "#C46A22",
  health: "#D4C86A",
  growth: "#8FC48A"
};

const categoryDeepFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_DEEP_FILLS[name] || "#C4B090";
};

/* WCAG helpers — gray-tint schedule rows only (not forest|vanilla). */
const relativeLuminance = (hex) => {
  const h = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return 1;
  const channel = (n) => {
    const s = n / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const r = channel(parseInt(h.slice(0, 2), 16));
  const g = channel(parseInt(h.slice(2, 4), 16));
  const b = channel(parseInt(h.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrastRatio = (l1, l2) => {
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
};

const GRAY_CHROME = "#C4C4C4";
const DARK_GRAY = "#4A4A4A";

const isGrayishFill = (hex) => {
  const h = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return false;
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  return s < 0.12;
};

const isGrayTintEntry = (fill, bark) => {
  const barkHex = bark || "#6F4E37";
  return (
    isGrayishFill(fill) ||
    contrastRatio(relativeLuminance(fill), relativeLuminance(barkHex)) < 3
  );
};

export const Entry = styled.div`
  position: relative;
  z-index: ${({ $open }) => ($open ? 20 : 1)};
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  min-width: 0;
  margin: 0 -0.35rem;
  padding: 0.28rem 0.35rem;
  border: ${({ $category, $color, theme }) => {
    if (!$category) return "0";
    const fill = categoryFill($category, $color);
    /* Gray-bg entry: light gray outline; dark gray text below. */
    return isGrayTintEntry(fill, theme.colors.bark)
      ? `1px solid ${GRAY_CHROME}`
      : "0";
  }};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ $category, $color, theme }) => {
    if (!$category) return theme.colors.forest;
    const fill = categoryFill($category, $color);
    return isGrayTintEntry(fill, theme.colors.bark)
      ? DARK_GRAY
      : theme.colors.forest;
  }};
  font-size: 14px;
  font-weight: 700;
  /* Deep category fill @ ~60% left → quick fade to 60/40 blend with paper, then clear. */
  background: ${({ $category, $color, theme }) => {
    if (!$category) return "transparent";
    const deep = categoryDeepFill($category, $color);
    const paper = theme.colors.white;
    return `linear-gradient(
      90deg,
      color-mix(in srgb, ${deep} 60%, transparent) 0%,
      color-mix(in srgb, ${deep} 60%, ${paper} 40%) 32%,
      transparent 58%
    )`;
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

/*
 * Touch deeper than original pastels, lighter than the dark trial.
 * dogs = auburn; music = pumpkin (distinct orangey-browns).
 */
const CATEGORY_FILLS = {
  work: "#EEC4D6",
  dogs: "#9E5436",
  music: "#E0893A",
  health: "#F0E4A8",
  growth: "#B8DCB0"
};

const categoryFill = (name, customColor) => {
  if (customColor) return customColor;
  return CATEGORY_FILLS[name] || "#DECDB8";
};

export const CategoryOption = styled.button`
  margin: 0;
  padding: 0.28rem 0.7rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ theme }) => theme.colors.bark};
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
  /* Pre-contrast bark look Trip liked — brown text + brown border. */
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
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
