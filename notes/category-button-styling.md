# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags beside edit/delete
- Fills: work `#EEC4D6`, dogs auburn `#9E5436`, music pumpkin `#E0893A`, health `#F0E4A8`, growth `#B8DCB0`
- Text/borders: forest OR vanilla (`theme.colors.white`) via `chromeOnFill` — dark fills → vanilla, else forest. No bark/gray.
- Selected options: brightness lift + thicker pastel fill border (chip design, unchanged)
- Custom categories: color picker (default `#D6D6D6`) for fill + row tint; chrome via `chromeOnFill`
- Categorized rows: deep-fill gradient; time/title use same forest/vanilla rule; titles wrap; MiniActions gap `0.225rem`

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js`, `frontend/src/chrome.js`.
