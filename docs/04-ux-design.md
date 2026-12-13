# Part 4 — UX design

Screenshots are in `docs/evidence/`.

## Main generator (desktop ≥ 1181 px)
Three panes, no landing page or account step: **Content** (left) · **Settings** (middle) · **Live preview** (right). The preview toolbar holds page navigation, zoom (−, Fit, +), full screen, Reset, Print and Download PDF. Warnings (missing glyphs, isolated-form caveat) appear above the pages.

## Language selector
Two-column grid of buttons showing the native name large and the English name small, as a radio group. Selecting a language applies script-appropriate sizes, guide and font.

## Content editor
Practice mode segmented control (Characters / Words / Text), a large text box using the worksheet font and the script's direction, unit counter, `word | reading | meaning` hint, buttons for Load sample, Open .txt (read locally) and Clear, plus toggles for de-duplication and the script's diacritic layer. "About this language" lists script notes and capability status.

## Worksheet settings
Grouped: Writing guide (guide with ★ recommended, font, cell size or line height, character size) · Practice positions (model / dark / light / blank steppers, rows per item, two opacity sliders, trace style) · Page (paper, orientation, header, title, page numbers, readings) · Advanced (margins, spacing, collapsed) · Presets (save, load, delete).

## Live preview
Pages are vector SVG at true proportions on a grey desk, scrolling vertically; the page counter follows scrolling. Updates are debounced at 160 ms.

## Vocabulary library, import/export
Release 1 offers samples per language and mode, .txt import, and readings via the bar syntax. The library (character families, beginner sets), CSV import with column mapping and Anki export are designed for Releases 2–3: a "Library" drawer beside the editor, and an import dialog that previews the first rows with a column-mapping table before anything is replaced.

## Tablet (761–1180 px)
Two panes: Content or Settings (switched by tabs in the top bar) on the left, preview always visible on the right. Controls are at least 36–40 px tall for touch and stylus.

## Phone (≤ 760 px)
One pane at a time with Content / Settings / Preview tabs in the top bar; the preview toolbar wraps and centres.

## Themes
Light and dark app themes (toggle top right, follows the OS by default). Worksheets are always white for printing.
