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

/*
 * Touch deeper than original pastels, lighter than the dark trial.
 * Original → mid: work #F7D6E8, dogs/music #FDE0C8, health #F8F0C4, growth #D8F0D4
 */
const CATEGORY_FILLS = {
  work: "#EEC4D6",
  dogs: "#F5D0B0",
  music: "#F5D0B0",
  health: "#F0E4A8",
  growth: "#B8DCB0"
};

/* Deeper cousins of chip pastels — entry row tint only. */
const CATEGORY_DEEP_FILLS = {
  work: "#D992B0",
  dogs: "#E0AE78",
  music: "#E0AE78",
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

/* WCAG relative luminance of #RRGGBB (invalid → treat as light). */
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

/* Bark when contrast ≥ 3:1; light gray chrome when fill is too dark. */
const GRAY_CHROME = "#C4C4C4";
const DARK_GRAY = "#4A4A4A";

/* Near-neutral fills (e.g. default custom #D6D6D6) read as gray tint. */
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

const needsGrayChrome = (fill, bark) => {
  const barkHex = bark || "#6F4E37";
  return (
    isGrayishFill(fill) ||
    contrastRatio(relativeLuminance(fill), relativeLuminance(barkHex)) < 3
  );
};

const categoryChrome = (fill, bark) =>
  needsGrayChrome(fill, bark) ? GRAY_CHROME : bark || "#6F4E37";

/* Entry time/title: forest normally; dark gray on gray-tint rows. */
const entryInk = (fill, bark, forest) =>
  needsGrayChrome(fill, bark) ? DARK_GRAY : forest;

export const Entry = styled.div`
  position: relative;
  z-index: ${({ $open }) => ($open ? 20 : 1)};
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
  margin: 0 -0.35rem;
  padding: 0.28rem 0.35rem;
  border: ${({ $category, $color, theme }) => {
    if (!$category) return "0";
    const fill = categoryFill($category, $color);
    /* Gray-tint: light contrast gray outline around time/title — not dark gray. */
    return needsGrayChrome(fill, theme.colors.bark)
      ? `1px solid ${GRAY_CHROME}`
      : "0";
  }};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ $category, $color, theme }) =>
    $category
      ? entryInk(
          categoryFill($category, $color),
          theme.colors.bark,
          theme.colors.forest
        )
      : theme.colors.forest};
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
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
  /* Consistent bubble for every entry — sits on the category gradient. */
  padding: 0.12rem 0.45rem;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.sand};
  color: ${({ theme }) => theme.colors.forest};
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.2;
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

export const CategoryOption = styled.button`
  margin: 0;
  padding: 0.28rem 0.7rem;
  border: 1px solid
    ${({ $category, theme }) => categoryChrome(categoryFill($category), theme.colors.bark)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category }) => categoryFill($category)};
  color: ${({ $category, theme }) =>
    categoryChrome(categoryFill($category), theme.colors.bark)};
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
  /* Gray-tint: light #C4C4C4 outline; label dark gray. Else bark / luminance chrome. */
  border: 1px solid
    ${({ $category, $color, theme }) =>
      categoryChrome(categoryFill($category, $color), theme.colors.bark)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $category, $color }) => categoryFill($category, $color)};
  color: ${({ $category, $color, theme }) => {
    const fill = categoryFill($category, $color);
    return needsGrayChrome(fill, theme.colors.bark)
      ? DARK_GRAY
      : theme.colors.bark;
  }};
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
