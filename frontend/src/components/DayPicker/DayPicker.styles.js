import styled, { css } from "styled-components";

/** Week N (28px/1.2) + gap + range (16px/1.25) — tallest period label in the header. */
export const HEADER_PERIOD_LABEL_MIN_HEIGHT = "calc(28px * 1.2 + 0.15rem + 16px * 1.25)";

const DESKTOP_MEDIA = "not all and (max-width: 900px)";
const DESKTOP_PERIOD_LABEL_MIN_HEIGHT = "calc(32px * 1.25 + 0.15rem + 18px * 1.25)";

const HEADER_NAV_BUTTON_SIZE = "1.68rem"; // 80% of the previous 2.1rem
const HEADER_NAV_GAP = "20px";

export const DateLabel = styled.p`
  margin: 0;
  width: auto;
  min-width: 0;
  max-width: 100%;
  text-align: center;
  font-family: ${({ theme, $onHeader }) => ($onHeader ? theme.fonts.body : theme.fonts.display)};
  /* Header: daily/monthly/week title 28px; week date range 16px. */
  font-size: ${({ $onHeader, $tone }) => {
    if ($tone === "weekRange") return "16px";
    if ($onHeader) return "28px";
    return "1.2rem";
  }};
  font-weight: 700;
  color: ${({ theme, $onHeader }) => ($onHeader ? theme.colors.white : theme.colors.forest)};
  /* Size to content; wrap vertically rather than stretching the header. */
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  overflow: visible;
  line-height: ${({ $onHeader }) => ($onHeader ? 1.25 : 1.3)};

  > sup {
    font-size: 0.55em;
    line-height: 0;
    vertical-align: super;
  }

  @media ${DESKTOP_MEDIA} {
    ${({ $onHeader, $tone }) =>
      $onHeader && `font-size: ${$tone === "weekRange" ? "18px" : "32px"};`}
  }

  @media (max-width: 720px) {
    font-size: ${({ $onHeader, $tone }) => {
      if ($tone === "weekRange") return "16px";
      if ($onHeader) return "28px";
      return "1.1rem";
    }};
  }
`;

/** Stacked week title + date range, centered between prev/next. */
export const WeekLabelStack = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.15rem;
  width: auto;
  min-width: 0;
  max-width: 100%;
  min-height: ${HEADER_PERIOD_LABEL_MIN_HEIGHT};
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: center;
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "inherit")};

  &:hover,
  &:focus-visible {
    text-decoration: ${({ $clickable }) => ($clickable ? "underline" : "none")};
    text-underline-offset: 0.18em;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 3px;
  }
`;

/** Clickable period label that opens a calendar / month-year picker. */
export const DateLabelButton = styled.button`
  margin: 0;
  padding: 0;
  width: auto;
  min-width: 0;
  max-width: 100%;
  border: 0;
  background: transparent;
  text-align: center;
  font-family: ${({ theme, $onHeader }) => ($onHeader ? theme.fonts.body : theme.fonts.display)};
  font-size: ${({ $onHeader }) => ($onHeader ? "28px" : "1.2rem")};
  font-weight: 700;
  color: ${({ theme, $onHeader }) => ($onHeader ? theme.colors.white : theme.colors.forest)};
  /* Size to the label; wrap / grow height rather than stretch sideways. */
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  overflow: visible;
  line-height: 1.25;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.sage};
    outline-offset: 3px;
  }

  @media (max-width: 720px) {
    font-size: ${({ $onHeader }) => ($onHeader ? "28px" : "1.1rem")};
  }

  @media ${DESKTOP_MEDIA} {
    ${({ $onHeader }) => $onHeader && "font-size: 32px;"}
  }
`;

/** Positions the popover under the period label. */
export const LabelAnchor = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: auto;
  min-width: 0;
  max-width: 100%;
  overflow: visible;
`;

/**
 * Prev + date + next as one centered cluster — no side columns.
 * Header buttons keep 20px of breathing room on each side of the date label.
 * The min-height matches the weekly header.
 */
export const Controls = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ $onHeader }) => ($onHeader ? HEADER_NAV_GAP : "0.25rem")};
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: ${HEADER_PERIOD_LABEL_MIN_HEIGHT};
  box-sizing: border-box;

  ${({ $onHeader }) =>
    $onHeader &&
    css`
      @media ${DESKTOP_MEDIA} {
        &,
        ${WeekLabelStack} {
          min-height: ${DESKTOP_PERIOD_LABEL_MIN_HEIGHT};
        }
      }
    `}
  margin: 0 auto;
  overflow: visible;

  > button:first-of-type,
  > button:last-of-type {
    flex: 0 0 auto;
    box-sizing: border-box;
    border-radius: ${({ theme }) => theme.radii.sm};
  }

  > ${LabelAnchor},
  > ${DateLabelButton},
  > ${WeekLabelStack},
  > ${DateLabel} {
    flex: 0 1 auto;
    width: auto;
    min-width: 0;
    /* Leave room for the two square nav buttons + gaps. */
    max-width: ${({ $onHeader }) =>
      $onHeader
        ? `calc(100% - ${HEADER_NAV_BUTTON_SIZE} - ${HEADER_NAV_BUTTON_SIZE} - ${HEADER_NAV_GAP} - ${HEADER_NAV_GAP})`
        : "calc(100% - 4.7rem)"};
  }
