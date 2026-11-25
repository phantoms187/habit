/**
 * Session chrome picker sets (forest top bar).
 * Palette already shown this session only:
 *   bark #6F4E37, clay #A47148, forest #1B4332, vanilla #FCFAF6,
 *   gray #C4C4C4, dark gray #4A4A4A, accent mix #3a3a3a.
 */

export const GRAY_CHROME = "#C4C4C4";
export const DARK_GRAY = "#4A4A4A";
export const ACCENT_MIX = "#3a3a3a";

export const categoryAccent = (fill) =>
  `color-mix(in srgb, ${fill} 55%, ${ACCENT_MIX} 45%)`;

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

export const isGrayishFill = (hex) => {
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

export const isGrayTint = (fill, bark) => {
  const barkHex = bark || "#6F4E37";
  return (
    isGrayishFill(fill) ||
    contrastRatio(relativeLuminance(fill), relativeLuminance(barkHex)) < 3
  );
};

/**
 * 1 = dual-end deep + white mid (hybrid old 1+6 gradient)
 * 2 = same chrome as 1/6 but vanilla title/time/category label text
 * 3–6 = session-palette variations
 */
export const CHROME_SETS = [
  {
    id: "dual-end-deep",
    label: "1 · Dual-end deep · white mid",
    tagMode: "bark",
    tagTextMode: "bark",
    entryText: "gray-tint",
    entryOutline: "gray-tint",
    entryGradient: "dual-end"
  },
  {
    id: "dual-vanilla-labels",
    label: "2 · 1/6 fonts → vanilla labels",
    tagMode: "bark",
    tagTextMode: "vanilla",
    entryText: "vanilla",
    entryOutline: "gray-tint",
    entryGradient: "dual-end"
  },
  {
    id: "dual-clay",
    label: "3 · Clay tags · dual-end",
    tagMode: "clay",
    tagTextMode: "clay",
    entryText: "gray-tint",
    entryOutline: "gray-tint",
    entryGradient: "dual-end"
  },
  {
    id: "dual-bark-forest",
    label: "4 · Bark · forest entry · dual-end",
    tagMode: "bark",
    tagTextMode: "bark",
    entryText: "forest",
    entryOutline: "none",
    entryGradient: "dual-end"
  },
  {
    id: "dual-gray-chrome",
    label: "5 · Gray chrome · dual-end",
    tagMode: "gray-or-bark",
    tagTextMode: "gray-or-bark",
    entryText: "gray-tint",
    entryOutline: "gray-tint",
    entryGradient: "dual-end"
  },
  {
    id: "ltr-forest-vanilla",
    label: "6 · Forest|vanilla · L→R fade",
    tagMode: "forest-or-vanilla",
    tagTextMode: "forest-or-vanilla",
    entryText: "vanilla-tint",
    entryOutline: "none",
    entryGradient: "ltr"
  },
  {
    id: "set6-fonts-set1-bg-shift",
    label: "7 · Set6 fonts + set1 bg (white mid →R)",
    tagMode: "forest-or-vanilla",
    tagTextMode: "forest-or-vanilla",
    entryText: "vanilla-tint",
    entryOutline: "none",
    entryGradient: "dual-end-shift-right"
  }
];

export const DEFAULT_CHROME_SET_INDEX = 0;

const resolveChromeToken = (mode, fill, theme) => {
  const bark = theme.colors.bark;
  const clay = theme.colors.clay;
  const forest = theme.colors.forest;
  const vanilla = theme.colors.white;
  switch (mode) {
    case "clay":
      return clay;
    case "vanilla":
      return vanilla;
    case "gray-or-bark":
      return isGrayTint(fill, bark) ? GRAY_CHROME : bark;
    case "forest-or-vanilla":
      return contrastRatio(relativeLuminance(fill), relativeLuminance(forest)) >= 3
        ? forest
        : vanilla;
    case "bark":
    default:
      return bark;
  }
};

export const resolveTagBorder = (set, fill, theme) =>
  resolveChromeToken(set.tagMode || "bark", fill, theme);

export const resolveTagText = (set, fill, theme) =>
  resolveChromeToken(set.tagTextMode || set.tagMode || "bark", fill, theme);

export const resolveEntryInk = (set, fill, theme) => {
  const forest = theme.colors.forest;
  const vanilla = theme.colors.white;
  const bark = theme.colors.bark;
  if (set.entryText === "vanilla") return vanilla;
  if (set.entryText === "forest") return forest;
  if (set.entryText === "vanilla-tint") {
    return contrastRatio(relativeLuminance(fill), relativeLuminance(forest)) >= 3
      ? forest
      : vanilla;
  }
  /* gray-tint — same as old sets 1 & 6 */
  return isGrayTint(fill, bark) ? DARK_GRAY : forest;
};

export const resolveEntryOutline = (set, fill, theme) => {
  if (set.entryOutline !== "gray-tint") return "0";
  if (!fill) return "0";
  return isGrayTint(fill, theme.colors.bark) ? `1px solid ${GRAY_CHROME}` : "0";
};

export const resolveEntryGradient = (set, deep, paper) => {
  if (!deep) return "transparent";

  if (set.entryGradient === "dual-end") {
    /* Deep both ends, white middle; deepest on the right (edit/delete). */
    return `linear-gradient(
      90deg,
      color-mix(in srgb, ${deep} 62%, transparent) 0%,
      color-mix(in srgb, ${deep} 45%, ${paper} 55%) 22%,
      ${paper} 48%,
      ${paper} 52%,
      color-mix(in srgb, ${deep} 55%, ${paper} 45%) 78%,
      color-mix(in srgb, ${deep} 78%, transparent) 100%
    )`;
  }

  if (set.entryGradient === "dual-end-shift-right") {
    /* Set-1 dual-end, white mid shifted ~30% toward the right (near category/actions). */
    return `linear-gradient(
      90deg,
      color-mix(in srgb, ${deep} 62%, transparent) 0%,
      color-mix(in srgb, ${deep} 50%, ${paper} 50%) 28%,
      color-mix(in srgb, ${deep} 28%, ${paper} 72%) 48%,
      ${paper} 62%,
      ${paper} 72%,
      color-mix(in srgb, ${deep} 60%, ${paper} 40%) 88%,
      color-mix(in srgb, ${deep} 78%, transparent) 100%
    )`;
  }

  if (set.entryGradient === "rtl-inverse") {
    return `linear-gradient(
      270deg,
      color-mix(in srgb, ${deep} 60%, transparent) 0%,
      color-mix(in srgb, ${deep} 60%, ${paper} 40%) 32%,
      transparent 58%
    )`;
  }

  /* ltr — classic session fade */
  return `linear-gradient(
    90deg,
    color-mix(in srgb, ${deep} 60%, transparent) 0%,
    color-mix(in srgb, ${deep} 60%, ${paper} 40%) 32%,
    transparent 58%
  )`;
};
