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
Release 2 adds a **Learning library** block at the top of the Content panel: a dropdown grouped by category (Script inventory, Character families, Vowels and diacritics, Combinations, Similar characters, Beginner vocabulary, Numbers, Days and time, Everyday expressions, Beginner sentences), **Use this set** (replaces the text and switches to the set's mode and guide) and **Add to my text** (appends), with the line count, mode and source shown underneath. Below the text box, the diacritic control is a select (as typed, partial, hide all, each item with then without) with a note on what partial keeps, and a native-digits toggle for Arabic, Persian and Thai.

Settings gains a **Pronunciation and meaning** group: where readings go (above, below, beside, answer key, hidden) and, where supported, an automatic romanisation toggle with a note on its limits. For languages without it, the reason is shown instead of a disabled control. Release 3 adds **My collections** under the library: a collection picker with **Use this collection** and **Manage…**, plus **Import CSV / TXT…** and **Save my text as a set**.

**Import dialog:** choose a file; for CSV/TSV the separator and header row are detected, the first six rows are shown in a table with a field select above each column (pre-filled from the column names), then the target (new collection or an existing one), what to do with entries that already exist, and optional tags for every entry. A checklist shows how many entries will be added, how many are already present, and warns when rows don't contain the selected language's script. After import it reports what was added, filled and left unchanged.

**Collection manager:** collections on the left; on the right the name, search and filters (tag, topic, level, family), actions (use in worksheet, add to my text, save the filtered rows as a new set, export CSV), an editable table with an add row and multi-select delete, extraction from the editor text, the Anki export section, and a two-step delete. On phones it becomes one full-screen column.

**Anki export:** checkboxes for the eight card types, each with how many cards it makes and how many entries were skipped and why, the deck name, an Anki-headers toggle, the download button, and step-by-step import instructions.

## Activities and on-screen practice (Release 4)
Under the practice mode, an **Activity** select (Tracing, Write from memory, Recognition, Dictation, Trace-copy-recall) explains each choice in one line. For Japanese, a toggle adds a **stroke-order strip** above each item. **Practise on screen** opens a window with three tabs:
- **Write**: item picker, a writing pad over the script's guides with a faded model (reveal/hide, opacity), pen with stylus pressure, eraser, undo, clear, save attempt (shown beside the model for comparison) and PNG download. For a single Japanese character (KanjiVG) or a letter of another non-Latin script (draft writing guide), an animated stroke demo sits beside the pad, and an optional check lists each stroke as matching or as drawn the wrong way, out of order or missing.
- **Recognise and recall**: four-option questions (word → meaning, word → sound, sound → word, meaning → word), each type showing how many questions the data supports.
- **Listen and write**: dictation with speed, repeats and pause; answers hidden until revealed.
The voice check sits above the tabs: it names the voice, or says plainly that there is none for this language.

## Tablet (761–1180 px)
Two panes: Content or Settings (switched by tabs in the top bar) on the left, preview always visible on the right. Controls are at least 36–40 px tall for touch and stylus.

## Phone (≤ 760 px)
One pane at a time with Content / Settings / Preview tabs in the top bar; the preview toolbar wraps and centres.

## Themes
Light and dark app themes (toggle top right, follows the OS by default). Worksheets are always white for printing.
