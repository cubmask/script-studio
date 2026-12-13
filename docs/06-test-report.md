# Part 6 — Test report (Release 1)

Run on 13 Dec 2026 in a Linux container: Node 22.23, Google Chrome (headless, via playwright-core 1.66), Poppler `pdftoppm` for PDF rasterising. Evidence files are in `docs/evidence/`.

## Summary
| Suite | Command | Result |
|---|---|---|
| Unit, layout and PDF tests (Vitest) | `npm test` | **69 / 69 passed** |
| End-to-end in Chrome: 8 languages × 3 modes, sample → preview → Download PDF | `npm run build && npm run test:e2e` | **24 / 24 passed**, 0 console or page errors |
| Responsive layouts (1440, 1180, 800, 390 px wide) | part of e2e | **4 / 4**, no horizontal overflow |
| Preview vs PDF raster comparison (page 1 of each of the 24 PDFs, same pixel size) | `docs/evidence/preview-vs-pdf.txt` | mean grey-level difference 2.9–5.0 / 255; ≤ 1.6 % of pixels differ by > 25 %, all on anti-aliased hairlines |
| Visual inspection of PDFs at 60–400 dpi | contact sheet and crops in `docs/evidence/` | Pass, see notes per language |

## Per-language results
| Language | Native rendering | Tracing | Layout | PDF export | Result |
|---|---|---|---|---|---|
| Arabic | Contextual joining, lam-alif, harakat incl. shadda + vowel stacks, tanwīn; digits stay LTR inside RTL (bidi test) | Model → dark → light → blank, right to left | Connected-script lines (alif / tooth / baseline / descender) | Valid vector PDF, A4/Letter × portrait/landscape | **Pass** |
| Hebrew | Niqqud, dagesh, shin/sin dots placed by the font; final forms; niqqud hide works | RTL slots | Four-line guide fitted to ב / ל / ק | Pass | **Pass** |
| Persian | Persian-language shaping, ZWNJ breaks joining (می‌خواهم differs from میخواهم), پ چ ژ گ | RTL | Connected-script lines | Pass | **Pass** |
| Thai | Above/below vowels and tone marks stack (ปั้ taller than ปั), no clipping into neighbouring rows (test), ICU word breaking | LTR | Thai zone lines (mark zone / head / baseline / lower zone) | Pass | **Pass** |
| Vietnamese | Decomposed input normalised to NFC; stacked marks (ệ, ẫ) rendered; Andika literacy forms | LTR | Four-line guide | Pass | **Pass** |
| Amharic | All sample fidel present in both fonts, Ethiopic punctuation ። ፡ | LTR | Square cells (characters/words), three-line (text) | Pass | **Pass** |
| Korean | Syllable blocks; conjoining jamo compose to blocks; standalone jamo kept; word-aware wrapping | LTR | Syllable-block grid / 원고지-style text | Pass | **Pass** |
| Japanese | Kana, kanji, small kana, punctuation in Klee One and Noto Sans JP; user readings print verbatim | LTR | Cross grid, genkō yōshi for text | Pass | **Pass** |

## What the automated tests check
- Shaping: Arabic joining and lam-alif differ from isolated forms; Persian ZWNJ; Thai stacking; Hebrew marks are zero-advance; Vietnamese NFC + stacked marks; Hangul composition; bidi digit order.
- Font coverage: every sample in every mode is fully covered by **both** fonts of each language (16 font checks).
- Inventories in starter samples: Arabic 28, Hebrew 22 + 5 finals, Persian 32 (incl. پ چ ژ گ), Thai 44 consonants, Vietnamese 29, Korean 14 + 10, Amharic 3 full seven-order families.
- Parsing: readings/meanings preserved verbatim; de-duplication keeps first-seen order; harakat/niqqud removal keeps maddah and hamza.
- Layout: slot order and opacities; RTL from the right; for all 24 language × mode combinations on A4 and Letter, portrait and landscape, every glyph's ink stays inside the page margins and no warnings are raised; long input paginates; empty input gives a blank sheet in every language; extreme sizes (8 mm, 40 mm, 400 mm requested) do not crash; long Thai text wraps within the width.
- PDF: valid header, page count and Letter size match the model; SVG preview draws exactly the same number of glyphs as the model; quadratic → cubic curve conversion.

## Failed tests and fixes during development
| Found | Fix |
|---|---|
| Mixed Arabic + digits would have rendered digits reversed (single-direction shaping) | Added UAX #9 bidi run splitting and visual reordering |
| Japanese/Korean glyphs over-filled cells (sized from a small ink sample) | Em-box scripts are sized from the font's em square |
| Arabic and Thai letters printed small because rows reserved space for the worst-case marks of the whole script | Rows now size to the actual content plus the guide letters |
| Korean text wrapped mid-word in cell grids | Wrap after the last space that fits |
| Title "J" side bearing 1 pt into the margin flagged by the margin test | Accepted (2 pt tolerance): optical overhang, not clipping |
| Two shaping assertions assumed glyph counts (Noto Naskh draws dots as separate glyphs) | Tests now compare glyph sequences instead |

## Not tested / remaining limitations
- **Physical printing** was not tested; PDFs were checked as rasters only. Browser Print was implemented but not exercised in headless Chrome.
- **Real Android devices and stylus** were not tested; layouts were tested by viewport size in desktop Chrome only.
- **Accessibility** was reviewed by hand (labels, focus outline, keyboard, contrast); no automated audit (axe/Lighthouse) was run.
- **PDF text is not selectable or searchable**: glyphs are vector outlines (ADR-3). Document title metadata is set.
- **Not yet built (planned releases):** character families and inventory tables, transliteration/IPA, partial niqqud, furigana layout and vertical Japanese, CSV import and Anki export, stroke order (KanjiVG for Japanese), audio, handwriting canvas, recognition/recall/dictation/contrast modes, built-in vocabulary library. The app says so in each language's "About" panel.
- **Hebrew cursive**: printed letterforms only; no openly licensed modern cursive font was verified.
- **First load of Japanese** downloads an 8.7 MB font (Klee One); Noto Sans JP is 9.6 MB.
- **Pronunciation data**: the romanised readings in the starter samples were written by hand from standard sources and are labelled as sample data; they are not an official or verified dataset.
- Readings and meanings print in a small line above each word, not as true furigana/above-character annotations.
