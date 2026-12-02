# Page editor

A visual editor for the homepage. Open it, push things around on the page, and it turns what you did
into code and opens a pull request. There is nothing to install: it is a single static page.

**Open it at `https://ct907.com/editor/`** (once this folder is on `main` and GitHub Pages has deployed it).
It is not linked from the site and is marked `noindex`.

## One-time setup (about two minutes)

1. Create a **fine-grained personal access token**: <https://github.com/settings/personal-access-tokens/new>
   - **Repository access:** *Only select repositories* → `ct907/ct907-site`
   - **Permissions:** *Contents: Read and write* and *Pull requests: Read and write*
   - Give it a short expiry (30 days is plenty).
2. In the editor click **Settings**, paste the token, and tick **Remember on this device** if you want it kept
   (leave it unticked and you'll paste it each time).

The token is only ever sent to `api.github.com`. The page's Content-Security-Policy forbids any other destination,
and it is never written into the page.

## Using it

| Do this | To |
|---|---|
| **Page** drop-down in the top bar | Switch to another page of the site (see *Switching pages*) |
| **Colours** in the top bar | Preview the page in Light or Dark (Light is the default; dark is computed from the light colours, see *Dark mode*) |
| **Edits apply to** at the top of the panel | Choose which screen sizes the next edit is written for (see *Which sizes an edit applies to*) |
| **Tweak health** in the panel | Find tweaks that no longer fit the page, and anchor position-keyed ones (see *Stable anchors*) |
| Click an element | Select it (the label shows its name; the right-hand panel shows its settings) |
| Drag the element | Move it |
| Drag a handle | Resize it |
| Arrow keys (Shift = 10px) | Nudge the selection |
| Double-click text (or press Enter) | Retype it. Enter saves, Esc cancels. A paragraph with links or bold words in it is retyped whole, and its links and bold words are kept (double-click a link word and you edit its paragraph) |
| Alt + click | Pick the innermost element instead of the one that's already selected |
| Shift + click, Ctrl/Cmd + click | Select several elements: whatever you change in the panel then applies to all of them (see *Selecting several elements*) |
| **Duplicate** / **Delete** (buttons at the top of the panel, or Del) | Copy an element right after itself / delete any element from the page (see below) |
| Alt + ↑ ↓ ← → | Select parent / first child / previous / next sibling (or use the breadcrumb buttons) |
| Ctrl/Cmd + Z, Ctrl/Cmd + Shift + Z | Undo, redo |
| Drag the orange **⇅ push this & below** grip (or use **Move this & everything below** in the panel) | Move the element and everything under it together |
| **Page & background** in the panel (press Esc to deselect) | Grid, cyan, magenta and paper-grain opacity; frosted-glass blur; the riso style on headings (Classic / Overprint) and on pictures (live filter); page length |
| Select a picture (or a frame with one picture in it) and choose **Replace image…**, or drop an image file onto a picture | Swap a picture for your own file |
| **Text styles (whole page)** in the panel | Set the font, size, weight, spacing, case and colour of every heading, paragraph, link or label at once (see *Global text styles*) |
| **Add layers** in the panel | Add new text, a heading or an image *inside a box*, or floating *decoration* |
| Select a card in the **Personal Projects** row: the **Embed** section | Change its link, caption, look and photo, or add another embed (see *Embeds*) |
| The purple ✦ handle on a decorative layer, or the **Layers** list | Select a layer that sits behind the page content |
| **390 / 820 / 1280 / 1440 / 1920** or the Width box | Preview at that screen width |
| **Review & push** | See exactly what will be written (and uploaded), then open the pull request |

| **Bold** / **Italic** buttons in the **Type** section | Bold / italic: the selected words while you are editing text, otherwise the whole element |
| **Border** in the panel | Border thickness, colour, style, each side, corner radius |
| **All CSS** in the panel | Any CSS property the controls don't cover |

Every control is labelled in full (*Move horizontally*, *Letter spacing*, *Frosted glass blur* …) and each section has a large heading.
The panel has number fields for position, size, padding, margin and spacing; the **Type**, **Border**, **Shadow, filters & transform**
and **Layout** sections below; colour pickers for text and fill; opacity and the frosted-glass blur; an **All CSS** section; and a
**Design tokens** section for the site-wide values (`--ink-c`, `--ink-m`, `--grain`, `--paper`, …). Drag a field's label
sideways to scrub the number.

### Selecting several elements

**Ctrl/Cmd + click** adds an element to the selection, or takes it out again. **Shift + click** adds a run of like elements:
if the one you click is a sibling of the active element, everything between them; if it sits in a different sibling of the
same kind (a link in another list item), the same element in every sibling in between (so one Shift+click on the last link
selects all three links of a list). If they aren't alike it just adds that one. **Alt + click** goes back to picking one
innermost element. Esc deselects everything.

The panel shows the **active** element, the last one you picked (it is highlighted in the list at the top of the panel; click
another name there to make that one active). Whatever you change is written to **every** selected element, as a separate
rule for each. Arrow keys and dragging move them all by the same amount; the **Move horizontally / Move vertically / Width / Height** fields give each of them the
same value (*Move horizontally* keeps each element's own vertical offset). While several are selected the resize handles, *Move this & everything below*,
*Add layers*, *Edit text* and the picture controls are hidden: they only make sense for one element.

### Deleting elements

**Delete** (the red button, or the Delete / Backspace key) deletes the selection: **any** element, not only layers. In the
preview it disappears at once; **Ctrl/Cmd + Z** brings it back. When you push, it is cut out of `index.html` together with
everything inside it. The editor finds it by its position from `<body>`, checks its tag, id, classes and a fingerprint of its
text against what the page looked like when you opened the editor, removes it, and has the browser re-read the result: it must
be exactly that many elements shorter. If anything doesn't line up (the page changed since) the element is **not** removed
and is listed in the pull request.

- Whatever was recorded for the element and what is inside it (tweaks, text edits, replaced pictures, layers) goes with it.
  The **×** next to the deletion under *Recorded changes* brings the element back *with* all of that.
- Style rules written for the element's later siblings by position (`:nth-child(3)`) are rewritten in the pushed block so
  they still hit the same elements once it is gone.
- Elements the page's own script looks up by id (`#motion-toggle`, say) can be deleted, but you are warned: the script may
  stop working. An element inside a layer added in this session can't be deleted on its own: delete that layer.

### Duplicating elements

**Duplicate** (a button; there is deliberately no keyboard shortcut) adds a copy right after the selected element, or after
each of them when several are selected. The copy is saved as it is at that moment and, like a layer, gets its own unique class
(`ed-copy-xxxx`); it is written into the HTML right after the original when you push.

- Ids inside the copy are made unique (`ux-h` becomes `ux-h-k3f9`) and the references inside it (`aria-labelledby`, `for`,
  `href="#…"`, `url(#…)`) follow, so the page never has two elements with the same id.
- Styles written for a class apply to the copy by themselves. Tweaks that belonged to the original alone (an id or a
  position selector) are copied to the copy's class. Rules for later siblings by position are renumbered in the pushed block.
- A picture you replaced in the original is shared with the copy (the file is uploaded once).
- You can select, move, restyle and retype a copy like anything else (retyped text becomes part of the copy's markup). A
  picture *inside* a copy can't be replaced: replace it in the original before copying, or delete the copy. A floating
  decoration is copied 1.5rem lower, so it doesn't sit exactly on the original.

### Text styles

The **Type** section has:

- **Font family**: the site's two roles (*Heading font* = `var(--display)`, *Body font* = `var(--text)`), the fonts the page already loads,
  and **Google Fonts only**: 54 popular families (sans-serif, serif, monospace, script & display), plus **Other Google font…** for
  any family you type (e.g. *Bricolage Grotesque*). The editor asks Google for the most capable version first (variable weights and
  italics) and falls back to simpler requests until Google accepts one, so a font always loads with the weights it really has.
- **Weight**: only the weights that are actually loaded for the chosen font (Signika 300–700, Lora 400–700, Playfair Display 400–900 …).
- **Bold**, **Italic**, **Underline** and **Strikethrough** buttons. **While you are editing text, Bold and Italic format the selected words**
  (saved as clean `<strong>` / `<em>`); otherwise they make the whole element bold or italic. Underline and Strikethrough always apply to the whole element.
  There are no keyboard shortcuts for these; use the buttons.
- **Alignment** (left, centre, right, justify), **Text case** (as typed, UPPERCASE, lowercase, Capitalize), **Font size**, **Line height**,
  **Letter spacing**, **Word spacing**, and a **Text shadow** (horizontal offset, vertical offset, blur, colour).

**How a font reaches the live page.** Picking a font loads it in the preview immediately. When you push, the editor adds **one**
managed `<link>` to the page's `<head>`, between marker comments, asking Google for exactly the families you used:

```html
<!-- ===== editor fonts: start (managed by /editor/; safe to hand-edit) ===== -->
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap" rel="stylesheet">
<!-- ===== editor fonts: end ===== -->
```

Fonts the page already loads (Signika and Lora) are never requested twice. A font that no CSS refers to any more is taken out of the
link again, and the block disappears when it would be empty, so undoing every font choice gives back the original file byte for byte.
Each font you add costs visitors a download, so use a few. (Keep the Slow Food Album pages' own fonts as they are; see `CLAUDE.md`.)

### Global text styles

**Text styles (whole page)** (the panel when nothing is selected, or collapsed below the other sections when something is) sets one
style for every element of a kind, instead of selecting them one by one:

- **Site fonts**: *Heading font* and *Body font* write the page's two font roles (`--display`, `--text`) and so reach everything that
  falls back to them. An element with a font of its own (such as Merriweather on desktop) keeps it.
- **Kinds of text**: *Heading 1*, *Heading 2*, *Heading 3*, *Body text* (`p`), *Links* (`a`) and *Labels* (`.label`), each with
  *Font family*, *Weight*, *Font size*, *Line height*, *Letter spacing*, *Text case* and *Text colour*. Only the kinds that exist on
  the page are listed, with how many elements there are.
- A change is written as **one rule on that selector** (`h2 { font-size: … !important }`) for the width range you are previewing, so
  it is one line in the pull request however many elements it reaches.
- **Mixed.** While the elements of a kind differ (the page's paragraphs have many sizes) the field is blank and says *mixed*; typing
  a value gives all of them the same one. Check the count before you do that to *Body text* or *Links*: they are not all alike.
- **Elements with their own settings keep them.** A tweak recorded for one element wins over the kind's style. The block says how many
  elements have their own setting for what the style sets (*2 of 12 have their own size and keep it*), and **Clear their own
  settings** removes those tweaks so the whole kind follows the style (one undo step; a rule that also styles other elements is
  left alone).

### Border, shadow, filters, transform, layout

- **Border**: thickness for all four sides (or each side on its own), style (solid, dashed, dotted, double …), colour with opacity, and the
  radius of each corner. Setting a colour or a thickness on an element with no border gives it a visible 1px solid one.
- **Shadow, filters & transform**: a box shadow (horizontal offset, vertical offset, blur, spread, colour, inner), filters (blur, brightness, contrast, saturation,
  greyscale, hue rotation), blend mode, rotation and scale. A filter the page already uses (such as a drop-shadow on a picture) is kept when you add another.
  Rotated or scaled elements hide their resize handles (they would point the wrong way); use the Width / Height fields.
- **Layout**: display (including *none* to hide it), position, stacking order (z-index), overflow, and for flex/grid boxes flex direction, flex wrap, justify content and align items.
- **All CSS**: type any property and value (the box suggests property names), for anything not covered above. The browser checks the
  value before it is recorded, and a value can't contain `{ } ;` (outside quotes), `<`, or comment marks, so it can't break the stylesheet.
  Under it, every declaration recorded for the selected element at this width is listed and can be edited as text or removed.

While you work, the preview has CSS transitions switched off so that what you read back from a field is exactly what you set.

### Move this and everything below it

Select an element and an orange dashed line appears across the page at its top edge. The **Move this & everything
below** section (or the orange grip on the line) pushes the element **and every block that starts at or under that
line** down or up together, like inserting or removing space there. Hover the section or the grip to see exactly what
will move (each affected block is outlined, and the panel says how many).

- Type a number, use the **↑ 100 / ↑ 10 / ↓ 10 / ↓ 100** buttons, or drag the grip. The number is the total push for
  this selection; **×** or `0` puts everything back exactly as it was.
- **The page length follows.** Pushing down by 120px makes the page 120px longer (the grid and grain extend with it),
  pushing up makes it shorter. This is a `body { height }` rule; the "Page length" readout shows the effect. Untick
  *Make the page longer or shorter to fit* to move content without changing the length, or set the length directly under
  **Page & background → Page length**.
- You can't pull content above the top of the page; the push stops there and says so.
- Each moved block gets a `translate` rule (so there are as many lines in the pull request as blocks that moved), and,
  like every tweak, they are saved for the width range you are previewing.
- "Below" is by position: a block that starts above the line but reaches past it stays put, while its lower children
  move. Things beside the selection that start at the same height come along.

### Page & background

With nothing selected (or in the **Page & background** section when something is), sliders set the opacity of the
printed grid: **Grid opacity** (both ink plates together, where 100% is the reference print and 50% is how the page ships),
**Cyan plate opacity** and **Magenta plate opacity** on their own, and the **Paper grain opacity**. Sliding back to the shipped value records nothing.

**Frosted glass blur** has two sliders: **Clickable plates** (`--blur`, links, buttons and the album card; ships at 4px) and
**Unclickable plates** (`--blur-static`, every other frosted plate: headings, paragraphs, labels; ships at 24px). The **Frosted glass blur**
field in a selected element's *Colour & effects* section still sets one element on its own.

Under them, **Header riso** controls the off-register printing on heading text (h1, h2 and the big sub-headline): a
yellow and a magenta copy of the text, printed in opposite directions (yellow up-left, magenta down-right), carrying the
same paper grain as the page.

- **Style: Classic | Overprint** is a live, hot-swappable preview. *Classic* is what the page ships: black text with the two
  copies behind it at 20%. *Overprint* is the CodePen look: the heading text becomes a cyan ink and the yellow and magenta
  plates print **over** it with multiply, so overlaps mix like real inks (near-black where all three meet). Each style
  remembers its own settings while you flip between them (in this editor session only); sliding everything back to the
  shipped values records nothing, so flipping to Classic leaves the page exactly as it was.
- **Yellow plate shift** and **Magenta plate shift** (0 to 8px; the page ships at 2px and 4px) and **Plate opacity** (applies to both; the page
  ships at 20%; Overprint starts at 85%; 0% switches the effect off) write `--riso-yellow-shift`, `--riso-magenta-shift` and `--riso-text`.
- **Inks**: *Text ink* (`--riso-ink`; Classic leaves the text as it is), *Yellow ink* and *Magenta ink* (`--riso-yellow`, `--riso-magenta`).
- **Ink bleed**: *Yellow plate blur* and *Magenta plate blur* (0 to 4px; the page ships with none) soften those two plates only. The text itself,
  which is the cyan ink in Overprint and the black text in Classic, stays sharp, and the grain on the plates stays crisp. They write
  `--riso-yellow-blur` and `--riso-magenta-blur`; sliding back to 0 removes the tweak. A selected heading has its own *Blur* field per plate.
- **Dark mode ink and bleed**: in dark mode the headings print in one ink with a blurred copy of it behind (like a metallic ink on black paper) instead of the yellow and magenta copies; for a duotone give the shadow another colour and an offset. *Dark text ink* and *Dark shadow colour* (`--riso-duo-ink`, `--riso-duo-shadow`), *Shadow horizontal / vertical offset* (`--riso-duo-x`, `-y`), *Shadow opacity*
  (`--riso-duo-a`) and *Shadow blur* (`--riso-duo-blur`, 3px by default). They only show while **Colours: Dark** is previewed; light mode never reads them. A darker text ink fades into the dark page. One heading can take its own ink by setting `--riso-duo-ink` on it in All CSS.
- **Overprint & grain**: *Blend mode* (`--riso-blend`, Multiply or Normal), *Grain on the plates* (`--riso-mask`, off = solid ink) and
  *Grain size* (`--riso-grain-size`, the tile size; the page ships at 1126px). The Style switch also sets `--riso-z`
  (1 = plates over the text, -1 = behind it).
- Several headings ship with their **own** plate offsets and opacity (set per heading, below). They win over the sliders, so
  a note under the controls counts them, and **Clear their own settings** removes them all so the sliders apply to every
  heading (Ctrl/Cmd+Z brings them back). That is a lot of lines in the pull request, so use it deliberately.

**Photo riso (live filter)** prints the pictures in riso inks without touching the files. The **Photos: Off | Riso print** switch turns it on for the
portrait, the Slow Food card picture and the photos on embed cards (not the album covers, icons or decorations). Each picture is split into cyan, magenta, yellow
and black plates, each printed in an ink you choose (*Cyan plate ink* … *Black plate ink*: 17 Riso inks, the defaults are Blue, Fluorescent Pink, Yellow and
Black), shifted a little (*Plate shift*, 0 to 8px; ships at 2px) and multiplied; *Mix with original* blends the print with the original picture. Select a
picture (or a frame holding exactly one) and **Riso print (this picture)** switches that picture on or off by itself, including the ones the switch does
not cover. These write `--riso-photos`, `--riso-photo` and `--riso-photo-cyan|magenta|yellow|black|shift|strength`. The filter runs again whenever a
picture repaints, so keep an eye on how the page feels (in Firefox too) before you push; a blur or brightness tweak on a picture replaces the riso print on
that picture. Like the other groups, it only appears on a page that has the filter (the home page).

**Leaf shadows** (home page only) are the soft leaf shadows on the grid: three groups, the nearest sharpest and the farthest largest and blurriest, each swaying very slowly, partly
hidden by a slowly changing cell pattern. **Shadows: Off | On** switches them. **Place leaves on the page** puts a numbered circle (group.leaf, coloured by group) on every leaf in
the preview: drag one to move that leaf, or Tab to it and use the arrow keys (Shift for bigger steps); press **Done placing leaves** to go back. Beside it: *Pause while the page scrolls* (off: the shadows keep animating during a scroll; tick it to hold them still while scrolling, which is lighter on a weak phone) and *Frame rate*
(redraws per second, ships at 10, which looks hand-animated under the grain and spares weak devices), *Shadow strength* (multiplies every group's opacity; ships at 65%) and a
**contrast note** that works out, from the page's own link, body and label colours, how readable the text stays where all three groups overlap with nothing hidden by the mask
(4.5:1 is the target; it turns amber below that). *Cell mask* has *Cell size*, *Hole amount*, *Mask strength*, *Cell edge blur* (higher = softer, no sharp edges) and *Mask speed*.
Each **Group** has *Leaf size*, *Blur*, *Opacity*, *Sway strength*, *Sway speed*, *Mask area* (which part of the pattern it sees), an optional *Leaf image*, and four **Leaf**
slots with *Across the screen*, *Down the screen*, *Rotation* and *Size* (0% = no leaf in that slot). The leaf picture is a PNG or WebP with transparency (or a leaf on a
plain background) committed under `assets/images/`; type its path in *Leaf image*. Everything is a `--shade-*` token (about 60 of them, kept out of the Design tokens
list). The preview always shows one still frame (motion is reduced there), so judge the sway on the real page. Shadows are hidden in dark mode, for increased contrast,
forced colours and print. Positions are shares of the screen, so a leaf sits in the same relative place at every size until you say otherwise. **Different arrangements per screen width:** each leaf's
*Across the screen*, *Down the screen*, *Rotation* and *Size*, and each group's *Leaf size*, are written for the width range you are previewing (Phone, Tablet or Desktop: use the width
buttons), so you can place the leaves one way on a phone and another on a desktop, or set a leaf's *Size* to 0% on a phone to drop it there. Dragging a circle in **Place leaves on the
page** does the same. A field's border colour shows where its value comes from (this size only, tablet and smaller, or all sizes), the × removes the value that is winning at the
previewed width, and the **Edits apply to** setting in the top bar changes where the next edit goes (the other shadow settings default to all sizes). Sizes written for one range show up
under Recorded changes as `Phone`, `Tablet` or `Desktop`.

To change the plates of **one heading**, select it: the **Riso plates (this heading)** section has *Horizontal offset*, *Vertical offset*, *Opacity* and *Blur* for each
plate (opacity 0 hides a plate). They are written as `--riso-yellow-x / -y / -a` and `--riso-magenta-x / -y / -a` on that
heading's rule. The same section has that heading's *Text ink*, *Blend mode*, *Plate position* (over or behind the text) and *Grain on the plates*.
The **Text shadow** control on a heading adds a separate, flat shadow; it doesn't edit the plates. (The card
title is the one heading with flat plates instead: its Text shadow control does edit them.)

The grid, grain, glass, riso and photo riso groups only appear on a page that defines those tokens (the home page does), so another page
doesn't get sliders that would do nothing.

These are site-wide and are written inside `@media (prefers-contrast: no-preference)`, so visitors who ask for increased
contrast still get the page's own calm, grain-free fallback (an `!important` rule outside that condition would override it).
The same applies to any design token the page overrides for increased contrast.

### Adding text and images (layers)

The **Add layers** section has two kinds of layer. Each layer gets its own unique class (`ed-text-k3f9`, `ed-deco-t8x2` …)
which is how the editor recognises it, styles it and, later, deletes it.

**Inside a box.** Select a div, section or any other box (or anything inside one: a paragraph offers the section around it;
the panel names the box it will use, and the breadcrumbs pick another). Then **＋ Text**, **＋ Heading** or **＋ Image…**.
*Where* chooses *after the selected item*, *at the start* or *at the end* of the box. A new text layer opens for typing straight away
(Enter saves; creating and naming it is a single undo step). New text and headings get the page's frosted plate (untick it in
the Layer section). A new image is 12rem wide, optimised like a replaced picture, and has an **Alt text** box: describe it,
or leave it empty only if it is purely decorative. The layer is ordinary page content: it moves, resizes and restyles like
anything else, and later you can add more *after* it.

**Decoration.** **＋ Decorative text** and **＋ Decorative image…** make free-floating layers: absolutely positioned in the page,
**behind the page content by default** (pick *in front* in the Layer section), marked `aria-hidden="true"` (and `alt=""` for
images), `pointer-events: none` so they never block a click on the live page, and not selectable by text-selection. They start
at about 35% across and a third of the way down your current view; drag them into place (the page's own boxes cover a layer that
is behind the content, so each one has a small purple **✦ handle** in the editor, and there is the **Layers** list), set the
rotation, opacity and size in the panel. Like every tweak, moves are saved for the width range you are previewing: a
decoration positioned at Desktop is still present at Phone, so check it there and move it, resize it or set its opacity to 0.

**What gets written.** In-flow layers are inserted into the page's HTML right where you put them, indented like their
neighbours. Decorative layers go into one managed block just before `</body>`:

```html
<!-- ===== editor decor: start (managed by /editor/; safe to hand-edit) ===== -->
<span class="ed-deco ed-deco-t8x2" aria-hidden="true">✦ hello ✦</span>
<img class="ed-deco ed-deco-m1q7" src="assets/images/sticker-89cdd76d.webp" alt="" aria-hidden="true" width="500" height="500">
<!-- ===== editor decor: end ===== -->
```

Their styling is in the managed CSS block (a shared `.ed-deco` rule, plus one rule per layer, plus per-width moves). Image layers
upload their file to `assets/images/` in the same commit.

**Safety.** The editor finds the right place with its own small HTML indexer, and does not trust it blindly: first it checks
that it sees exactly the same elements, nested the same way, as the browser does for the *whole* page; then, after inserting, it
has the browser re-read the result and requires exactly one more element, with the new one in the expected box and beside the
expected neighbours. If anything is off (the page changed since you opened the editor, or the markup has unclosed `<p>`/`<li>`
tags) the layer is **not** added, its picture is not uploaded, and it is listed in the pull request instead.

**Deleting.** You can delete any layer the editor made, including ones pushed in earlier pull requests: the layer, its CSS rules
(and the shared `.ed-deco` rule and the decor block when they are no longer needed) are removed from the file. Adding layers and
deleting them again gives back the original file byte for byte. The editor will not delete anything it didn't create. A deleted
layer's picture file stays in `assets/images/`.

### Embeds (the Personal Projects row)

Select any part of an embed (its card, its caption, the Instagram post) and the first section of the panel is **Embed**. With nothing selected, an
**Embeds** section has the same *Add an embed* form. An embed is one link, one caption and, for GitHub and link cards, an optional photo; see *Personal
projects* in `CLAUDE.md` for how the page builds them.

- **Link address.** Paste a new address and choose **Apply link** (or press Enter). It is checked for the kind of embed (a GitHub card takes
  `github.com/owner/repo`, an Instagram embed `instagram.com/p/…`, `/reel/…` or a profile, a link card any web address) and tidied (`?igsh=…` and trailing paths
  are dropped). For a **GitHub** card the editor asks GitHub's public API for the repository (it must exist and be public), and the card's **name and
  description follow the new link** (they are recorded as text edits; a repository with no description leaves the line empty and the page fills it in for
  visitors). For an **Instagram** post the new post loads in the preview and its height is fitted to it. The link is an *attribute edit*: see *What gets written*.
- **Caption.** The small text pinned to the top right. Double-click it on the page or use the **Caption** field.
- **Look.** *Tilt*, *Space above* (staggers the row), *Width*, *Height* and *Corner radius* of the viewport, the caption's tilt, and the caption's plate,
  text and pin colours. They are custom properties on the embed (`--tilt`, `--drop`, `--w`, `--h`, `--r`, `--cap-*`), saved per screen width like any tweak.
  Resetting a field (the ×) goes back to what the page ships. Select the embed and use **Delete** to remove it.
- **Instagram post.** Instagram draws the post itself in an iframe (header, picture, footer), so it can be sized, tilted and captioned here but not
  restyled. Its viewport height is *picture ratio × width + Instagram's own header and footer*. **Fit height to the post** reads the size the post reports
  about itself and sets *Picture ratio* from it (1.25 is a 4:5 portrait, 1 a square, about 0.68 a landscape photo); a post you add or re-link is fitted
  automatically once it has loaded. Instagram's own sizes can't be read until the post has loaded, so give it a few seconds.
- **Photo** (GitHub and link cards). **Layout: None | Banner | Full-bleed.** *Banner* puts the photo across the top of the card with the text below it
  (*Banner height* sets how tall); *Full-bleed* fills the card with the photo and puts the text on a paper-coloured fade at the bottom. Choose a layout, then pick
  the file from your computer: it is resized and saved as WebP in `assets/images/` when you push (the same options as **Replace image…**). **Choose another
  photo…** swaps the file, **Alt text** describes it for screen readers (describe it; leave it empty only if it is purely decorative), **Focal point** moves the
  crop, and **None** removes the photo again. **Select the photo** opens the picture's own controls. Photos follow the *Photos* riso switch
  under *Page & background* like the other pictures, and each one can opt out in its **Riso print (this picture)** section. The photo is an image layer placed
  first inside the embed's viewport, plus a `data-photo` attribute on the embed.
- **Add an embed.** Choose *GitHub project*, *Instagram post or reel* or *Other link*, paste the address, optionally type a caption, and **＋ Add embed**.
  It goes right after the selected embed (or at the end of the row), as a copy-kind layer (see *Duplicating elements*) built from the same markup the page uses
  for that kind. Select it like any other element to adjust it; a new embed can take a photo too (the photo is part of its saved markup).

The row's height changes when embeds are added, removed or resized, and the page's fixed length (`body { height }`) does not follow by itself: after
adding or removing one, use **Page & background → Page length** (or the *Move this & everything below* grip) to give the page back its length. The
embed row wraps at a fixed width per screen-width range, so a new embed lands in the same row positions at every width of a range.

### Replacing pictures

Select the picture you want to change **on the page** and choose **Replace image…** in the Image section. If the picture sits in a
frame (a portrait box, a card), selecting the frame is enough: it shows the same controls for the one picture inside. You can also
**drop an image file** onto a picture in the preview. **Revert** (after a replacement) brings the original back.

The preview shows the new picture immediately, in the same frame. By default the file is **optimised for the web**: resized so its longest side is about three times the size
it's shown at (you can set that) and re-encoded as WebP, never making a file bigger than the one you picked. Untick it
to upload your file byte for byte. PNG, JPEG, WebP, AVIF, GIF and SVG are accepted (GIF and SVG are never re-encoded).

**Image fit** (cover / contain / fill…) and the **Focal point, horizontal / vertical** fields set how the picture fills its frame, which is how you
re-crop it. **Revert** goes back to the original.

When you push, the new file is committed to **`assets/images/<name>-<hash>.<ext>`** in the same commit as everything else,
and that picture's `src="…"` in the page is changed to point at it. The hash is the file's content, so replacing a
picture twice never overwrites an old file and the same file used twice is uploaded once.

The page is shown as a calm, static canvas: the cursor effects, scroll animations and hover-only text are switched
off or made visible so you can select everything.

### Switching pages

The **Page** drop-down in the top bar chooses which page of the site you are editing. It lists the site's HTML pages: the
editor reads the repository's file list from GitHub (one request to `api.github.com`; no token is needed for a public
repository) and checks each page on the live site. Pages that only **redirect** somewhere else (some of this site's folders, such as `nhb-games/`,
are stubs that send visitors to `hello.ct907.com`) or that aren't published yet are shown, greyed out, under *Can't be
edited*, because there is nothing here to edit. **Another page…** takes a path such as `about/index.html` (a folder works too, as
`about/`); the **Page file** box in Settings does the same. If GitHub can't be reached the list is just the page you're on.

- **Unsaved changes are never dropped silently.** If you've recorded anything, switching asks first (*Stay here* or *Discard and
  switch*); push them with **Review & push** before switching to keep them. A switch starts a clean session on the new page, and the
  saved draft of the old one is cleared. The page you chose is remembered for next time.
- Everything is per page: the tweaks, the picture swaps and the pull request all target the page you are on, and a picture
  uploaded from a page in a sub-folder gets a path relative to that page (`../assets/images/…`).
- A page needs a `<style>` element for the editor to write its tweaks into. The sliders for the home page's own design tokens
  (grid, grain, glass, riso) are hidden on pages that don't define them.

### Dark mode

The page has a dark mode that follows the visitor's computer. **Light is the main mode and dark is computed from it**, so the colours are edited in light
mode and dark follows:

- **Colours** in the top bar switches the preview between **Light**, **Dark** and **Match my computer** (Light is the default, and the choice is remembered).
- The page's colour settings (page and ink colours, the paper, the grid inks, the glass) are the light colours. Change one and its dark counterpart
  changes with it: same hue and saturation, lightness flipped. Nothing else to do.
- A colour you give one element (text colour, background colour, border colour…) also gets a dark counterpart, written for you in a marked part at the end of
  the editor block (**dark twins**). They are rebuilt from your rules every time you push, are skipped when the block is read back, and never show up as
  changes. Dark counterparts are not made for shorthands such as `background` or `border`, for shadows, or for colours that use `var()`.
- **Several pages, one pull request.** You can change something on one page, switch to another from the **Page** menu and carry on: the first page's changes are kept (it shows `● n unsaved` in the menu and the counter is the total). **Review & push** then lists every page with changes and publishes them together in one pull request. Pictures, new layers and link changes are held in this browser tab only, so publish before you close or reload it; style and text changes are also saved in the browser and offered back after a reload, and the editor warns you if the browser has no room left to save them.
- On a **project case-study page** (`portfolio/<project>/`) the panel has a **Project colour** section: pick one colour and the page's other four palette colours (two lighter tints, the dark ink and a pale complement) are worked out from it, in light and dark mode. Each can still be adjusted afterwards under **Design tokens**; the × next to the field puts the original palette back. A tick below it (on by default) also updates the previous / next link boxes on the neighbouring project pages, which use this project's colour; those changes are kept and published with the rest.
- To set one dark colour by hand, open **Design tokens**: under each light colour with a dark counterpart is a **Dark mode** row. **Auto** keeps the
  computed colour; **Custom** starts from it, lets you pick any colour (with its opacity) and has a **Dark brightness** slider. **Auto** puts the computed
  colour back. Choosing Custom switches the preview to Dark so you can see it. The numbers behind the formula (the lightness offset and slope, the paper lift,
  the grid line strength) are listed there too, as *Dark mode: …*.
- A colour you choose while previewing **Dark** is still a light colour: the preview then shows its dark counterpart, and the editor reminds you once.
- Bright, mid-tone colours (an orange accent) are kept as they are in dark; other colours are flipped. Print and forced colours always stay light.

### Which sizes an edit applies to

Tweaks are written at one of three levels, and they **cascade**: a narrower level overrides a broader one, so you rarely need to
make the same edit three times.

| Level | Written as | Applies at |
|---|---|---|
| **All sizes** | a plain rule (no media query) | every width |
| **Tablet and smaller** | `@media (max-width: 1099px)` | tablets and phones |
| **This size** | `(max-width: 720px)` phone, `(min-width: 721px) and (max-width: 1099px)` tablet, `(min-width: 1100px)` desktop | just that range |

The block is written in that order (all sizes, tablet and smaller, phone, tablet, desktop), so the narrower rule wins.

**Edits apply to** (top of the panel; the top bar says what you are previewing and where edits go) has four settings:

- **Automatic** (the default): everything goes to **all sizes**, except **position and layout** (`translate`, `width`, `height`, `display`,
  `top`/`left`, flex and grid settings…), which go to **this size**. Colours, weights, spacing and font sizes (saved in `rem`, so they scale
  with the page's fluid root size) are consistent from size to size; a nudge isn't, because a layout reflows (two columns become one).
- **This size only**, **Tablet and smaller** (only offered while previewing a tablet or phone) and **All sizes** override that.

The choice is remembered in this browser (it is a preference, not one of the changes in a pull request).

**You can see where a value comes from.** A field's border is blue when its value is set for all sizes, teal for tablet and smaller, and
orange when it is overridden for just this size (a legend sits under the setting). × removes the value that is winning here and nothing
else: press it again to fall back to the next level. Setting a broad value removes a narrower override at the size you are previewing (it
would hide what you just did); overrides at other sizes are left alone.

**Use at all sizes** (under *Position & size*) carries the position and layout you set for this size over to every size. Sizes that have
their own keep them, so check the other widths afterwards. **Reset element** clears the element's tweaks that apply at this width,
including ones set for all sizes. In **All CSS**, each declaration is tagged with the level it is set at.

Design tokens are the exception: they are site-wide and apply at every width. Positions and sizes are saved in **`rem`** (so they scale
with the text, like the rest of the page), not pixels.

### Stable anchors

A tweak is a CSS rule, and a rule has to find its element. Finding it by position ("the 3rd list item") or by a class other elements may
share goes wrong silently when the page is reordered or something is added. So **the first tweak on an element tags it with a `data-ed`
attribute** (for example `<p class="big" data-ed="big-k3f9">`) and every rule for it is keyed on that: `[data-ed="big-k3f9"]`. Elements
with an `id` keep the id, and editor layers keep their class.

- The attribute shows in the preview at once and is **written into the page's HTML when you push**, with the same safety checks as a
  deletion (the element must be where it was when you opened the editor, with the same tag and classes; the browser must read back the same
  elements plus the attribute). Rules the page already had for that element (by class or `:nth-child`) move onto the anchor, so there is
  never a second rule for the same element. In the managed block, anchored rules are written last in their level, so they win over a
  class-keyed rule of the same weight.
- If an attribute can't be written (the page changed since you opened the editor), the push still succeeds: that element's tweaks are written
  with the selector it had before, and the pull request says so.
- Copies never inherit an anchor. An element whose tweaks were all undone before you push gets no attribute.
- **The attribute stays** if you later remove the rules: it is harmless markup. (Removing the managed block by hand therefore leaves the
  `data-ed` attributes behind; the file is not byte-for-byte the original any more.)
- Undo, redo, a restored draft and *Reload* keep every rule attached to the right element.

### Tweak health

The **Tweak health** section (and a notice when the editor loads) checks that the recorded rules still fit the page:

- **Match nothing**: the element is gone (deleted, or the markup changed). Remove them one by one or all at once.
- **Found by position**: rules that find their element by where it sits. **Anchor N rules** tags each of those elements and moves its rules
  onto the anchor. **Before it keeps the result, it measures every element at 390, 900 and 1440px and compares**: if anything would move
  (usually a shared rule that out-ranks a bare attribute selector) it leaves out just those elements and says which; if it can't make it safe
  it undoes itself and changes nothing. Rules that match several elements at once can't be anchored automatically.
- **Shared anchor**: the same `data-ed` value on two elements (a copy-pasted element kept its anchor). Rename one in the HTML.
- **Unused anchors**: elements that still carry a `data-ed` attribute from an earlier edit although no tweak uses it now. Harmless, so they are
  listed but not counted as a problem. **Remove N unused anchors** queues them; the push takes the attribute out of the HTML (**Keep them after
  all** cancels). If a tweak starts using one of them before you push, it stays.

A page that was just restructured (sections reordered, items added) is exactly when to run it. Nudges (`translate`) still move an element
visually without pushing its neighbours, so after a restructure also look at the page at the three widths.

## What gets written

When you push, the editor reads `index.html` from `main`, changes **only** these things, and makes **one commit** on a
new branch `editor/tweaks-<date>-<time>` with a pull request (the commit is built first and the branch only created at the
end, so a failure part-way leaves no stray branch):

1. **One managed block at the very end of the page's `<style>`**, between two marker comments:

   ```css
   /* ===== editor tweaks: start (managed by /editor/; safe to hand-edit) ===== */
   :root { --grain: 0.5 !important; }
   @media (prefers-contrast: no-preference) {
     :root { --ink-c: #59e1ff !important; --ink-m: #e1c1dd !important; }
   }
   @media (min-width: 1100px) {
     div.copy.glass { padding-top: 1.875rem !important; color: #b3004a !important; }
     #music-h { translate: 0rem 7.5rem !important; }
     body { height: 166.25rem !important; }
   }
   /* ===== editor tweaks: end ===== */
   ```

   Rules use `!important` so they always win over the existing CSS. The block is merged with whatever is already
   on `main` (so two people's tweaks don't overwrite each other), and removing a tweak in the editor removes its line.
   You can hand-edit the block; the editor reads it back as written.
2. **Text edits**, replaced in place in the HTML. If the original text can't be found exactly once (for example the
   page changed since you opened the editor) the edit is *not* applied; it is listed in the pull request for you to do by hand.
3. **Replaced pictures**: the new file is added under `assets/images/`, and the picture's `src="…"` attribute is swapped
   for its path. The old address must appear exactly once as a `src`; otherwise the picture is *not* uploaded and is listed
   in the pull request instead. Other mentions of the old address (the portrait's `og:image` and JSON-LD) are left alone,
   so social-share previews keep the old picture until you change those by hand.

4. **New layers**: in-flow layers are written into the HTML at the spot you chose; decorative layers into the managed decor
   block (see *Adding text and images*). Their CSS joins the managed block above.
5. **Google Fonts**: one managed `<link>` in `<head>` (see *Text styles*).
6. **Copies**: written as one piece of markup right after the original (see *Duplicating elements*).
7. **Deletions**: the element and everything inside it are cut out of the HTML, always last, after everything above, so the
   positions the other changes were measured at are still right.

8. **Attribute edits**: a link's address (`href`) and an embed's photo layout (`data-photo`) or a picture's alt text (`alt`) are written into that element's own
   start tag. The element is found by its position among the page's elements (measured on the preview, so copies and layers added in the same push
   don't count), checked against its tag, id and classes, and checked to still have the value it had when you opened the editor; the result is
   re-read and must show exactly the new value on exactly that element, with every other element untouched. A new attribute is added last in the tag; setting an
   attribute back to what it was records nothing. An edit that doesn't line up is not applied and is listed in the pull request. (Inside a copy or a new embed
   the markup being saved is edited instead, so there is nothing to find.)

Nothing else in the file is touched.

### Folding tweaks back into the real CSS

The block is an override layer, so it grows over time. Whenever it's convenient, ask Claude (or do it by hand) to
move the rules into the main stylesheet and delete the block. Until then it is harmless.

## Good to know

- The preview shows the page **as deployed from `main`**. Changes in an unmerged pull request won't appear.
- Your recorded tweaks are kept in this browser as a draft, so an accidental reload offers to restore them. Replaced
  pictures, new layers, copies and deletions are **not** kept in the draft (their image files are too big for it, and the
  others are positions in the page): after an accidental reload, do them again. (The **Reload** button inside the editor keeps everything.) Closing the tab with unsent changes asks you to confirm.
- The push uses GitHub's Git Data API (blobs, tree, commit, ref), which the same *Contents: Read and write* permission covers.
- Pictures are not cropped for you: the page's own CSS fits them to their frames (`object-fit: cover`), and the focal point
  moves that crop. The tile-sized pictures use a ~170px frame, so very wide images will lose their sides.
- Resizing past a `max-width` / `max-height` in the page's own CSS also lifts that cap (as a visible extra tweak),
  otherwise the handle would appear to do nothing.
- Inline elements (like bold text inside a paragraph) can't be moved by CSS, so they are switched to `inline-block` automatically.
- Rotated elements (the portrait, the tilted photo) can be moved but not resized with the handles: the handles would
  point the wrong way. Use the W / H fields instead.
- Works in current Chrome, Edge, Safari and Firefox on a laptop or desktop. It was tested in Chromium.
