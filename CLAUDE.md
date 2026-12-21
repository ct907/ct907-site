# ct907-site: project notes

Static site for ct907.com (GitHub Pages, no build step). `index.html` is the homepage. `editor/` is a browser-based visual
editor for it (see `editor/README.md`).

## Typography (standing rule)

- **Headings and display text use Signika. Body text uses Merriweather at desktop width (1100px and up) and Lora below
  that** (phones and tablets).
- This applies to **all pages of the website except the Slow Food Album pages**, which already have a strong aesthetic
  identity of their own and keep their own fonts. Do not restyle them.
  - Slow Food Album pages = `slow-food-album/` and `slow-food-recipe-1/` … `slow-food-recipe-4/` (and their live
    versions at `hello.ct907.com/slow-food-*`). If a page is borderline, ask before touching its fonts.
  - The homepage's own "Slow Food" banner is homepage content, so it follows the homepage fonts.
- **Second exception: the case-study project pages** (`portfolio/<project>/`, see "Case-study pages" below). Their design (the Token-Review artboard) gives each
  project its own body face (Nunito, Inter, Literata, Figtree, Source Serif 4, Space Grotesk, Sora, DM Sans); headings stay Signika. This was built as drawn, and
  it contradicts the Merriweather / Lora rule above, so **confirm it with the owner**: it is one token per page (`--proj-body`) to bring a page back under the rule.
  The project selector (`portfolio/projects/`) is not a project and does follow the rule.
- In `index.html` the base roles are two tokens in `:root`: `--display` (Signika: headings, hero text, labels, card
  titles, footer name) and `--text` (Lora: body copy, links, buttons). Both are loaded by one Google Fonts `<link>` in
  `<head>` (`Lora:wght@400..700` and `Signika:wght@300..700`). Any new page should define the same two roles the same way.
- **Merriweather at desktop width is applied by the page editor**, not by a token: about 14 `font-family: "Merriweather"`
  rules (with weights 300–600) inside the editor's managed block (`editor tweaks`, inside `@media (min-width: 1100px)`),
  and its own `<link>` between the `editor fonts` markers. `--text` is still Lora. A few body elements are not covered by
  those rules and stay Lora at desktop: the three hero arrow links and their asides, and the first `.label`. Leave
  them unless asked. If Merriweather is ever promoted to a token, make it `--text` (the
  old `.release .meta` / `.release .latest` rules that needed the editor's `!important` went with the release card).
- Weights: Signika is 300–700, Lora 400–700 and Merriweather 300–900 (variable); don't use weights outside those (the
  title's weight animation runs 300↔700). The page uses no italics, so no italic font files are fetched (the
  Merriweather link includes the italic axis; add `ital` to the Lora link if italics are introduced).
- Tracking: Signika is narrower than the Josefin Sans it replaced, so display text uses only about -.01em to -.015em of
  negative letter-spacing. Don't reuse the old -.05em / -.06em values.
- Not covered by the rule: the editor's own interface (`editor/`) is a tool rather than a site page and keeps its system
  UI font.

## Paper texture

- The grain over the whole page is a tileable greyscale image laid over everything by `body::after` in `index.html`,
  blended with **`mix-blend-mode: overlay`** (so its dark specks darken the page and its white highlights lift it).
  **The live opacity is 8%**, set by the editor tweak `:root { --grain: 0.08 !important; }`; the base token in `:root`
  is `.4` and the tweak overrides it. The editor's Grain slider edits that tweak.
- **The grain is shown at `--grain-size: 1126px`**, i.e. the 563px file enlarged 2x on purpose, so it is coarse and a
  little soft like a riso print. There is **no sharper retina version**: don't add a `@2x` file or a script that swaps
  one in (the softness is the look, and the 380KB file pushed mobile LCP from 2.3s to 5.8s when it loaded up front).
- One file, `assets/images/paper-texture.webp` (563px, ~110KB, plain greyscale: white = lifts, mid-grey = no change,
  dark = darkens). It sits above everything (`z-index: 9999`, `pointer-events: none`) and is hidden for increased
  contrast, forced colours and print.
- **What overlay looks like.** Overlay moves a pixel by at most (1 − its brightness) either way, so on the near-white
  paper (`--paper` `#fffdf8`) the grain is almost invisible, while on mid-tones (photos, the blue picture, grid lines,
  the accent arrows) the white highlights show clearly. At the live 8% it is barely visible anywhere; ~30–60% shows it,
  and 100% washes the grid and picture out. A darker `--paper` (e.g. `#f2eeea`) gives it more room on the paper but
  looks greyer. Black text stays black (overlay on black is black).
- **Cost.** Overlay needs a real blend mode, so the browser re-composites the whole page every frame. In a
  software-rendered headless Chromium this took scroll frames from ~17ms to ~33ms median on desktop (no change in the
  throttled phone test); it does not depend on opacity, tile size or layer size. Real GPUs should be much cheaper but it
  has not been measured on one: check a mid-range phone. The earlier cheaper version (black pixels with alpha = 255 −
  grey, normal blending) is exactly equivalent to *multiply*, not overlay, and costs nothing; go back to it if the
  highlights aren't worth the cost.
- The supplied tile had a gentle light-to-dark gradient that showed as bands at every tile edge, so its low-frequency
  lighting was flattened (the fine grain is untouched). If the texture is ever replaced, check it for the same thing
  (tile it 2x2, blur it and boost the contrast: the seams show), and save it as a 563px greyscale WebP (quality ~70).
