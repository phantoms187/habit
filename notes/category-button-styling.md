# Category button styling (extract later)

Schedule category chips in `ScheduleList` — leave as-is for now; later pull into a reusable component.

**Locked look**
- Original chip shape: `radii.sm`, padding `0.28rem 0.7rem` (options) / tighter for tags
- Light pastels a touch deeper than the first pastels (not the dark trial): work `#EEC4D6`, dogs/music `#F5D0B0`, health `#F0E4A8`, growth `#B8DCB0`; custom `#DECDB8`
- Bark (`theme.colors.bark`) border + text always
- Selected: keep brightness-lift (`brightness(1.08)`) at rest — don't revert darker

**Hover trial (local pick)**
Temporary `Hover trial` control under category options — persists in `localStorage` (`habit.categoryHoverTrial`):
- Brightness lift
- Soft glow
- Subtle scale

Remove the trial UI once Trip picks one hover and lock it in.

Source: `frontend/src/components/ScheduleList/ScheduleList.styles.js` (`CategoryOption`, `CategoryTag`).
