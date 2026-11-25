/* App chrome: text/borders are forest green OR vanilla — never bark/gray. */

const channel = (n) => {
  const s = n / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

export const relativeLuminance = (hex) => {
  const h = String(hex || "").replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return 1;
  const r = channel(parseInt(h.slice(0, 2), 16));
  const g = channel(parseInt(h.slice(2, 4), 16));
  const b = channel(parseInt(h.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrastRatio = (l1, l2) => {
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
};

/**
 * Dark / low-contrast fills → vanilla; otherwise forest green.
 * @param {string} fillHex background behind the chrome
 * @param {string} forest theme.colors.forest
 * @param {string} vanilla theme.colors.white (lightest component bg)
 */
export const chromeOnFill = (fillHex, forest, vanilla) => {
  const green = forest || "#1B4332";
  const light = vanilla || "#FCFAF6";
  if (!fillHex) return green;
  if (contrastRatio(relativeLuminance(fillHex), relativeLuminance(green)) >= 3) {
    return green;
  }
  return light;
};
