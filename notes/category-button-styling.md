# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags
- Mid-light pastels: work `#EEC4D6`, dogs/music `#F5D0B0`, health `#F0E4A8`, growth `#B8DCB0`
- Unselected: bark (`theme.colors.bark`) 1px border + bark text; if fill vs bark contrast < 3:1, use gray chrome `#C4C4C4` (presets + custom)
- Selected: brightness lift (`brightness(1.08)`) + thicker pastel border (`3px solid` fill color)
- Custom categories: color picker (default `#D6D6D6`) for fill + row tint; tag chrome same bark/gray rule as presets
- Categorized rows: deep-fill gradient tint (~60% → 60/40 → clear); gray-tint / low-contrast fills use dark gray `#4A4A4A` for title (+ tag label) and light contrast-gray `#C4C4C4` outline around the entry (not darker)
- Entry time: consistent bubble — page sand fill + forest green text for all; sits inside the entry gradient

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js` (`CategoryOption`, `CategoryTag`, `Entry`).
