# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Pastel fills by preset (`work` / `dogs` / `music` / `health` / `growth`); custom → parchment fallback
- Bark (`theme.colors.bark`) border + text always
- Selected: neon fill for that preset + 30 forest-green orbit stars with 5×3 gold CCW chaser
- Keyframes registered at styled-rule level (not inside string callbacks)

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js` (`CategoryOption`, `OrbitStar`, `CategoryTag`).
