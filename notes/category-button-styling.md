# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags
- Mid-light pastels: work `#EEC4D6`, dogs/music `#F5D0B0`, health `#F0E4A8`, growth `#B8DCB0`
- Text/borders: forest green OR vanilla (`theme.colors.white`) only — dark fills → vanilla, else forest (`frontend/src/chrome.js` `chromeOnFill`). No bark/gray.
- Selected: brightness lift (`brightness(1.08)`) + thicker pastel border (`3px solid` fill color)
- Custom categories: color picker (default `#D6D6D6`) for fill + row tint; chrome via `chromeOnFill`
- Categorized rows: deep-fill gradient tint (~60% → 60/40 → clear); time/title use same forest/vanilla rule

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js` (`CategoryOption`, `CategoryTag`, `Entry`).
