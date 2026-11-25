/**
 * Permanent schedule-entry chrome (locked former picker set 7):
 * set6 fonts (forest|vanilla) + set1 dual-end bg with white mid ~30% toward edit/delete.
 */

const channel = (n) => {
  const s = n / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (hex) => {
  const h = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return 1;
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

/** Forest when contrast OK vs fill; else vanilla (set 6 fonts). */
export const forestOrVanilla = (fill, theme) => {
  const forest = theme.colors.forest;
  const vanilla = theme.colors.white;
  if (contrastRatio(relativeLuminance(fill), relativeLuminance(forest)) >= 3) {
    return forest;
  }
  return vanilla;
};

/**
 * Title-zone highlight only: fades in from the time|title midpoint,
 * peaks through the title, fades out after — no wash under time.
 */
export const entryTitleHighlight = (deep) => {
  if (!deep) return "transparent";
  return `linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, ${deep} 55%, transparent) 14%,
    color-mix(in srgb, ${deep} 78%, white 22%) 38%,
    color-mix(in srgb, ${deep} 62%, white 38%) 52%,
    color-mix(in srgb, ${deep} 78%, white 22%) 68%,
    color-mix(in srgb, ${deep} 45%, transparent) 88%,
    transparent 100%
  )`;
};

/** @deprecated kept for any stray imports — prefer entryTitleHighlight */
export const entryGradientShiftedRight = (deep, paper) => {
  void paper;
  return entryTitleHighlight(deep);
};
