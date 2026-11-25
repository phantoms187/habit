# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags
- Darker tasteful fills by preset (`work` / `dogs` / `music` / `health` / `growth`); custom → `#C4B090`
- Bark (`theme.colors.bark`) border + text always
- Selected: slight `brightness(0.96)` only (no neon, no orbit stars)

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js` (`CategoryOption`, `CategoryTag`).
