# Experiments

Standalone test pages. None is linked from the site, and each has `noindex`. They are served at `/experiments/<name>/` and do not touch the homepage.

| Folder | What it is |
| --- | --- |
| `sticky-shadows-mask/` | **The one that shipped:** it is now on the homepage (see "Leaf shadows" in `CLAUDE.md`); this page is the standalone test bench. Three groups of leaf shadows on the grid, each group a different blur, opacity and sway. A slowly changing cell pattern hides parts of the leaves. Leaves can be placed anywhere on the screen (drag them with "Move leaves on the page"). Drawn at 10 fps by default. |
| `sticky-shadows/` | An earlier, all-DOM version (one canvas per layer, CSS sway). Shadows can stay on screen or scroll with the page. |
| `water-grid/` | The first idea: the grid distorted by the cursor like water. It made at least one tester feel nauseous when scrolling, so it is kept only for reference. |

## Notes on `sticky-shadows-mask/`

- One fixed WebGL canvas, drawn at half resolution, never redrawn for scrolling. Under the text, above the CSS grid; the paper grain stays on top.
- Frame rate is a slider (default 10). Reduced motion (the OS setting or the page's `ct907-motion` choice) shows one still frame.
- Leaf images: a PNG or WebP with transparency is best; a leaf on a plain background also works. Images are decoded from bytes, so it also works in sandboxed previews. The sample leaf is embedded in the page.
- The panel reports the worst-case text contrast where all groups overlap (5.1:1 at the defaults, against a 4.5:1 target).
- Not measured: a real GPU or phone, Firefox, or Safari (older Safari has no canvas blur and falls back to a cruder one).