`;

/**
 * Prev/next flanking the date label.
 * Square footprint; slight radius (not pills).
 */
export const HeaderNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  flex: 0 0 auto;
  width: ${HEADER_NAV_BUTTON_SIZE};
  height: ${HEADER_NAV_BUTTON_SIZE};
  min-width: ${HEADER_NAV_BUTTON_SIZE};
  min-height: ${HEADER_NAV_BUTTON_SIZE};
  aspect-ratio: 1;
  box-sizing: border-box;
  border: 1px solid ${({ theme }) => theme.colors.sage};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  box-shadow: none;
  color: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  transition: 0.15s ease;

  svg {
    display: block;
    width: 1.15rem;
    height: 1.15rem;
    flex-shrink: 0;
  }

  &:hover:not(:disabled),
  &:focus-visible:not(:disabled) {
    background: ${({ theme }) => theme.colors.moss};
  }
`;

/** Above loading overlay (10000) / dialogs so the period picker stays fully visible on mobile. */
export const PICKER_POPOVER_Z_INDEX = 20000;

/** Floating calendar / month-year panel — portaled fixed below header when `$portal`. */
export const PickerPopover = styled.div`
  position: ${({ $portal }) => ($portal ? "fixed" : "absolute")};
  top: ${({ $portal }) => ($portal ? "0" : "calc(100% + 0.45rem)")};
  left: ${({ $portal }) => ($portal ? "0" : "50%")};
  /* Inline style sets top/left when portaled; transform keeps horizontal centering. */
  z-index: ${PICKER_POPOVER_Z_INDEX};
  width: min(18.5rem, calc(100vw - 2rem));
  max-width: calc(100vw - 2rem);
  padding: 0.75rem;
  border: 1px solid ${({ theme }) => theme.colors.bark};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.cream};
  box-shadow: ${({ theme }) => theme.shadows.soft};
  color: ${({ theme }) => theme.colors.ink};
  transform: translateX(-50%);
  box-sizing: border-box;
  /* Keep dialog fully on-screen horizontally on narrow phones. */
  ${({ $portal }) =>
    $portal
      ? `
    max-height: calc(100vh - 1rem);
    overflow-y: auto;
  `
      : ""}
`;

export const PickerToolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  margin-bottom: 0.55rem;
`;

/** Week picker: month controls left, year controls right, one row. */
export const PickerToolbarSplit = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.55rem;
  margin-bottom: 0.55rem;
`;

export const PickerToolbarGroup = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  min-width: 0;
`;

export const PickerToolbarLabel = styled.p`
  margin: 0;
  flex: 1;
  min-width: 0;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.forest};
  white-space: nowrap;

  ${PickerToolbarGroup} & {
    flex: 0 1 auto;
    padding: 0 0.15rem;
  }
`;

export const PickerNavButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0.25rem;
  min-width: 1.85rem;
  min-height: 1.85rem;
  border: 1px solid ${({ theme }) => theme.colors.sand};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.forest};
  cursor: pointer;

  svg {
    display: block;
    width: 1rem;
    height: 1rem;
  }

  &:hover:not(:disabled),
  &:focus-visible:not(:disabled) {
    background: ${({ theme }) => theme.colors.parchment};
  }
`;

export const WeekdayRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.15rem;
  margin-bottom: 0.25rem;
`;

export const WeekdayLabel = styled.span`
  text-align: center;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.muted};
`;

export const DayGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.15rem;
`;

export const DayCellButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  min-width: 2rem;
  min-height: 2rem;
  border: 1px solid
    ${({ $selected, $weekSelected, $weekHovered, $today, theme }) => {
      if ($selected || $weekSelected) return theme.colors.forest;
      if ($weekHovered) return theme.colors.sage;
      if ($today) return theme.colors.sage;
      return "transparent";
    }};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $selected, $weekSelected, $weekHovered, theme }) => {
    if ($selected || $weekSelected) return theme.colors.forest;
    if ($weekHovered) return theme.colors.parchment;
    return "transparent";
  }};
  color: ${({ $selected, $weekSelected, $outside, theme }) => {
    if ($selected || $weekSelected) return theme.colors.white;
    if ($outside) return theme.colors.muted;
    return theme.colors.ink;
  }};
  font: inherit;
  font-size: 0.85rem;
  font-weight: ${({ $selected, $weekSelected, $weekHovered, $today }) =>
    $selected || $weekSelected || $weekHovered || $today ? 700 : 600};
  cursor: pointer;

  &:hover {
    background: ${({ $selected, $weekSelected, $weekHovered, theme }) => {
      if ($selected || $weekSelected) return theme.colors.moss;
      if ($weekHovered) return theme.colors.parchment;
      return theme.colors.parchment;
    }};
  }
`;

export const MonthGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.35rem;
`;

export const MonthCellButton = styled.button`
  margin: 0;
  padding: 0.55rem 0.35rem;
  border: 1px solid
    ${({ $selected, theme }) => ($selected ? theme.colors.forest : theme.colors.sand)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $selected, theme }) => ($selected ? theme.colors.forest : theme.colors.white)};
  color: ${({ $selected, theme }) => ($selected ? theme.colors.white : theme.colors.bark)};
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    background: ${({ $selected, theme }) => ($selected ? theme.colors.moss : theme.colors.parchment)};
    color: ${({ $selected, theme }) => ($selected ? theme.colors.white : theme.colors.forest)};
  }
`;
