# Category polish → Render deploy

## Git / push

- Branch work already committed on `cursor/category-darker-fill-36e2` (no uncommitted app changes; `notes/hockey.txt` left untracked)
- **PR #13 merged** → `main` tip `8b7c44c` (≈1:06 AM Pacific)
- Local `main` fast-forwarded to match `origin/main`

## Render

- Service `habit-mia-donnie` (`srv-dc38v3pksfps739do9kg`), branch `main`, autoDeploy on
- Deploy `dep-dc3aaa0473hc73fg5i90` **live** on commit `8b7c44c`
- Finished ≈1:08 AM Pacific
- URL still `https://habit-00to.onrender.com/` (`/up` 200)
- SPA asset `index-0b9543cc.js`

## Landed features

1. Chip styles — mid-light pastels; original shape; bark border/text
2. Selected — brightness lift + thicker pastel border
3. Entry row tint — deep category fill ~60% → 60/40 fade (none if no category)
4. Custom color picker — default `#D6D6D6`; fill/border/text + row tint; `category_color` column
5. Dirty Add event/Save — sage highlight ring while form ≠ baseline; clears after save
