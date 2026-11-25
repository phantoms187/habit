# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags beside edit/delete
- Fills: work `#EEC4D6`, dogs auburn `#9E5436`, music pumpkin `#E0893A`, health `#F0E4A8`, growth `#B8DCB0`
- Tag/option chrome: bark brown text + bark border (pre forest|vanilla)
- Selected options: brightness lift + thicker pastel fill border
- Custom categories: color picker (default `#D6D6D6`) for fill + row tint
- Gray-tint rows: dark gray `#4A4A4A` time/title + light gray `#C4C4C4` outline; else forest text
- Titles wrap; MiniActions gap `0.225rem`; no time bubbles

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js`.
