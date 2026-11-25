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
 * Soft sunburst on one continuous hue (set7 layout: mid shifted ~30% right).
 * Gentle brightness lift in the middle — never a white/paper wash.
 */
export const entryGradientShiftedRight = (deep, paper) => {
  if (!deep) return "transparent";
  // paper kept for API compat; mid stays same-hue, lightly lifted only
  void paper;
  return `linear-gradient(
    90deg,
    ${deep} 0%,
    color-mix(in srgb, ${deep} 88%, white 12%) 22%,
    color-mix(in srgb, ${deep} 72%, white 28%) 42%,
    color-mix(in srgb, ${deep} 64%, white 36%) 55%,
    color-mix(in srgb, ${deep} 72%, white 28%) 68%,
    color-mix(in srgb, ${deep} 88%, white 12%) 84%,
    ${deep} 100%
  )`;
};
