# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags
- Mid-light pastels: work `#EEC4D6`, health `#F0E4A8`, growth `#B8DCB0`; dogs auburn `#9E5436`, music pumpkin `#E0893A` (distinct orangey-browns)
- Unselected: bark (`theme.colors.bark`) 1px border + bark text
- Selected: brightness lift (`brightness(1.08)`) + thicker pastel border (`3px solid` fill color)
- Custom categories: color picker (default `#D6D6D6`); fill/border from pick, readable text mix; row tint uses same color
- Categorized rows: deep-fill gradient tint (~60% → 60/40 → clear)

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js` (`CategoryOption`, `CategoryTag`, `Entry`).