- `--paper` (`#fffdf8`) was lightened to offset the ~4.5% a multiplied texture darkened the page at 40% opacity. Under
  overlay at the live 8% the texture nudges the page lighter by ~0.5 level, so the page averages lighter than `--bg`
  (#F2EEEA), roughly `#FCFAF5`. Retune `--paper` (the grid inks multiply over it, so they would shift with it) if the
  exact background matters.

## Dark mode (homepage and portfolio)

- **Light is the design; dark is computed from it.** The colour tokens in `:root` (`--bg`, `--paper`, `--ink`, `--muted`, `--green`, `--rule`, `--outline`,
  `--ink-c`, `--ink-m`, `--glass`; on the portfolio also `--ink-p`, `--ink-a`, `--ink-label`, `--rule-soft`) are the **light** colours and the only ones to
  edit. Each has a dark twin `--d-*`, a formula over it; the CSS reads the **effective** token `--c-*` (the light colour, or its twin in dark). So editing a
  light colour moves its dark twin with it. **Never write `var(--ink)` etc. in a rule: use `var(--c-ink)`** (the same for every token above), or dark mode
  skips it.
- **The formula.** `oklab(from var(--x) calc(var(--dk-a) - var(--dk-b) * l) a b)`: the colour's own hue and chroma are kept (OKLab's `a` and `b`; OKLCH's `h`
  is lost for near-neutral colours such as the cream page, which turned the dark page pink) and its lightness is flipped by one straight line,
  `dark L = 1.315 - 1.197 x light L`: cream page L .94 -> .19 (about `#13100e`), brown ink .33 -> .92, muted text .43 -> .80. `--dk-a` / `--dk-b` retune the
  whole mode. The paper is lifted by `--dk-paper-lift` so it sits level with the page. Contrast was measured on both pages: every text colour is 9:1 or better
  on the dark paper (the riso headings' single ink, `--riso-duo-ink` #e6dcc0, is about 13:1).
- **Not mapped on purpose:** `--accent`, `--glass-hover` / `--glass-press`, the riso yellow and magenta plates (they read on both papers) and the grain overlay.
  **Different in dark:** the grid inks print with `screen` instead of `multiply`, at `--dk-grid-l` lightness and `--dk-grid-c` chroma gain (light ink on dark
  paper); **the riso headings are a single ink with a blurred bleed, not the yellow / magenta hue shift** (see below). The same trap applies to every token above: a derived token on
  `:root` does not see an override on a lower element, so anything that is overridden below the root has to be derived where it is used.
- **Dark riso headings = monotone (one ink + a blurred copy behind).** The reference is a metallic-gold ink on black paper: one colour, grainy, softly bled. So in dark (`:root[data-theme="dark"] [data-riso]`, inside the
  `prefers-contrast: no-preference` guard) the yellow plate (`::before`) is hidden, the heading's text takes `--riso-duo-ink` (#e6dcc0) and the magenta plate (`::after`) becomes
  one blurred copy behind it in `--riso-duo-shadow` (same colour by default), offset `--riso-duo-x` / `-y` (0), at `--riso-duo-a` (.75) opacity and `--riso-duo-blur` (3px), still masked by
  the paper grain. No hue shift. Give the shadow another colour and an offset to get a duotone back (the token names keep `duo` for that reason). The ink colour is `!important` with `:not(#x)` so that colours the editor wrote on single headings (the sub-headline, `#between-h`) and their
  dark twins don't keep them out of the duotone; to colour one heading differently in dark, set `--riso-duo-ink` on it (the rule reads the token, so a per-heading
  value of the token wins). The tokens are plain colours (not twinned) and light mode never reads them (light is byte-for-byte as before). The editor's
  **Header riso > Dark mode duotone** edits them (visible in the dark preview). The previous dark look (yellow and magenta plates with `screen`, text ink floored
  at the removed `--dk-ink-floor`; and the intermediate dark-base + light-shadow duotone, #7d786b / #efe9d8 offset 2px) is in the git history if it is wanted back as a switch.
- **How it switches.** The script in `<head>` sets `<html data-theme="light|dark">` before first paint from `prefers-color-scheme` and follows changes. One
  mechanism, no duplicated media query. Everything is inside `@supports (color: oklab(from red l a b))` (the dark colours need relative colours, as the
  riso plates already do) and `@media screen and (forced-colors: none)`, so **print and forced colours stay light** even on a dark computer (tested).
  Increased contrast keeps working: its token overrides feed the twins. The visitor toggle is the Dark Mode button next to Reduce Motion (see "Frosted glass and the title animation"). Without JavaScript the page stays light. `color-scheme` is set so scrollbars and form controls follow. The dark `<meta name="theme-color">` is a
  fixed `#13100e` (a meta tag cannot compute it): update it if `--bg` changes. Photos, the decor shapes and the Instagram embeds are not recoloured.
- **Colours the editor writes for single elements** (the homepage's editor block has several: paragraph, link and label text, a heading, borders) are plain
  literals, so the editor writes a **dark twin** for each: the same formula with the value pasted in, under `:root[data-theme="dark"] <selector>`, in one
  marked region at the end of the managed block (`dark twins: …` … `end dark twins`), wrapped in `@media screen and (forced-colors: none)` (and the rule's own
  width range). It is rebuilt from the rules on every push and **skipped when the block is read** (`parseBlock` strips it), so twins are never edits.
  Covered: `color`, `background-color`, the border colours, `outline-color`, `text-decoration-color`, `caret-color`, `accent-color`, `fill`, `stroke`, when
  the value is a plain colour. Not covered: values with `var()` or relative colours, shorthands (`background`, `border`), shadows and gradients. Vivid
  colours of middling lightness (an accent such as the orange switch) are kept as they are; everything else is flipped. The portfolio's four warm text
  colours are tokens instead, because that page has no editor block.
- **Overriding one dark colour.** Every twin is `--d-x: var(--dark-x, <formula>)`, so setting `--dark-x` (in the editor block) replaces that one dark colour and unset
  falls back to the formula. The editor's Design tokens list has a **Dark mode** row under each light colour that has a twin (`darkOverrideRow`: Auto | Custom, a colour
  field on `--dark-x` and a brightness slider that moves the colour's HSL lightness). It hides the worked-out `--c-*` / `--d-*` / `--dark-*` tokens from the list; the
  `--dk-*` numbers are listed with readable names. `--dark-*` values are plain colours, so they are not twinned again.
- **Editor.** The top bar has **Colours: Light | Dark | Match my computer** (default Light, remembered per browser). A colour set while previewing dark is
  still a light colour; the editor says so once.
- **Keep both pages in step**, like the rest of the design system: the dark block in `index.html` is copied into `portfolio/index.html` (without
  `--outline`, with the four extra tokens). Checked: light mode is pixel-identical to before on both pages at 1440 and 390px; dark was reviewed on both.
  Not measured on a real GPU or in Firefox/Safari (relative colours need Chrome 119+, Safari 16.4+, Firefox 128+).

## Riso shift on headings

- `h1`, `h2` and `.lede` (the big sub-headline) have a **yellow plate up-left (up to 2px) and a magenta plate down-right (up to 4px),
  both at 20%, carrying the paper-grain texture** (so they look like ink on paper). Body text, labels and buttons don't have it.
- Each plate is a pseudo-element (`::before` yellow, `::after` magenta) printing a copy of the heading's text
  (`content: attr(data-riso)`), shifted with `translate`, coloured with `rgb(from var(--riso-yellow) r g b / alpha)` and masked
  by `assets/images/paper-texture.webp` as a **luminance** mask at `--grain-size`: the grain's dark specks let the paper show
  through the ink. The script at the bottom of `index.html` writes the text into `data-riso` and keeps it current (a
  MutationObserver, because the editor retypes headings and adds copies of them) and measures `--riso-dy`, how far the real text
  sits below where a plain line would put it (the sub-headline's raised caret makes its first line taller), so the ghost lines up.
  It only tags a heading when the browser has `rgb(from …)` and `mask-image`; otherwise the heading keeps the **flat**
  `text-shadow` plates the CSS also defines (so does no-JS).
- **An `h3` keeps the flat plates** (the ghosts need a positioned host and only h1, h2 and `.lede` get them). The banner's title is an h3 and switches
  even those off (`:root .banner h3 { text-shadow: none }`): flat yellow and magenta shadows on a dark picture look cheap.
- Tokens in `:root`: `--riso-yellow` (#ffe600), `--riso-magenta` (#ff3d9a), `--riso-yellow-shift` (2px), `--riso-magenta-shift`
  (4px), `--riso-text` (.2). One heading can override the plates with `--riso-yellow-x/-y/-a` and `--riso-magenta-x/-y/-a`
  (offset px, opacity); they are deliberately **not** declared in `:root`, so the plates fall back to the shifts and `--riso-text`.
  Today's tweak block gives the headings (h1, sub-headline, three h2) a yellow-only plate at -2px/-1px by that route (the
  magenta plate is `--riso-magenta-a: 0`); remove that override to bring the magenta plate back.
- **Overprint style (the CodePen "riso" look), switched in the editor.** The plates can also print the way real riso inks do: the
  heading's own text becomes a third ink (cyan), and the yellow and magenta plates print **over** it with `mix-blend-mode: multiply`,
  so overlaps mix (yellow x cyan = green, all three = near-black, fringes of each ink at the edges). It is built from five tokens in
  `:root` whose defaults are exactly the classic look, so nothing changes until the editor writes others: `--riso-z` (-1 plates behind
  the text, 1 over it), `--riso-blend` (`normal` / `multiply`), `--riso-ink` (`currentColor` = the text keeps its colour; overprint
  uses `#1a84c4`), `--riso-mask` (the grain tile, or `none` for solid ink) and `--riso-grain-size` (default `var(--grain-size)`).
  The ghosts are still only `::before` / `::after`, so the third ink *is* the heading text (it is solid: the grain is on the two
  plates, not the text). The multiply stays inside each heading's own `isolation: isolate` group, so it only mixes the plates with the
  text and each other, never with the page behind. Increased contrast, print and forced colours hide the plates **and** reset the text
  to the page's ink (`[data-riso] { color: inherit }`), and `--riso-ink` is reset in the `prefers-contrast: more` block so the editor
  writes it inside the no-preference guard. The cyan ink alone is ~3.9:1 on the paper (fine for large display text); where the plates
  overlap it is near-black. A per-heading `--riso-*-x/-y/-a` always wins over the global sliders (the page ships several, tuned for
  classic), which is why the editor has a **Clear their own settings** button. `portfolio/index.html` carries the same tokens and the homepage's
  current Overprint values (see Site structure).
- **Ink bleed (blur on the plates only).** `--riso-yellow-blur` and `--riso-magenta-blur` (a length, e.g. `.6px`) put `filter: blur(var(--riso-*-blur))` on the
  yellow (`::before`) and magenta (`::after`) plates. The text itself is never blurred, so the cyan ink in overprint and the black text in classic
  stay sharp (there is no separate black plate on headings: the text is it). They are deliberately **not declared in `:root`**: unset, the `var()` makes the
  declaration invalid at computed-value time, which is no filter at all, so the default adds no filter layer (a `blur(0)` would). CSS applies `filter` before
  `mask`, so the glyph edges soften while the grain specks stay crisp. The flat `text-shadow` fallback (h3 card title, unsupported browsers) uses the same
  tokens as its blur radius. A heading can override them like the other plate values (`--riso-yellow-blur` on its own rule). Measured in Chromium with the
  title's weight animation running: no change in frame counts at 0.6px or 2px, also at 4x CPU slowdown. Not measured in Firefox/Zen: this puts a filter on
  layers that repaint every frame there, so check it before relying on it. `portfolio/index.html` has the same rules.
- The editor's **Page & background > Header riso** has a **Style: Classic | Overprint** switch (a live preview: Overprint writes
  `--riso-z: 1`, `--riso-blend: multiply`, `--riso-ink: #1a84c4`, opacity .85 and 3px/3px shifts; Classic puts the shipped values back,
  and each style remembers its own settings while you flip), the three global sliders, ink colours, Blend, Grain on/off and size, and
  **Ink bleed** sliders (blur of the yellow and magenta plates), and selecting a heading shows **Riso plates (this heading)** with Horizontal offset / Vertical offset / Opacity / Blur per plate plus Text ink, Blend mode, Plate position (over/behind) and Grain. A text shadow typed on a heading (the Text shadow control) is an extra
  flat shadow on top. Everything is off for increased contrast, forced colours and print. Browser support: Chrome 120+,
  Safari 16.4+, Firefox 128+ for the textured ghosts.

## Riso print on pictures (live SVG filter)

- A **live** alternative to baking: an SVG filter, `#riso-photo` (inline `<svg>` right after the footer), applied with CSS `filter` to the existing
  `<img>`s. Nothing is baked or re-uploaded, and a CSS filter never reads the pixels, so it also worked when the photos were hosted on Readymag (no CORS headers there, so a canvas/WebGL version could not read them);
  the homepage's photos are local files under `assets/images/` since 2026-12-02, so either approach would work now.
- **Method** (read from the public bundle of instantrisograph.com, then rebuilt from SVG primitives): `K = min(1-R, 1-G, 1-B)` via `feBlend darken`;
  the colour plates are `(1-R)-K` etc. via `feBlend difference`; each plate is colourised by an `feColorMatrix` using that ink's densities and the
  site's gains (C 1.1, M 1.4, Y 1.1, K 0.7), moved by `feOffset`, and the four are multiplied onto a white `feFlood`; `feComposite arithmetic` mixes
  the print with the original (`--riso-photo-strength`) and `operator="in"` keeps the picture's own alpha. It is an *approximation* of the site:
  the site divides by `1-K` (not expressible in an SVG filter) and adds per-pixel noise (leave it out: `feTurbulence`/`feDisplacementMap` cost
  about 5x the frame budget; the page's own grain overlay stands in), so shadows come out greyer than the original method. The ink table (17 inks:
  name, hex, densities) is the site's own. **No licence was found for that site's own code (only React and lucide notices)**: credit or ask the author
  before shipping anything closer to it.
- **Tokens** (all in `:root`, all default to "off / as shipped"): `--riso-photos: url(#riso-photo)` switches it on for the photographs (`.portrait`,
  `.embed`; not the album covers, icons, `.art` or decor), `--riso-photo` on one element opts that picture in or out, and
  `--riso-photo-cyan|magenta|yellow|black` (ink keys), `--riso-photo-shift` (px, plate offsets) and `--riso-photo-strength` (0-1) are the settings.
  A script at the bottom writes them into the filter's attributes (`window.ct907RisoPhoto()`, which the editor calls after a token changes;
  `window.ct907RisoInks` is the ink table the editor builds its pickers from). Attributes are used because `feColorMatrix values` and `feOffset dx/dy`
  cannot read CSS variables.
- **CSS**: `:where(img) { filter: var(--riso-photo,) }` (the photo strip that used to sit in "And Everything In Between" was removed, with its CSS and its position-keyed rules in the editor block),
  inside `@media screen and (prefers-contrast: no-preference)`, so increased contrast and print never get the washed-out look. With nothing set they
  compute to exactly what the pictures had before (checked: the computed `filter` of all 16 pictures and the rendered page are identical).
- **Cost** (headless Chromium, software rendering): scrolling the whole page with the filter on for 8 or all 12 pictures was indistinguishable from off
  (60 fps, no slow frames, also at 4x CPU slowdown). The filter re-runs whenever a picture *repaints*; if 12 pictures repaint every frame it fell to
  about 15 fps, so do not put hover or resize effects on filtered pictures. **Not measured in Firefox/Zen** (SVG filters on HTML elements are where it
  is most likely to differ), nor on a real GPU: check there before leaning on it.
- The editor's own `filter` controls write a literal `filter` that replaces the `var(--riso-photo,)` declaration, so a picture given a blur or
  brightness tweak loses the riso print.
- Editor: **Page & background > Photo riso (live filter)** has the **Photos: Off | Riso print** switch, the four plate inks, Plate shift and Mix with original; selecting a
  picture (or a frame holding exactly one) adds **Riso print (this picture)**.

## Baked riso photos (`tools/riso-bake.py`)

- Photos can get the riso look **baked into the file**: it costs nothing at runtime and can be grainier than the live filter (see the section above for
  the live version). A *noisy* SVG-filter version (the displacement-noise CodePen) cost ~5x the frame budget when measured, and masking photos with the
  grain texture at runtime was also costly; the live filter above avoids both. Note this baker's presets are rougher than instantrisograph.com's
  own look (it uses continuous tone plus fine noise, no dithering): if photos are baked for real, port that method (a plain canvas version
  matched the site pixel for pixel) rather than using these presets.
- `python3 tools/riso-bake.py photo.jpg --preset soft|overprint|duo --display-width 300` (Python + numpy + Pillow; a dev tool, the site
  still has no build step). It separates the photo into the heading inks (cyan, magenta, yellow), breaks them up with grain, prints
  yellow up-left and magenta down-right like the heading plates, and multiplies them onto `--paper`. `duo` uses only the wallpaper's
  blue and pink. Photos use a lighter cyan (`#2aa5df`) than the headings' `#1a84c4`, which goes muddy over a whole picture.
- **Don't use `paper-texture.webp` as the ink threshold.** It has a regular fine mesh under its speckle: invisible as an 8% overlay,
  but it prints as a halftone screen. The tool uses synthetic speckle (shared across the three plates, like a real print) instead.
- Grain compresses badly: baked photos come out roughly 1-3x the size of the originals. Check sizes (LCP, see the texture notes
  above) and use `--quality` / `--grain` if a file is too heavy. Keep the original as the source; commit only the baked WebP.
- Not applied to the site yet: using a baked photo means committing the baked file under `assets/images/` and swapping its `src` (the editor's **Replace image...** does both in one pull request). The homepage's photos are local files now (the portrait and the four earlier-release covers were copied from Readymag's CDN on 2026-12-02; the page has no Readymag-hosted assets left).

## Page editor: structural edits (`editor/index.html`)

- **Selection.** `sel` is the active element, `selMore` the rest of a multi-selection; `setProp` / `resetProps` / `isTweaked`
  act on all of them when called without an element, and moves, nudges and the X/Y/W/H fields loop over `targets()`.
  Shift+click = a run of like elements, Ctrl/Cmd+click = toggle, Alt+click = innermost (Ctrl/Cmd+click used to mean that).
- **Deleting** an existing element marks it in `state.deleted` (path from `<body>`, tag/id/classes, a text fingerprint) and
  hides it in the preview with `data-ed-del`; the node stays in the DOM, so paths and selectors keep their meaning. On push
  it is cut from the HTML **last** (descending path order, ignoring layers placed in the same push) and the browser must
  read back exactly that many fewer elements. Rules keyed with `:nth-child` are rewritten for the page without it
  (`rekeyForDeletions`, using a detached copy of the preview).
- **Duplicating** creates a layer of kind `clone` (class `ed-copy-xxxx`, markup saved at click time, ids made unique). Layers
  and copies change what `:nth-child(k)` means for later siblings in the preview, so every structural change goes through
  `withRekey`, which renames the rules, text edits and picture swaps that depend on a position (`state.renames` remembers
  that a renamed baseline rule is not a change of its own). `originals` / `imgOrig` are keyed by element, not selector, for
  the same reason. Don't store selectors across a structural change.
- Source edits happen in this order in `buildNewSource`: text, pictures, **attributes**, new layers and copies, removal of pushed layers,
  deletions, then the managed style block. Path lookups in the source skip layers already placed in that push (`srcAt` with `ign`).
- **Attribute edits** (`state.attrs`: `{sel, name, was, now, path, sig, label}`) are for the few attributes the panel edits (`href`, `data-photo`, `alt`).
  `setAttr(el, name, value)` records one against an element of the page by its path from `<body>` and signature (plus `attrOrig`, element -> original values,
  which `renderLive` uses to apply or revert them, like `imgOrig`); inside a copy or a new embed it edits the copy's saved markup instead (`refreshClone`),
  and an image layer's alt lives on the layer. They are applied **before** layers are placed, against the file as fetched, so the preview's paths (which
  ignore layers and copies) are still right; every one is re-read and verified (`applyAttrEdits`) and a miss is listed in the PR, never guessed. They take
  part in rekeying, deletion (`gone.attrs`), the changes list, the review dialog and the PR text like text edits and picture swaps do.
  `setTextHtml` is the programmatic twin of retyping text (used when a link change rewrites a card's name). `addLayer` can place an image inside a given box
  (`container`, `pos`, `classes`, `photo`, `keepSel`): that is how an embed's photo goes in at the start of its viewport.

## Page editor: pages, pictures and labels (`editor/index.html`)

- **Which page.** The top-bar **Page** drop-down switches the page being edited (`settings.path`). `fetchPage` reads a page without
  touching the session, `startPage` begins a clean one, `switchPage` does the check-then-confirm-then-start. The list comes from
  GitHub's file tree (`discoverPages`, one unauthenticated request) with each page probed on the live site. A page that is a
  `<meta http-equiv="refresh">` stub (the project folders such as `nhb-games/` and `slow-food-*/`) is refused and shown under
  *Can't be edited*, since the preview would leave the site; the real pages (`index.html`, `portfolio/`, the case studies, the Slow Food pages) are
  editable. Folders starting with `_` or `.` (e.g. `_tools/`) are left out. Switching with unsaved changes asks first and clears
  the saved draft. The home page's own token sliders (grid, grain, glass, riso) only show on a page that defines those tokens
  (`portfolio/` copies them, so it has them).
- **Pictures.** There is no list of the page's pictures: you select the picture on the page. A selected `<img>` shows the Image
  section; a frame holding exactly one picture shows that picture's controls (`imageSection(img, true)`); a file can also be dropped
  on a picture. (A list existed briefly and was removed on purpose: selecting on the page is the preferred workflow.)
- **Global text styles.** `textStylesSection` writes one rule per kind of text (`TEXT_ROLES`: h1, h2, h3, p, a, .label) at the
  previewed width, plus the `--display` / `--text` site font roles. Fields read `null` / `'__mixed'` when the elements differ
  (`numField` shows a blank "mixed"). A per-element tweak is more specific than the role's tag selector, so it wins; the block counts
  those and offers **Clear their own settings**. The font picker is the shared `familyField` (also used by the Type section).
- **Labels are written in full, and headers are big (standing rule for the panel).** No abbreviations in a visible label: *Move
  horizontally*, *Letter spacing*, *Frosted glass blur*, not X / LS / Bl. New controls follow it (the design-token rows get names from
  `TOKEN_NAMES`, with the CSS variable in the tooltip). Section headers are 15px, nested ones 13.5px; number fields put the label above
  the input, and select/colour/slider rows have a 104px label column that wraps. The panel is 390px wide.

- **Changes on several pages in one pull request (editor).** Switching page no longer drops the recorded changes: `parkCurrent` keeps the whole session of the page being left (state, undo history, baseline, source) in the `parked` map, and `enterPage` resumes a parked session or starts a fresh one. The Page menu marks pages with unsaved changes (`● n unsaved`), the counter is the total across pages, and **Review & push** with parked pages runs `openReviewAll` / `pushAll`: each page with changes is opened in the preview in turn (paths are measured on the preview), built against the file at one pinned base commit, and all go in ONE commit and ONE pull request (single-page pushes still use `pushChanges`). After publishing, published pages start clean and the editor returns to the page it started on. **Limits, with warnings:** pictures, new layers and link changes are held in tab memory only (a toast when such a page is parked, a warning in the review, and the browser's leave-page prompt); style tweaks and text edits are also copied to `localStorage` (`ct907-editor-parked`) so a reload offers them back page by page (`offerStored`, then the usual restore offer when the page is opened); if the browser refuses the write (quota) the editor says so and asks to publish first. Tested with a mocked GitHub: two pages, one PR, both managed blocks in the tree, return to the start page clean; reload restore; quota warning.

## Page editor: anchors, health and the size cascade (`editor/index.html`)

- **Stable anchors (`data-ed`).** `ensureAnchors` (called from `setProp` and `pushTo`, never on a mere selection) gives an element
  `data-ed="<class>-<4 chars>"` and records `state.anchors` (`id`, `path`, `sig`, `fp`, `sel0`). `selectorFor` returns `[data-ed="…"]` for any
  element that has one (ids and layer classes still win). It runs inside `withRekey(change, { extra: [els], keepPush: true })`, which moves every
  rule / text edit / picture swap that matched only that element from its old selector to the anchor, so there is one rule per element.
  `syncAnchors` (in `renderLive`) mirrors `state.anchors` into the preview (`data-ed-added` marks the preview-only ones; `noAnch` strips them
  from `innerHTML` that is compared with the source; `cleanClone` strips both from copies). On push `applyAnchors` writes the attribute first,
  before every other source edit, only for anchors a rule still refers to; a failure falls back to the element's `sel0` (`moveKey`) instead of
  dropping the tweaks. `summary().count` ignores anchors no rule uses. **The attribute outlives the rules**: removing the managed block does not
  restore the file byte for byte. Anchored rules are emitted last in their level (`cssText`) so they win over a class rule of equal weight; a
  shared rule of higher specificity would still out-rank a bare `[data-ed]`, which the migration's layout check catches.
- **Tweak health.** `scanHealth` (rules matching nothing, position-keyed rules, duplicate anchors; pseudo-state selectors are skipped) feeds the
  panel section and the notice at load (`offerHealth`). `anchorFragile` anchors every single-element position-keyed rule, compares
  `layoutSnapshot()` (every element's box at 390 / 900 / 1440px) before and after, drops the elements that moved and retries (up to 4 rounds), or
  undoes. Run it **before restructuring a page**; the homepage's `translate` nudges, fixed `body { height }` and pinned decor offsets are still
  position-dependent (see "SEO copy"), anchors only stop the rules from landing on the wrong element.
- **Size cascade.** Scopes are `''` (all sizes), `DOWN = '(max-width: 1099px)'` and the three exact ranges; `scopeRank` orders the output
  `'' < DOWN < phone < tablet < desktop`. `applyTo` (`auto` | `this` | `down` | `all`) and `POSITIONAL_PROPS` decide where `setProp` writes
  (`scopeFor`); `putTweak` also removes narrower overrides at the previewed width, `findTweak` reads the winning layer, `peelTweak` (the ×
  button, `resetProps`) removes it, `tweakKind` colours the field border (`data-src` = all / down / this). `useAtAllSizes` promotes position
  values. Text styles, the type section and All CSS use the same helpers. `window.__editor.anchorsEnabled = false` is a testing handle that
  keys tweaks the old way. The chosen `applyTo` is remembered per browser in `localStorage` (`ct907-editor-applyto`), not in the draft.
- **Unused anchors in the HTML.** `unusedAnchors()` lists `[data-ed]` elements of the page (not the preview-only `data-ed-added`) that no rule,
  text edit, picture swap or hand-written CSS outside the managed block refers to (`anchorReferenced`, a substring match, because a descendant
  selector can start with an anchor). The health section offers **Remove N unused anchors**, which queues the ids in `state.unanchored` (in
  history, the draft and `summary().count`, but only the ids still unreferenced: `pendingUnanchor`). `buildNewSource` takes ` data-ed="id"` out
  as its last step, once the new block is in, and skips an id that something refers to again (`unanchorKept`); a count other than one is reported
  (`unanchorFailed`). The preview itself is left alone.
- **Text editing.** `isTextual` allows `SPAN STRONG EM B I BR A` at every depth (`INLINE_OK`), and `sanitize` keeps a link with all its attributes
  except the editor's own (`EDITOR_ATTR`). A link was not allowed before, so a paragraph with one (the Personal Projects blurb, the Quick answers)
  could not be retyped. A double-click on a link or a bold word inside a paragraph edits the paragraph. Anything that holds another element
  (an icon, an image) is still not text-editable: `sanitize` would flatten it.

## Grid length (homepage): body follows its content

- The grid (`body::before`) and the grain (`body::after`) are `inset: 0` on `body`, so the grid ends where `body` ends. The editor used to fix `body { height }` per
  breakpoint; those numbers went stale whenever a section was added (the embeds and Quick answers), and by 2026-11 the grid stopped 3,000-5,000px short of the footer on
  desktop and 130-720px short on tablet and phone. **The three fixed `body { height }` rules were removed** and `body` now follows its content.
- **The footer's `translate` is the one thing the flow doesn't see.** It moves the footer visually (desktop 13.45rem down, tablet about .86rem down, phone about .4rem up)
  without moving the layout, so `body` carries `padding-bottom` for that overhang plus 2rem of grid below the footer: 15.5rem from 1100px, 3rem for 721-1099px, 2rem on phones
  (in the base CSS right after the `body` rule). **If the footer's translate changes in the editor block, change that padding by the same amount.** Checked: the grid ends 31-57px
  below the footer at 390, 600, 720, 721, 820, 1099, 1100, 1280, 1440, 1920 and 2400px, and `portfolio/index.html` already reached its footer at every width.
- This supersedes the notes below about tuning `body { height }` (the embeds' "Coupling to the editor block", "Page length", and the Quick answers check): adding, removing or
  resizing a section no longer needs a height change. The editor's "Page length" control would write a fixed height again; don't use it unless you also want the grid cut off there.
- To check: at several widths, compare `document.body.getBoundingClientRect().height` with the footer's bottom (`footer.getBoundingClientRect().bottom + scrollY`); body should be
  a little taller, never shorter.

## Leaf shadows ("sticky shadows", homepage only)

- **What it is.** Three groups of leaf shadows (nearest sharpest, farthest largest and blurriest), each swaying a few pixels over 17-41 second cycles, partly hidden by a slowly
  changing cell (Voronoi) mask. Lives on `index.html` only (it is decor, like the embeds: not copied to `portfolio/`). Reviewed first as `experiments/sticky-shadows-mask/`
  (see `experiments/README.md`); the other two experiment pages are kept for reference. Picture: `assets/images/leaf-shadow.webp` (800px WebP with transparency, ~78KB).
- **How it works.** The script at the end of `index.html` (before the editor decor block) adds `<canvas id="shades">` to `body` itself, so the static markup (and the editor's
  position-keyed rules) never change. It bakes each group once (every leaf drawn at its own place, black silhouette, blurred, on a canvas the size of the screen plus a 150px margin),
  uploads it as a texture, and one fixed WebGL2 canvas, drawn at half resolution at `--shade-fps` (default **10**), moves each group a little (sway) and hides parts with the cell mask
  computed per pixel. Black at low alpha over the grid is a shadow (no blend mode). It sits at `z-index: -1` after `body::before` (the grid) and before `#fx` (the liquid layer), so it is
  above the grid and below everything else; the grain stays on top. It is never redrawn for scrolling (so it cannot lag behind the page), and takes no clicks.
- **Scrolling costs it nothing (added after a phone report).** (1) The canvas is `100lvh` tall (the *large* viewport), and the script measures the canvas (`viewW()` / `viewH()`), not the window: on a phone the address bar
  sliding away changes `innerHeight` and fires `resize` during every scroll, which used to re-bake all three blurred groups; now the canvas size does not change, so the script's size check sees nothing to do.
  (2) **Optional:** with `--shade-scroll-pause: 1` nothing is drawn while the page scrolls (a `scroll` listener pauses the loop; it resumes 200ms after the last scroll event, from where it was, with no jump), because the browser already keeps
  the finished fixed canvas in place. **It ships off (the shadows keep animating during a scroll): the pause was visible, and fix (1) is the one that removed the real cost.** The editor has a *Pause while the page scrolls* tick for weak phones. (3) Between frames a timer sleeps, so at 10 fps the page is woken about 10 times a second, not 60. Checked in headless Chromium at 390px: 3 bakes at load and none after
  five extra `resize` events, with the pause on, 0 draws during 1.5s of scrolling and 10 draws a second afterwards; with it off, about 10 a second throughout. **Still not measured on a real phone**; if it is still heavy, lower `--shade-fps`, then `RENDER`.
- **Every number is a token** on `:root` (`--shade-on`, `-fps`, `-strength`, `-cell`, `-hole`, `-mask`, `-soft`, `-mask-speed`, `-image`; per group `--shade-gN-size|blur|op|sway|speed|area|image`;
  per leaf slot `--shade-gN-lM-x|y|rot|scale`, with N = 1..3 groups and M = 1..4 slots; scale 0 = no leaf). x and y are % of the screen. The script re-reads them with
  `window.ct907Shadows.refresh()` (on load, resize, a theme or motion change, and whenever the editor calls it from `renderLive`), and re-bakes only the groups whose size, blur,
  image or leaves changed. Edit them in the editor (Page & background > Leaf shadows) or in the `:root` block; the editor keeps them out of its Design tokens list.
- **Strength ships at .65, not 1.** The homepage's lightest text colour is the link colour #565028: with all three groups overlapping and nothing masked, strength 1 darkens the page
  34% and that falls to 3.4:1; .65 is 24% darker and 4.6:1 (body text 5.5:1, labels 4.7:1). The editor shows this worst case live, against the page's own colours. Re-check it after
  changing text colours, a group's opacity or the number of groups.
- **Off when it should be.** Hidden in dark mode (a shadow on dark paper means nothing; the loop stops), for `prefers-contrast: more`, forced colours and print. Reduced motion (the toggle
  or the OS) draws one still frame (no sway, mask frozen); the editor's preview is always in that state, so judge motion on the real page.
- **The editor** (`shadowControls`, `showShadeHandles` in `editor/index.html`): sliders for every token, a contrast note, and **Place leaves on the page**, which injects numbered circles
  into the preview (`#__ed_shade`, on `<html>` so body paths are untouched; the editor's own pointer and key handlers skip it via `inShade`). Dragging writes the leaf's x and y tokens
  (rounded to .1%, for the previewed width range), rAF-coalesced. `#shades` is skipped in the editor's child lists like `#fx`.
- **Image rules.** A PNG/WebP with real transparency is used as it is (its alpha is the shadow); an opaque picture is keyed against its border colour, so a leaf on plain white or
  black also works (a textured background does not). The image must be same-origin (`getImageData`, and WebGL, refuse a tainted one). Every group uses `--shade-image` unless it sets its own.
- **Cell mask notes.** Values are blended with soft-minimum weights over a **5x5** cell search (a 3x3 search cut straight edges along cell boundaries when seeds were fading). Higher
  `--shade-soft` blends more and lowers the contrast of the pattern: raise `--shade-hole` or `--shade-mask` to compensate.
- **Not measured:** a real GPU or phone (the headless run is software rendering, so its frame rate means nothing), Firefox, Safari (no canvas blur before 18-ish: a cruder shrink-and-enlarge
  blur is the fallback). The shader costs 75 hash evaluations per pixel at half resolution; if a mid-range phone struggles, lower `--shade-fps` first, then the render scale (`RENDER`).
- **Phones.** A leaf at 100% is `max(.9 x min(width, height), 380px)` wide, so on a phone leaves are about screen-width. The editor writes each leaf's x, y, rotation and size and each group's size **for the previewed width range** by default
  (`SHADE_PER_SIZE`, `shadeScope`, `setShade` in `editor/index.html`: they use the same cascade as element tweaks, `''` all sizes < `DOWN` < Phone | Tablet | Desktop, honouring "Edits apply to"),
  so a phone can have fewer or smaller leaves than a desktop (size 0 drops a leaf). Everything else defaults to all sizes. The page needs nothing for this: it re-reads the computed tokens on
  every resize, and media-scoped values are just CSS. Rows show where their value comes from through `rangeField`'s optional `kind`. (An earlier version of this note said per-width worked; it
  did not until this was added.)

- **Performance (Dec 2026, from a PageSpeed desktop run of 59: TBT 2,750 ms, Speed Index 4.9 s).** The shader was the cause: PageSpeed's servers have no GPU, so WebGL runs in software, and the old
  fragment shader searched 25 cells per layer per pixel, 10 times a second (about 60 long tasks, 2.3 s of blocking in a software-rendered Chromium). Three changes, measured (median of 6 runs): **2,281 ms -> 260 ms**
  blocking, 60 -> 2 long tasks; with WebGL off entirely the same page is about 60 ms.
  (1) **The cell pattern is baked once into one shared tiling noise texture** (`NFS`, `bakeNoise`: 128px, 10 cells per tile, four time snapshots in the four colour channels, re-baked only when `--shade-soft` changes); each layer
  reads it at its own `--shade-area` offset (`uNz`) and cross-fades between snapshots (`uNP`), so the per-pixel cost is three lookups, not 75 cell searches. Assets are still one leaf image plus this one generated noise
  (no extra file). The tile repeats every 10 cells (`--shade-cell` x 10 px), which is visible only if `--shade-cell` is made very small.
  (2) **Software rendering draws one still frame.** `initGL` reads the renderer name (`WEBGL_debug_renderer_info`: SwiftShader, llvmpipe, software...) and `animated()` is false then; the first four animated frames are also
  timed (`gl.finish`) and a GPU slower than 22 ms a frame falls back to the still frame too. `ct907Shadows.mode()` says which ('animated', 'still (reduced motion | software rendering | GPU too slow)', 'off'), and
  `window.ct907ShadesForce = 'animate' | 'still'` set before the script overrides the choice (for testing). Chromium in the dev sandbox is software, so it shows the still frame by default.
  (3) **The canvas is capped at about 250,000 pixels** (`PIXELS`; a 1350x940 screen draws at 0.44, a 4K one at 0.17) and the leaf textures at 800px (`TEXMAX`), the textures are made one group per task, and the frosted-plate edge masks
  (`paintAll`) now read every plate before writing any (they forced a layout per plate, three times at load).
  What is left (about 200 ms in the sandbox) is one first-commit task that varies run to run (20-290 ms with identical settings); it is not the shader's drawing. Real GPUs are unaffected and still animate.

## Frosted glass and the title animation

- **Two toggles in one flex row (homepage and portfolio).** `.toggles` (absolute, top right) holds **Reduce Motion** then **Dark Mode**, both `.motion-toggle` plates (the class is kept; it
  styles the switch). Reduce Motion stays first so it is still first in the tab order. The row, not the button, is the positioned element, so the editor's saved `translate` for the
  old single button now sits on `.toggles` (and the Merriweather font on `.toggles > button`). **Dark Mode** is `aria-pressed` when dark. The choice is saved under `ct907-theme`
  (`light`/`dark`; the motion toggle uses `ct907-motion`, same idea: shared between the two pages); until the visitor has chosen, the theme follows the OS. The head script owns
  it: `window.ct907SetTheme(mode, remember)` sets `<html data-theme>` and `data-theme-chosen` (which stops an OS change overriding a choice) and rewrites the two `theme-color`
  meta tags, which otherwise follow the OS only. The button watches `data-theme` (MutationObserver), so it also reflects an OS change and the page editor's Light/Dark preview.
- **Link pills (`.arrow-link`) have no arrow any more, and are framed like the grid is printed.** The orange arrow (an `::before` mask) was removed on the homepage and
  the portfolio, so each label starts where the arrow was. The frame is two 1px rings: the border is the cyan plate (`--btn-ink-c`), and `::after` is the magenta plate
  (`--btn-ink-m`) registered 1px above it with `mix-blend-mode: multiply`, so the top and bottom split into a magenta line over a cyan one and the sides overlap into
  blue, exactly as the grid does. The multiply stays inside the plate (`.glass` forms its own stacking context). The inks sit between the grid's shipped pale inks and the
  full-strength reference. Increased contrast, forced colours and print get one solid `--rule` ring instead. The class keeps its old name because the editor's saved tweaks
  are keyed on `a.glass.arrow-link`. A plate with a border keeps a crisp edge (the soft-edge script skips it), which is what makes the frame show.
- **Hero links are one pill that grows into a phrase (homepage).** At rest each pill is orange (`--fill: var(--glass-hover)`, the button token). On hover or keyboard focus it
  extends to take in the words after it ("Design" becomes "Design by day,", normal word spacing) and the new part fades from the orange to off-white (a gradient on
  `.aside`); pressed, the whole pill turns blue (`--glass-press`); tablet and phone (`hover: none`) start in the open state. The words are a `<span class="aside">` **inside** the
  `<a>` (so pill, riso ring, click target and press colour are one element; the link's accessible name is "Design by day,"); at rest it is collapsed (`max-width: 0`) and
  it stretches to the pill's edge when open (negative margin and padding cover the pill's own padding). It is not a `.glass` plate on purpose, and the liquid cursor layer
  skips links inside `.arrows` (`pick()`), because its flat orange would pour over the gradient. `:root .arrows a.arrow-link:active` sets the blue so it works with the cursor
  effect running. The page editor sets `data-editing` on the preview's `<html>` so its preview shows the open state (the page CSS keys on it). The old tweaks that moved the
  sibling aside (`li:nth-child(n) > span.aside.glass { translate }`) were removed: they no longer match.
  Each row's open width (`--open`, set per `li:nth-child` just above that row's text width: 4.55 / 5.3 / 6.5em) is what spreads the growth over the whole .6s transition; a
  `max-width` far larger than the text finishes visibly early. **If you change an aside's words, re-measure it** (border-box width of the open span in em). Mid-transition the
  aside's rounded end sits a few px inside the pill's end (its padding and margin grow with the width), so a thin peach rim shows for a moment; the end state is clean.
- **Blur has two tokens.** `--blur` (4px) is for *clickable* plates (links and buttons) and `--blur-static` (24px) for
  every other frosted plate (headings, paragraphs, labels, the footer name…). One rule does it:
  `.glass:not(a, button) { --blur: var(--blur-static) }`, set on the plate itself so it also beats a `--blur`
  inherited from a section (`#ux-portfolio { --blur: 2px }` still sets the UX section's links). A per-element `--blur`
  from the editor (the **Frosted glass blur** field) still wins. 24 means 24 CSS px; Figma's "background blur 24" would be 12px here.
  The larger radius costs a little more scroll time in a software-rendered test (more slow frames, same median); the
  grain's overlay blend and the plates themselves are the bigger cost.
- **The CHRIS TAN title animates its weight** (`h1 { animation: weight 6s infinite }`, 300 ↔ 700, in `index.html`). An
  `!important` `font-weight` on the h1 beats any animation, so the editor's Weight control on the title (it writes
  `font-weight: N !important`) freezes it, as `font-weight: 600 !important` did until it was removed from the tweak block.
  The editor's preview always runs with motion reduced, so the animation is only seen on the real page.

## Personal projects (embeds) in "And Everything In Between" (`#personal-projects` in `index.html`)

- **What it is.** A freeform flex row of embeds under the "And Everything In Between." heading: `.projects > h3.label + p.projects-intro + .embeds > figure.embed*`. The blurb (`.projects-intro`) is there for readers and search engines: it names the projects and links the GitHub and Instagram profiles (`rel="me"`; GitHub is also in the JSON-LD `sameAs`). Keep it truthful and keep the two links when rewording. Each `.embed` is a
  **display viewport** (`.embed-view`: fixed size, clips what is inside, 1px ink border, a small hard drop shadow) with a small **caption**
  (`<figcaption class="embed-cap">`) pinned over its top-right corner. CSS is under "personal projects (embeds)" (after the in-between rules), script
  is the last IIFE at the bottom of `index.html`. Homepage only (not copied to `portfolio/`: it is content, not part of the design system).
- **Not "a webhook".** GitHub Pages has no server, so nothing can push to the page. It is pull-based instead: the embed list is plain HTML
  (so it works with no JS and in the editor), GitHub cards read GitHub's public API in the visitor's browser, Instagram posts load Instagram's own
  embed page. Auto-pulling the *latest* Instagram posts would need a token and a server or scheduled job (the Basic Display API is gone); selected
  posts by URL need neither.
- **One address per embed**: the `href` of the `.embed-card` link inside the viewport. `data-embed="github"` + a `github.com/owner/repo` link: the
  script tops the card up with language, stars, forks and last push (stars/forks hidden at 0; a description typed into the card wins, an empty one is
  filled from GitHub; the answer is cached 6h in `localStorage` as `ct907-gh:owner/repo` because unauthenticated calls are 60/hour/IP; any failure
  leaves the card as written). `data-embed="instagram"` + an `instagram.com/p/…`, `/reel/…` or `/tv/…` link: a lazy `<iframe>` on `…/embed/` is laid
  over the card and fades in on load (the card is the fallback, and what a profile link or any other URL stays). Anything else: a plain link card.
  Every card ends with a `.embed-meta` row (empty is fine): it carries the facts and the accent arrow.
- **Per-embed controls** are custom properties in the figure's `style=""`, all optional: `--w` / `--h` (viewport size in rem; defaults by
  `data-embed`: github 20x12; instagram 22 wide, and as high as its picture plus Instagram's own header and footer, see below), `--tilt` (deg), `--drop` (stagger above it, rem; ignored on phones), `--r` (corner radius), and for the
  caption `--cap-bg`, `--cap-ink`, `--cap-pin` (the dot), `--cap-tilt`. The caption's text is the figcaption's text.
- **Photo slot (GitHub and link cards).** `<img class="embed-photo">` is the **first child of `.embed-view`** (a sibling under the card, which stays the link and
  covers everything) and `data-photo="banner|full"` is on the `.embed`. *banner*: the photo across the top, `--photo-h` high (7.5rem), the card's text pushed
  below it (`padding-top: calc(var(--photo-h) + 1.1rem)`). *full*: the photo fills the viewport and the text sits at the bottom on a fade of `--paper`
  (description clamped to 2 lines). Either way the embed defaults to `--h: 19rem` (`.embed[data-photo]`, after the per-kind rules; an inline or tweaked `--h`
  wins). All the CSS is keyed on `data-photo`, not on `:has()`, so a photo without the attribute is just an unstyled picture. `.embed` is in the
  `--riso-photo` passthrough list next to `.portrait`, so photos follow the Photos riso switch (and the editor's
  per-picture opt-out). Instagram embeds take no photo (the post is the picture).
- **Script hooks for the editor.** The embed script is idempotent: `ct907Embeds(root)` hydrates the embeds in `root` and skips one already done (it
  remembers `kind|href` on the node; a changed link is done again after taking off what the old one added), and `ct907EmbedClean(root)` puts markup back as
  written. Everything the script adds is marked (`iframe[data-embed-live]`, `[data-filled]` for a description filled from GitHub, `[data-live]` on shown
  numbers) so that **the editor's `cleanClone` strips it**: a duplicate of a live embed saves clean markup, with no iframe and no GitHub text baked in.
  If you add something the script writes into an embed, mark it the same way and undo it in `clean`.
- **Instagram viewport height is computed, not guessed.** Instagram's embed is its header, the picture and its footer; the picture is as wide as the embed
  times its aspect ratio, and the header + footer are a **fixed ~220px that does not scale with the page's text size**. So
  `--h: calc(var(--w) * var(--ratio) + var(--chrome))`, with `--ratio` set per post (1.25 for a 4:5 portrait, 1 for a square, ~.68 for a landscape photo;
  measure it: load `https://www.instagram.com/p/CODE/embed/` at the embed's width and divide the picture's height by its width) and `--chrome: 220px`.
  If Instagram redesigns its embed, change `--chrome`. On tablets the two posts sit side by side at 21.5rem each (Instagram's embed copes down to ~300px).
- **What can be styled.** The viewport, caption and the GitHub/link card are our markup: fully stylable (the editor can select and restyle them like
  anything else). **Instagram's content is a cross-origin iframe**: from outside it can only be sized, clipped, tilted, shadowed or have a
  filter/blend/opacity applied; its header, picture, footer and typography are Instagram's. Its attribution is left visible on purpose.
- **Why not `.glass`.** The editor's tweak block has rules keyed by position that would catch them (`figure.glass:nth-child(n)`, `p.label.glass:nth-child(n)`,
  `li > a.glass > img`), and plates over pictures are invisible anyway. The caption is a `<figcaption>`, and the card text sets its own fonts and colours,
  because the editor's desktop `p` / `a` rules (Merriweather, `!important`) would otherwise reach them (they only reach the `<a>` itself, not its children).
  The "Personal Projects" heading is `h3.label` (as on `portfolio/`) with `text-shadow: none` so it gets no riso plates. `.embed` is in the
  reveal-on-scroll rules next to `.glass` and `.badge`.
- **Layout is deterministic per breakpoint on purpose.** The row's width is fixed in rem (desktop: the natural 57.5rem column; 721-1099px: `max-width:
  45rem`; phones: one column, `max-width: 22.5rem`), so wrapping is identical at every width within a breakpoint. The module's height in rem is then constant too, except for Instagram's
  ~220px of header and footer, which is pixels: the module (label, blurb and 4 embeds) is 124.6rem on phones at 390px, 71.5rem at 721px falling to 70.4rem at 1099px, and 71.0rem at 1100px falling to 64.5rem
  at 2400px. The blurb wraps by width on phones (the row is fixed in rem, the blurb is not), so phone widths other than 390 are a couple of rem loose. The editor's fixed `body { height }` is therefore tuned at the editor's own preset widths (390, 820, 1440) and is
  a little loose elsewhere: wider desktop screens get a few rem of extra grid under the footer; the footer stays on the grid down to 1100px.
- **Coupling to the editor block (hand-tuned, re-do if you change the module's height).** The editor shifts things with `translate`, which does not move
  what follows. So the editor block carries, per breakpoint, `.projects { translate }` (leaves 3.2rem under the section heading),
  `footer.wrap { translate }` (tablet and phone; 3.6rem between the module and the footer name; desktop 5.45rem, as it was originally) and
  `body { height }` (set so the footer sits against the end of the grid exactly as it did before the module: phone 285.29rem, tablet 217.20rem, desktop 234.20rem). **Adding, removing or
  resizing an embed changes the module's height, so change `body { height }` by the same amount** (the editor's "Page length" does this when you use it).
  On phones the grid already ended above the footer before the module existed; that was left as it was.
- **Editing embeds in the editor** (`editor/index.html`, "Embeds" block; user docs in `editor/README.md`). The panel's **Embed** section changes the link,
  caption, look (custom properties, per width), Instagram ratio and photo, and **Add embed** inserts a new one. It needed a new kind of edit: an
  **attribute edit** (`state.attrs`, `setAttr`, `applyAttrEdits`; see "Page editor: structural edits"). Link changes on a GitHub card also rewrite the card's name and
  description (text edits) from GitHub's API; a new embed is a `clone`-kind layer built by `embedHtml` from the same markup as the page, so **if you change an
  embed's markup in `index.html`, change `embedHtml` and `EI` (the icons) in the editor too**. Instagram posts report their own height to the page (a
  `MEASURE` message: `{type, details: {height}}`, content height incl. a 12px margin); the editor listens for it and derives `--ratio` as
  `(height + 12 + 2 - --chrome) / viewport width`, which reproduced the hand-measured .68 and 1.25 exactly. The editor only runs the checks that exist in the
  page: it will not add an embed on a page without `.embeds`.
- **Verified (2026-11-29, headless Chromium).** The two Instagram posts (a 4:5 carousel and a landscape photo) and the two GitHub cards (live data from
  GitHub's API) were loaded for real and screenshot at 390, 820 and 1440px: every Instagram footer fits its viewport, captions clear the "View profile"
  button, no horizontal overflow. The post-URL to iframe mapping was also tested for the URL shapes in the script. The editor's embed tools were driven
  end to end in a browser: re-linking a GitHub card, banner and full-bleed photos (new, swapped, removed, on a pushed card and on a new embed), adding all three
  kinds, Instagram fitting, duplicating live embeds, deleting, undo-everything; the file `buildNewSource` produced was then rendered and compared with the
  preview (same embeds, links, captions, names, photos, alt text and sizes). **Not measured** on a real GPU, in
  Firefox/Zen or Safari (clipping a rotated iframe with `overflow: hidden` and a radius is where Safari has had bugs: look there first). The GitHub card
  shows GitHub's own language label. Loading an iframe makes the visitor's browser talk to Instagram (Meta), which is also why it is lazy.

## Case-study pages (`portfolio/<project>/` and `portfolio/projects/`) — live: in the sitemap and linked from `/portfolio/`

- **Status: under review.** Eight project pages and a project selector, built from the Claude Design canvas "ct907 Case Studies — Riso Spot-Ink Adaptation"
  (claude.ai/artifact/ffe554f1-3092-471e-a4c7-ed9ac22359f1; its **Token-Review** artboard is the spec). They are in `sitemap.xml` (added 2026-12-01 after the owner's review) and the 16 project links on `/portfolio/` point at `/portfolio/<slug>/` (since 2026-12-02). The old addresses (`/nhb-games/` …) are small redirect stubs that now forward to `/portfolio/<slug>/` (canonical to the new page), so old links and search results land on the new pages.
- **Slugs are the old stub folder names** (so hello.ct907.com/<slug>/ and ct907.com/portfolio/<slug>/ pair up): `nhb-games`, `private-capital-management-website`
  (Mapletree), `research-gateway-design` (NLB), `aria-driverless-car-app`, `ai-interaction-design`, `ai-driver-interaction-surface`, `ai-driver-visual-language`,
  `ai-visual-identity`. Order (previous / next tiles) is the order listed here. Years: NHB 2023 - present, Mapletree and NLB 2022, the AI Driver series 2018 (selector: 2018 - 2021).
  `portfolio/projects/` is the "Browse Projects" selector (thumbnails are 2-8KB files in `assets/images/portfolio/thumbs/`, made from the page hero pictures).
- **Files.** The shared look is `assets/css/case-study.css`; `assets/js/case-study.js` only drives the carousels. Each page is standalone HTML with its own `<style>`:
  the project's palette `--proj-1` (hero, header) / `-2` / `-3` (section bands) / `-comp` (highlights, chips), `--proj-deep` (the logo's ink), `--proj-body` (its body face),
  `--nav-prev` / `--nav-next` (the neighbouring project's `--proj-2`), `--h1-phone`, then the page's one-off layout (classes like `.b12`, `.t7`: numbered in the
  order the design's one-offs appeared, one rule each, with an automatic phone size for large type and padding) and a few hand-written rules (NHB's pilot steps on phones,
  Mapletree's bento grids, NLB's phone hero order). The images are the files already in `assets/images/<slug>/` (the design's pictures are byte-identical to them).
  New project: copy the closest page, change the tokens, the font `<link>` and the content; reuse the component classes (`.hero`, `.band` + `.fill-*`, `.inner`, `.row`
  / `.col` / `.media`, `.glass` + `.tint-*`, `.card`, `.cards`, `.grid`, `.tile`, `.pill`, `.carousel`, `.colorbar`).
- **What was decided in the design (and built as drawn).** Light is the design: cream paper, pastel bands, frosted plates (65% tint, 24px blur; clickable ones 4px), the
  homepage's cyan + magenta ring on pills, a colour bar of the project's swatches at the foot of the hero, 1rem radii. h1 is Signika 700 uppercase, h2 Signika 400,
  **with no riso plate** (the Token-Review type row says so; the Main sheet's wording "misregistered headings" contradicts it; only Mapletree's "Design System" h2 carries
  the flat plates, as drawn). No graph-paper grid, no leaf shadows, no liquid effect, no Reduce Motion / Dark Mode buttons.
- **Pictures that belong together** use `.mosaic` (`--cols`, `.wide`; photos `.mosaic--photos`) or a `.carousel`; add `data-fit` to a carousel
  whose slides differ in height. `portfolio/nhb-games/` was re-checked against the old Readymag page's full-page screenshot (pilot screens per step, three result photos, the
  2024 / 2025 / 2026 slides, the Kai character mosaic and the guidelines carousel). Every image the old page used is already in `assets/images/nhb-games/` (the
  uploaded originals match them by id; the animated Kai images are already animated there), so none were added.
- **Mosaic on desktop, carousel on phones.** Wrap grouped pictures in `.carousel.mosaic-carousel` (the `.mosaic` element is the `[data-track]`) or, for captioned groups, `.shots-carousel`
  (`.shot-group` plates of `figure.shot-slide[data-slide]`, one caption per picture): the controls only show below 720px, where the track scrolls. A carousel's slides are its
  children or the `[data-slide]` elements inside it. In a real carousel (NHB's by-year one) each slide holds one picture and repeats its caption.
- **Decorative vs content pictures (the owner's system for every portfolio project page).** The owner says which pictures are *decorative* by uploading them separately (for NHB: the four cut-out Kai
  characters); **every other picture in `assets/images/<slug>/` is content** and belongs in a slide, mosaic or carousel. Decorative pictures are **pinned**: `img.pin` (`.pin--sticker` a cut-out with a soft
  drop shadow, `.pin--card` a tilted rounded card like the album cover on the homepage's Slow Food banner), `alt=""` and `aria-hidden`, placed **on top of a carousel** (first child of a `.pin-host` that wraps it) or
  **around a text section**, tilted a few degrees, hanging over a corner or edge. Never put a decorative picture in a slide. Position and rotate each pin in the page's own CSS (`.pin-x { top; right; width; rotate }`, smaller
  and with `.pin-host { margin }` room on phones so pins don't cover text or the arrows). The uploaded files are saved as `assets/images/<slug>/deco-*.webp`, cropped to the drawing and at most ~800px wide.
  NHB's pins: the Kai cheering and the sparrow-and-Kai pair on the by-year carousel, Kai puzzled and the pair with the map on the mascot carousel.
- **NLB (`research-gateway-design`)** has no decorative pictures. Its 24 pictures follow the old page: scope diagram; a 3-slide research carousel; the existing search picture; BookSG / MusicSG / PictureSG pictures inside the three "Disconnected Experience" cards (that block is its own full-bleed `fill-3` band, joined to the "Our Approach" band); the 1A Stories pictures (`.mosaic-carousel.mc-bleed`: side by side on desktop, a full-bleed 2-slide carousel on phones); a full-bleed templates mosaic (`.bleed-mosaic`: 3 CSS columns edge to edge on desktop, one column of full-width pictures on phones; no carousel); a 2-slide sidebar carousel; the four item pages as a mosaic on desktop / carousel on phones.
- **Carousel conventions (every project page).** Carousel pictures are preloaded by `case-study.js` when the carousel comes within ~900px of the viewport (no empty plate when advancing, even though the `<img>`s keep `loading="lazy"`); the arrows are the same inline SVG, mirrored with CSS (a text arrow glyph looked smaller on the left); on desktop a step's body text can sit under its pictures as a caption (NHB pilot: `.shot-caption`, with the card's `.step-text` hidden at that width and shown on phones).
- **NHB pilot steps** are an `ol.pilot-steps` of `li.card.step`: badge + title, text, then `.step-shots` (screens; two screens sit 4px apart). One column on phones, 2 x 2 from 720px. No carousel there. The two check-in screens had transparent margins that showed as a wide gap; they were trimmed to their drawing.
- **Phone type scale (owner's rule).** The smallest body text on phones is **15px** (it was 13px), and every other phone size was scaled by the same 15/13: `html { font-size: 18.46px }` on phones (rem sizes follow) and the `px` sizes in the phone block of `case-study.css` are already multiplied (body 17.3px, h2 34.6px, `--h1-phone` default 41.5px, NHB/NLB 46px). New phone font sizes: use rem or multiply px by 15/13. Section chips wrap onto the next row on phones (no sideways scroll), with roomier pills.
- **Mapletree (`private-capital-management-website`)** has no decorative pictures. Checked against the old page's screenshot: the bento holds the five page screens (homepage, fund detail, Who We Are, ESG, Private Funds); the 7 mobile screens are a `.mob-strip` mosaic (7 columns on desktop, carousel on phones); the 7 design-system screens (buttons, cards, general components, colours, image gallery, two typography sheets) are a `.ds-mosaic` (4 columns, carousel on phones). All 19 pictures in the folder are used.
- **The five AI / ARIA pages** (`ai-driver-interaction-surface`, `ai-driver-visual-language`, `ai-visual-identity`, `ai-interaction-design`, `aria-driverless-car-app`) were regrouped from the old pages' screenshots; none has decorative pictures, so every picture is content. New shared patterns in `case-study.css`: `.mosaic-carousel.bleed` (full-viewport-width mosaic, 4px gaps, square corners; a carousel on phones), `img.bleed-pic` (one full-bleed picture), and `.mosaic-carousel.fig` (mosaic of `<figure>` + `<figcaption>`, e.g. AI Interaction Design's "Source: ..." credits). AI-IS: roof = text + 2-picture bleed mosaic, patterns = 2x2, sketches = 3 columns bleed, windshield = 2-slide carousel. Visual Language: the 6 animated tiles are a 3-column bleed mosaic (only 2 animated files exist: GIF / animated WebP kept as they are). Visual Identity: final output = 1-column bleed mosaic. AI Interaction Design's "360 View" holds two Kuula 360 photo embeds (`.ku-embeds` / `.ku-embed` in `case-study.css`: two columns from 720px, stacked on phones, 520px / 420px tall, lazy-loaded; cross-origin, so only sizing and clipping can be styled). **Gaps:** ARIA is unchanged (its phone-screen pairs stay side by side on phones). Cache version is `?v=20261201t` on every page.
- **Editor support (checked 2026-12-01).** The editor opens, selects, tweaks, rebuilds and re-renders all nine pages (anchors, managed block in the page's own `<style>`, dark twins). Two things were made to work for them: (1) every `--d-*` twin in `case-study.css` is `var(--dark-x, formula)` so the editor's per-colour **Dark mode: Custom** row has an effect; (2) the body face is read through `--text` (`--text: var(--proj-body)` in `case-study.css`; rules use `var(--text)`), so the **Body font** control in Text styles works; `--proj-body` stays the project's own choice. Write new rules with `var(--text)`, not `var(--proj-body)`. Position-keyed selectors (`section:nth-child(2) > h2`) are anchored by the editor on first tweak, as on the homepage. Not covered: carousels run with the page's script in the preview (not tested for dragging a slide), and the editor's homepage-only sections (leaf shadows, riso sliders) are hidden here because the tokens don't exist.
- **One-colour palette in the editor.** On a case-study page the panel has a **Project colour** section: one colour field writes `--proj-1` and works out `--proj-2`, `--proj-3`, `--proj-comp` and `--proj-deep` as plain colours in the managed block (`projectPalette` in `editor/index.html`). The recipe was measured on all eight shipped palettes in OKLCH relative to `--proj-1`: `--proj-2` / `--proj-3` = same hue, lightness 40% / 72% of the way to white, chroma x .58 / x .27; `--proj-deep` = same hue, L .28 (+ the amount `--proj-1` is lighter than .78), chroma x .6; `--proj-comp` = L .91, C .04, hue +165deg. It reproduces the shipped palettes to within a few levels per channel (the complement's hue is the loosest: the hand-drawn pages used anything from 141 to 177 degrees, either side). Dark mode follows because the twins read `--proj-*`. The previous / next link boxes at the foot of a page are coloured by the NEIGHBOURING project's `--proj-2` (copied by hand into `--nav-prev` / `--nav-next`), so the section also has a tick, on by default, **Also update the link boxes on the neighbouring project pages**: `setNeighbourBoxes` writes the new `--proj-2` into `--nav-next` on the previous page and `--nav-prev` on the next page (read from this page's `.case-footer` links) as kept sessions (see "Changes on several pages"), only where that page defines the token (several boxes stay on `--bg` by design), debounced, and the × / un-ticking takes them off again. They are published with the rest in one pull request. If the design's recipe changes, change `projectPalette` and this line together.
- **Cache-busting.** The pages link `case-study.css?v=…` and `case-study.js?v=…` (the same value on every page): change it whenever either file changes, or visitors and reviewers keep the old stylesheet from their cache and see new markup unstyled.
- **Grain** is `body::after`, the paper-texture tile at 563px, **multiplied** at 10% (was 20%) (not the homepage's overlay at 8%: the design was drawn with multiply, and it costs
  nothing per frame). It sits at z-index 5, under the frosted plates (6), which is what lifts them off it.
- **Layout is content-box on purpose.** The design was drawn with the browser default, and its flex bases (`calc(50% - 8px)` cards, 320px cards …) only wrap the way
  it shows with padding added on top. Don't add a global `box-sizing: border-box` to `case-study.css`; the few things that need it say so.
- **Dark mode** is the homepage's rule: every light colour has a `--d-*` twin (`oklab(from … calc(var(--dk-a) - var(--dk-b) * l) a b)`), the page reads `--c-*`.
  The theme comes from the same head script as the homepage (saved `ct907-theme`, else the OS); these pages have no toggle of their own. A card that sets its own
  palette (the selector's) adds `.proj-scope` so its twins follow. Print and forced colours stay light. Contrast in dark was looked at, not measured.
- **Phones** follow the 390px artboards: 20px gutters, smaller type, rows stack, cards two to a row (a card with `--grow` takes the row), section chips wrap onto further rows. Known differences from the phone artboards: the chips strip stays where it sits on desktop (the artboard moves it under the hero), a few
  image groups keep the desktop order, Mapletree's dots-menu "Browse Projects" popover was not built (two small pills, as on the other pages), and the selector's
  three "Suggested" blurbs (a review note in the design, not content) were left out.
- **Differences between the artboards and the build that were deliberate.** The artboard HTML had 27 `style` attributes broken by a double-quoted font stack
  (`font-family: Nunito, "Segoe UI"…`), which dropped the rest of each declaration (so NHB's and Mapletree's desktop artboards render body text in the browser's serif);
  and AI Driver Interaction Design's artboard lost its face too (`font-family: Source Serif 4, …` unquoted is invalid CSS); the build uses the intended values and the project face. Previous / next tiles use the colours the artboards show (several "previous" tiles stay on `--bg`;
  the Token-Review rule "the destination's `--proj-2`" would colour them all: set `--nav-prev` / `--nav-next`). The Mapletree and NLB years follow the resume (2022),
  not the phone artboards (2021).
- **Not measured:** real phones, Firefox and Safari (relative colours need Chrome 119+, Safari 16.4+, Firefox 128+; older browsers get the light page), Lighthouse.
  Checked in headless Chromium: layouts against static renders of the artboards at 1440px and 390px (ARIA, AI Driver Visual Language and Interaction Design/Surfaces
  match the artboards' heights exactly at desktop), no horizontal overflow from 360 to 1440px, every carousel, every internal link and image, dark mode on NHB.

## Slow Food album pages (`slow-food-album/`, `slow-food-recipe-1/` … `4/`)

- **Live at the old Readymag paths** (since 2026-12-02): hand-built from the Readymag snapshots in `_tools/readymag-port/source/`, **not generated by `port.py`** (it does not list them in `PAGES`; don't add them, or a run would overwrite these files). In the sitemap, canonical to
  `ct907.com/slow-food-…/`, indexable. Their old unlisted addresses `/preview/slow-food-*/` are small redirect stubs to the live pages. The Readymag originals at `hello.ct907.com/slow-food-*` still exist outside this repo (consider redirecting them to the new pages).
- **Files.** Shared look `assets/css/slow-food.css`; album-only `assets/css/slow-food-album.css`, course pages `assets/css/slow-food-recipe.css`. **The three links carry a `?v=…` cache version (same on all five pages): bump it whenever any of the files change.** Own fonts (Young Serif, Karla), outside the homepage typography rule.
- **Motion.** `<html data-motion="full|reduced">` is set by a tiny head script (saved choice in `ct907-motion`, shared with the homepage; **the default is always `full`: the device's Reduce Motion setting is deliberately not copied**, because it kept the videos paused). The Reduce motion button in the top bar flips it. Videos, reveal-on-scroll, the arrow's pulse, the scroll-in header and toolbar and the album's scroll animations all key off it.
- **Loading screen** (`#sf-loader`, script at the end of each page): holds the page until the hero video is buffered, then fades out and plays it from 0. It fails open (10s cap, video error, Data Saver, no JS). If the browser refuses autoplay (Data Saver, low-power modes, Opera's autoplay blocking), the pause button shows Play and the first tap elsewhere starts the video.
- **Search and AI listing.** The five pages are in `sitemap.xml`, canonical to `ct907.com`, and carry JSON-LD (`WebPage` + `BreadcrumbList`; the album page also the full `MusicAlbum` with its 17 tracks, the course pages a `MusicRecording` list). Each block spells out the artist, site and album in place, because search engines don't resolve `@id` references between separate pages. **Do not mark the course pages up as `Recipe`**: the recipes are jokes ("14 tbsp salt, no actually 18 tbsp"), and rich results would present them as real ones. The old unlisted copies under `preview/` of the portfolio and case studies were deleted on 2026-12-02 (only the five `preview/slow-food-*` redirect stubs remain).
- **Course nav.** Desktop: the Course 1-4 links open a card (picture, title, tracks) on hover, focus or tap; phones: a menu panel like the original. Dish and album-cover stickers are small files `dish-N-pin.webp`, `cover-sticker.webp`, `course-N-card.webp`.

## Site structure

- `index.html` (homepage), `portfolio/index.html`, the case-study pages and the **Slow Food album pages** (`slow-food-album/`, `slow-food-recipe-1/` … `4/`, live since 2026-12-02, see "Slow Food album pages") are real pages.
  Every other folder besides `assets/` and `editor/` (`ai-*`, `nhb-games/`, …) is a ~400-byte redirect stub to `/portfolio/<name>/`. **The Readymag migration is complete** (all 15 pages of the Readymag project now live in this repo; `welcome` became the homepage), so
  hello.ct907.com can be switched off. Apply the typography rule above to any real page added to this repo. To add a page at an old address, replace its stub with the real page (keep the same folder name, so old links keep working).
- **`portfolio/index.html`** was migrated from the Readymag page `hello.ct907.com/portfolio` (the CHRIS TAN landing page
  with the project list and contact details) and then restyled to **look like the homepage**. It is a standalone file with
  its own inline CSS. The editor can edit it too: pick it in the **Page** drop-down (tweaks go into a managed block like on the homepage).
  - **It copies the homepage's design system, it does not share it.** From `index.html`, with the homepage's *live* values:
    the `:root` tokens (palette and warm `--ink` #3c341e, the pale grid `--ink-c` #e6fbff / `--ink-m` #fbf6fa at `--cell` 2rem, `--grain` .2 at 800px, blur 8px / 2px, the Overprint riso tokens, the ink-bleed and photo-riso tokens), the fluid
    root font size and `--pad`, the grid + grain layers, `.glass` plates and their soft edges, the riso heading plates, the
    animated h1 weight, `.arrow-link`, `.label`, the decor shapes, the live photo-riso filter (`#riso-photo` and its script, on the portrait), the footer, the reduce-motion toggle, reveal-on-scroll, the hover
    and press tints and the contrast / print / forced-colours fallbacks. **If you change any of those in `index.html`,
    change the copy in `portfolio/index.html` too.** (Pulling them into shared files under `assets/` would remove the
    duplication, but it means refactoring `index.html`, which the editor reads and writes; not done.)
  - **Not copied:** the liquid cursor effect (the lens that follows the pointer and the poured hover tint) — hover and press
    use the plain CSS tints the homepage itself falls back to on touch — and the editor's per-element `translate` nudges.
    From 1100px the editor's live *values* are reproduced as plain rules in the "desktop values" block (per-heading plate
    offsets, the sub-headline in the body face at 2.449rem / weight 300, the warm text colours `p` #4a4422, `a` #565028 and
    `.label` #554f27, 2px blur on link plates). **When the homepage's editor tweaks change, re-sync both the tokens and that
    block** (compare computed values on both pages: the tokens should match exactly; only `--accent-text`, now unused (it was for the
    orange "welcome" line, removed with the casual greeting), and the phone body font below should differ).
  - Riso plates apply to `h1`, `h2` and `.lede` only. Labels (the "At a glance" kicker, and `.label` plates like the homepage's, which no element on this page uses now) deliberately get no riso plates; labels never do.
  - Fonts follow the standing rule through the same `--display` / `--text` tokens, but here **Merriweather is the `--text`
    token itself from 1100px up** (`@media (min-width: 1100px) { :root { --text: "Merriweather", … } }`), with its own
    `<link media="(min-width: 1100px)">`. So there are no per-element Merriweather rules to maintain. **The homepage currently
    differs on phones and tablets**: its editor tweaks set `--text` to Merriweather at every width (the Body font control), so
    there it is Merriweather below 1100px where the rule above says Lora. The portfolio follows the rule; making them match
    means loading the Merriweather `<link>` at all widths and setting `--text` to it unconditionally.
  - Orange text would use `--accent-text` (#c2370f, 4.7:1 on `--bg`) because the accent #ff6546 is only 2.5:1; the accent stays
    for arrows and shapes. Nothing uses it today. Keep any text at 4.5:1 or better.
  - Layout: the hero is a two-column grid (text stack | tilted portrait) that stacks at **960px**, not the homepage's 720px:
    beside the portrait the title wraps on a tablet. The toggle shares the homepage's `ct907-motion` key, so a visitor's
    choice carries over between the two pages.
  - The portrait is `assets/images/chris-tan-profile.webp` (696×600, the same crop Readymag used). The decor shapes are the
    homepage's `riso-shapes-deco-copy-4` / `-copy-2` images, shown above the two headings at **every width** (the homepage dropped
    its grey `.badge` squares): faded to 40% at desktop, full strength and about 4.8rem / 6rem wide on tablets and phones. The hero
    sub-headline has no caret any more, as on the homepage.
  - **Section markers, type scale and leaf shadows match the homepage.** Each of the seven sections has an in-flow `img.section-mark` above its h2 (left-aligned, cycling the three shape sets, 40% at desktop; same CSS as the homepage, net height zero). A "homepage type scale" block at the end of the stylesheet sets h1, the sub-headline, body paragraphs, bullets, links and labels to the homepage's rem sizes at phone, tablet and desktop (h2 already matched); the body *face* still follows the Lora/Merriweather rule. **The leaf shadows are copied from the homepage** (tokens in `:root`, the canvas CSS, the whole script at the end of `<body>`) with the homepage's live positions per width (its editor block's `--shade-*` overrides) and `--shade-strength: .35`, half the homepage's `.7`. If the homepage's leaf positions change in the editor, copy them here (compare `--shade-g*-l*-x/-y` at 390 / 820 / 1440px). Headless Chromium has no WebGL here, so the shadows themselves have not been seen on this page.
  - **The two toggles are the homepage's size**: `#motion-toggle, #theme-toggle { font-size: .7143rem !important }` and, on phones, heights of 1.7143rem / 1.6429rem (the homepage's editor tweaks). Without them the phone rule (16px on every button) made the row 81% of the screen width. On desktop the homepage also nudges the row with a `translate` (not copied: the portfolio keeps the row at the top right).
  - The page content (hero, Experience, In more detail, How I work, Skills and platforms, Publications, Education, Contact) is the portfolio part of
    the SEO copy deck; see **SEO copy** below. The old "Design Work" list was folded into the three roles under Experience (same eight links).
  - The footer adds a "Home" link (the Readymag page had no way back); Instagram, Linktree and Email are the homepage's.
  - The eight project links (16 anchors) point straight at `/portfolio/<slug>/` (they used to be `/nhb-games/` … through the redirect stubs).

## SEO copy (homepage and portfolio)

- **Source.** The copy, page tags and structured data were applied from the "ct907.com SEO & GEO Copy Deck" (a Claude Docs document, claude.ai/artifact/GkVD1xwENvR4ZveAuVsrUB).
  Its decisions still hold: **two pages, two voices, two names.** The homepage is casual and says *Chris Tan* (singer-songwriter and UX designer);
  `/portfolio/` is corporate, for hiring, and says *Tan Guan Yi (Chris)*. Don't use the casual tagline ("Design by day, music by night") or the greeting on the portfolio.
  The resume is canon for dates and titles. Genre is always **"chill singer-songwriter pop"** (not "indie-pop"). The site shows **no year count** ("UX designer since
  January 2022", never "3+ years"). The 64–70% completion-rate figure stays off the site. NLB Research Gateway and Mapletree PCM are both **2022** (WPH Digital client work).
- **Not built yet** (parked in the deck): `/portfolio/resume`. **`llms.txt`** exists at the root (a summary and the key pages for AI tools, in the deck's rules: two names, "chill singer-songwriter pop", no year counts); keep it in step when pages are added, renamed or re-described. The Slow Food pages are live at `/slow-food-album/` (and `/slow-food-recipe-N/`, the old Readymag paths, so old links keep working); the homepage banner and the
  MusicAlbum `url` in the JSON-LD point at `ct907.com/slow-food-album/`.
- **Homepage structure.** Order is now: hero, one intro line (`.intro`), **music** (H2 "By night: singer-songwriter music from Singapore", an intro line, the **earlier releases** in one framed component `.earlier-grid` (four covers + caption), then the **Slow Food banner**, then the Links pill; see "Buttons, the left edge and the Slow Food banner"), **design** (H2 "By day: UX design for
  Singapore government services" + the "Tan Guan Yi (Chris)" line `.aka`), "And Everything In Between." with the Personal Projects blurb and embeds (the photo strip was removed), then **Quick answers** (`dl.qa`, written to be quoted by AI tools).
  Alt text on the album covers says what the picture shows. JSON-LD is one `@graph`: WebSite, Person
  (`#chris`), MusicAlbum (`#album`, all 17 tracks, run-together titles also carry `alternateName`). Keep it in step with the visible copy.
- **The homepage layout is position-keyed, and the editor owns its numbers.** The editor block nudges elements with `translate` (which doesn't move the flow), pins the three decor shapes
  (`.ed-deco-*`) at fixed offsets and fixes `body { height }` per breakpoint, and the owner re-tunes these in the editor, so don't hand-retune them for unrelated content (an earlier hand-retune for
  the old photo strip was dropped when the editor re-placed everything). What the SEO work added to the base CSS: section gaps as flow margins (`#ux-portfolio`, `#in-between`, `#quick-answers`,
  `.intro-wrap`, next to `.qa`), `p.aka.glass` following `ul.links`' nudge. **Quick answers is the last section, after the Personal
  Projects module**, so after any change to what is above it, check at 1280, 900 and 390px that (1) `body { height }` still covers Quick answers and the footer (past it, the page is plain beige without
  the grid and grain; the original design has the body end 176px below the footer's top on desktop, 73px below on tablet and 53px *above* it on phones) and (2) the footer offset leaves it clear of
  Quick answers (it overlapped on phones once). Don't reuse `ul.links`, `.pill`, `.label`, `div.copy` or `p.small` for new elements (the nudges match them).
- **Section markers.** The three shape rows (`img.section-mark`) are in-flow images directly above the h2 of the music and design sections (left) and "And Everything In Between" (`.section-mark-center`, centred); they replaced the free-floating `ed-deco` images. Height 1.2rem (half the original 2.4rem, at every width); net flow height is zero (negative top margin), and each carries its heading's `translate` per breakpoint in the editor block (`#music-projects > .section-mark` etc.), so it stays right above it: **when a heading's nudge changes, change its marker's too**. Faded to 40% from 1100px. The album-cover `ed-deco` image is still a decor layer.
- **Portfolio details.** "At a glance" is a filled container (`.copy.glance-box`: ink-tinted fill, rule border, own edge, no plate). Each project pill carries a small tilted square sticker of the project's hero picture at its right end (`img.pill-thumb`, the 148x92 / 264x128 files in `assets/images/portfolio/thumbs/`, `alt=""`).
- **Portfolio structure.** Hero (H1, `.lede` sub-headline set smaller than the homepage's, "Also known as Chris Tan", At a glance with three bullets), then **Experience straight after the hero**
  (H2 "Experience", newest role first), then the other sections in the deck's order. Each role is an `<article>`
  whose **H2 carries title and employer; the dates are an eyebrow (`p.kicker.eyebrow`) above it** (siblings of the Experience H2, not children: demoting them to H3 would drop their riso plates, which only h1, h2 and `.lede` get); the summary is always visible, the bullets sit in a native `<details>` so the full text stays in the page source. The email is a button
  ("Email me"), never printed as text.

## Buttons, the left edge and the Slow Food banner (both pages)

- **Button states.** Every clickable plate (`a.glass`, `button.glass`: the pills, the footer links, the motion toggle) **rests orange** (`--btn-rest`, #FF8103 at 20%) and turns
  **off-white on hover and keyboard focus** (`--btn-hover` = `--btn-hover-rgb` at `--btn-hover-a`: white at .9 in light, a soft light glow at .16 in dark, solid in increased contrast),
  and blue while pressed. With the liquid cursor effect running (`html.fx`) the plate itself goes see-through on hover and the liquid layer pours the off-white from behind it
  (`hoverCol()` in the script reads the same two tokens, per theme). `--glass-hover` is still the old orange and only the embed cards use it. Touch screens have no hover, so they show the
  orange rest state. Links that are *not* `.glass` (the cover tiles, text links in a paragraph) are not buttons and have no plate.
- **Phones (up to 720px): button text is 16px**, set on `.arrow-link`, `.pill`, `footer nav a` and `.motion-toggle`, and stacked or wrapped buttons are `--btn-gap` (.8rem, about 11px) apart.
  The list margins collapse, so each button carries the whole gap. The hand-set `font-size` and vertical `translate` rules the editor wrote for the hero pills were changed to match
  (they are `!important`, so a base rule can't beat them): if the editor writes new sizes for a button on phones, they win over this.
- **One left edge.** Frosted plates are nearly invisible, so the eye lines up what is drawn on them. A plate hangs out into the margin by its own padding
  (`margin-left: calc(var(--gx, .5em) * -1)`, the rule next to "one left edge" in the base CSS; scope: the hero, the intro line and every `section.block` that is not centred), so the first
  letter of every heading and paragraph starts exactly on the column's left edge; pills (`.arrow-link`, `.pill`) and framed components (`.earlier-grid`, `.banner`, the embeds) draw
  their own edge and sit on it. Measured at 1280, 900 and 390px: every left-aligned element starts on the same pixel (134, 49.5, 21.4). **The editor's hand-set x offsets on these
  elements (`translate: Xrem …`) were set to 0**; don't re-add x nudges to left-aligned elements, they break the line. On `portfolio/` the same rule applies and bullets are drawn by
  `.plain li::before` so the bullet itself sits on the edge. Anything new that is left-aligned should be a `.glass` plate in one of those scopes, or draw its own edge.
- **Music section** (`#music-projects`): no editor nudges any more, it flows (the old release card, its `ul.tiles` / `p.earlier` rules and the `.cta` row are gone, with their editor rules and
  dark twins). The spacing to the design section below it is a flow margin on `#ux-portfolio` per breakpoint, and the decor shapes, `footer.wrap` and `body { height }` were re-derived by
  measuring against the layout before the change (each decor shape keeps its offset from its own heading; the body keeps its relation to the footer). Re-measure after any change in height.
  "(With You)" is not part of the title "Midnight Calling" and was removed everywhere.
- **The Slow Food banner** (`article.banner`) is a call to action for the album site (`ct907.com/slow-food-album/`), not a player. The video is on top and the text on a solid panel below (see "Banner layout"). Primary pill "See all 17 tracks", secondary "Listen on Spotify".
  It is dark in both themes (the video is), so its pills are recoloured (`.banner .arrow-link`, with `.glass` in the selector so it beats the liquid-mode hover rule) and its text colours are
  `!important` to beat the editor's desktop `p` / `a` colours. Other looks to try (the CSS is one block, `.banner`): a **split** banner (video as a tilted riso-framed window beside a solid
  panel), a **ticket/film-strip** card (video in a perforated strip with a "now showing" caption), or a **poster-first** banner (the still poster with a play button that loads the video on tap).
- **The video** is `assets/video/slow-food-banner.mp4` (1280x720, 8s loop, no audio track, about 750 KB, `+faststart`) with `assets/images/slow-food-banner-poster.webp` (its first frame). To
  replace it: `ffmpeg -i in.mp4 -an -vf "scale=1280:720,format=yuv420p" -c:v libx264 -preset slow -crf 27 -movflags +faststart assets/video/slow-food-banner.mp4` and a first-frame poster. The
  `<video>` has `preload="none"`, `muted loop playsinline`, `aria-hidden` (decorative: the text says everything). The last script on the page starts it only while the banner is at least 25% in view,
  pauses it when it leaves, when the tab is hidden, for reduced motion (the motion toggle or the OS setting) and for data saver, and the round button (`.banner-pause`, hidden without JS) lets the
  visitor override all of that (needed for WCAG 2.2.2: moving content longer than 5 seconds must be pausable). Checked in headless Chromium: it starts on scroll, the button pauses and
  resumes, it stops off screen. Not checked on a real phone or in Safari (autoplay rules differ; muted + playsinline is what they need).
- **Don't key editor tweaks on state classes, and `translate` can't reorder.** The editor once saved the banner's nudge as `article.banner.is-paused` (a class my script toggles with the video), so the nudge vanished on the live page while the video played and the banner dropped onto the earlier-releases grid it had been dragged past, hiding it. The paused state is now the attribute `[data-paused]` (the editor keys on classes and `data-ed` anchors, not on this), and the banner now comes **before** the earlier releases in the markup: to swap two blocks, swap them in the HTML, never with opposite `translate`s. Check a change like this with the video playing *and* with reduced motion.

## Earlier-releases grid, the UX banner and non-swipeable carousels

- **Earlier releases (homepage).** `.tiles` is 4 covers in a row; on phones (<= 720px) it is **3 columns** (4 covers = 3 + 1, each cover a third wider). From 1100px the component is **as wide as the Slow Food banner above it** (the editor's desktop rule for `[data-ed="earlier-grid-p1nk"]` is `width: 100%`, `height: auto`) and the four covers share that width (flexible, about 264px at 1440px). Tablet (721-1099px) keeps its editor width (about the banner's width).
- **Banner layout (both banners): a clean cut.** The picture or video is on top (`.banner-media`, 21:9 on desktop and tablet, 16:9 on phones) and the text sits on a solid dark panel below it (`.banner-body`, 1.2rem 1.5rem padding). There is no gradient or scrim and nothing is laid over the picture. The pause button stays on the video's bottom-right corner. (An earlier version put the text on a bottom-up gradient over the picture; it was dropped.)
- **UX banner (homepage).** The two buttons of the design section ("View my UX portfolio", "Send me an Email") are inside `article.banner.banner--ux`, the same card as the Slow Food banner with the hero picture of the
  NHB gamification case study (`assets/images/nhb-games/ima-f47b136b-1a2285.webp`) instead of the video. It is the third child of `.ux` and spans both columns (`grid-column: 1 / -1`), so it moves with `.ux`.
  `ul.links` and its editor rules (nudges, font sizes, the two `data-ed` anchors) were removed; `p.aka`'s old `translate` nudges (which followed the links') were removed with them. The banner script only handles the first `.banner` (Slow Food), which is the one with a video.
- **Non-swipeable carousels (`portfolio/nhb-games/`).** `data-no-swipe` on a `[data-carousel]` makes its track `overflow-x: hidden; touch-action: pan-y` (only with `html.js`; in print it is a plain list), so a swipe, wheel or trackpad
  scroll does not move it; the buttons, dots and arrow keys still do (`case-study.js` calls `scrollTo` on the hidden track). All three carousels on that page have it; the other case studies still scroll by hand (the rule is in
  the shared `assets/css/case-study.css`, so add the attribute to any carousel that should be locked).

## Firefox: flicker with the title animation and the banner video (investigation, not yet confirmed)

- **Not reproduced.** The only browser in the dev sandbox is Chromium with no GPU; this needs real Firefox on real hardware. `tools/firefox-flicker-probe.js` is a console snippet (instructions at its top) that switches each suspect below off live while the video plays and shows dropped video frames and the page's frame rate. **Run it before changing anything**, then fix the box that cures it.
- **Suspects, strongest first.** (1) `body::after`, the grain, is `mix-blend-mode: overlay` at `z-index: 9999` over the **whole page, video included**; a blend over a hardware-decoded video surface makes the browser read the video back and re-composite the page every frame. (2) `h1 { animation: weight }` animates `font-weight`, which can't run on the compositor: every frame re-lays out and re-rasterises the text (a variable font, so each weight is new glyphs) plus its two riso plates (`mix-blend-mode`, a mask and a blur) and the soft-edge masks, i.e. constant repaint of the top of the page. (3) The banner's `.glass` buttons have `backdrop-filter: blur(8px)` sitting directly on the video. (4) `.banner` clips the video with `border-radius` + `overflow: hidden` (a rounded clip over video is a known Firefox weak spot; the video is already inside an isolated parent). (5) Less likely: the `#fx` liquid layer, the multiply grid layer, reveal animations, the riso photo filter.
- **Generic advice that does not apply.** `will-change` / `translateZ` on the animated title does nothing for a `font-weight` animation (only transform and opacity can be compositor-animated); on the video it is cheap to try (it is a box in the probe) but the video already has its own surface and the problem is what is blended over it.
- **Likely fixes once the probe says which.** Grain: draw it with normal blending (black pixels with alpha, which CLAUDE.md notes is equivalent to multiply and free) instead of overlay. Title: cross-fade a light and a bold copy with opacity, or only run the animation while the video is off screen. Banner buttons: drop the blur (their fills are already nearly solid). Video: a second WebM source in case it is the H.264 decode path.

## Slow Food recipe pages: expandable song toolbar

- `assets/js/slow-food-jump.js` (loaded by all four recipe pages, CSS at the end of `slow-food-recipe.css`; bump both `?v=` values together) turns the bottom `nav.jump` into a widget. Without JS it is the plain row of links.
- **Desktop:** the bar is unchanged plus an **All songs** button; it opens a panel (all 12 songs by course, read from the top nav `.navwrap .nv`), **Back** closes it. **Phones (<= 900px):** the bar is one **Jump To Lyrics** button; it opens a vertical stack of this course's songs with their stickers (copied from the bar's links) with a close button and an **All songs, other recipes** button; the all-songs view has **Back** to the stack.
- **Current song:** a scroll check marks the lyrics block that passed 40% of the screen with `.on` on its bar pill and stack pill (`--tb` darkened 28% with a cream ring: brown or green by the page's theme). Escape, an outside click, picking a song or the bar sliding away closes the panel.

## Favicon

- A bitmap "CT" in Signika Bold (#3c341e on the cream #f2eeea): `favicon.ico` (16/32/48) at the root, `assets/images/favicon-32.png`, `assets/images/apple-touch-icon.png` (180px). Linked from every real page and stub in `<head>` (not the editor or experiments). Made by rendering the text in headless Chromium with the Signika font file; to change it, re-render and replace the three files.
- **Slow Food pages have their own icon**: the square crop of the "slow food." wordmark picture (`slow-food-favicon.ico`, `assets/images/slow-food-favicon-32.png`, `assets/images/slow-food-apple-touch-icon.png`), linked from `slow-food-album/` and `slow-food-recipe-1..4/` instead of the CT one.

## Accessibility audit (2026-12-18)

- An axe-core run (WCAG 2.0-2.2 A/AA + best practices) on all 16 pages, light and dark, 1440 and 390px, now reports **no violations**. It does not cover contrast over the grain, leaf shadows or frosted plates, keyboard use of the recipe toolbar and course nav, screen readers, 200% zoom or text spacing: check those by hand.
- Carousel dots are 24x24px buttons that draw an 8px dot inside (`.dot-btn::before`). `case-study.js` gives a track `tabindex="0"` (with a group label) whenever it scrolls sideways, and re-checks on resize and image load.
- Each page has one banner landmark: the hero wrapper is the `<header>` (`.b1` on Mapletree, `.rh` on recipes, `.hero` on the album) and the inner bar (`.topbar`, `.case-header`) is a `div` there. Recipe pages 3 and 4 have a visually hidden `h2.vh` with the course title before the song `h3`s.

- **Manual pass (2026-12-21).** Keyboard, focus rings, 320px reflow, WCAG text spacing and measured text contrast over the grain, leaf shadows and plates were checked in headless Chromium. Fixes from it: a **skip link** (`.skip`, `#main`) on the homepage and portfolio, the **full-photo embed cards** (`.embed[data-photo="full"]`) use the ink colour for the source label and a denser fade (the muted tone was ~2.5:1 over the photo in dark mode) and clamp the description at 3 lines, and the recipe toolbar **moves focus into its panel when it opens** (so Tab order follows what opened). Not tested: screen readers, real phones, true browser zoom, Safari and Firefox, and text over the Slow Food photos and videos (headless Chromium cannot play the H.264 video, so contrast there needs a real browser).
