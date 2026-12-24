# Part 6 — Test report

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

---

# Release 2 — language intelligence

Run on 13 Dec 2026, same environment. Evidence: `docs/evidence/r2/`.

## Summary
| Suite | Command | Result |
|---|---|---|
| Unit, layout and PDF tests (R1 + R2) | `npm test` | **132 / 132 passed** (69 R1, 63 R2) |
| Type check and production build | `npm run build` | Pass |
| End-to-end, R1 checks | `npm run test:e2e` | 24 / 24 language × mode runs, 4 / 4 layouts, 0 console errors |
| End-to-end, every built-in library set loaded through the UI | part of e2e | **116 / 116** render with glyphs and no warnings |
| End-to-end, R2 feature runs with PDF download | part of e2e | 9 / 9 (Korean RR above / beside / answer key, Japanese rōmaji, Amharic family table, Arabic positional forms, Hebrew progressive niqqud, Vietnamese tones hidden, Thai digits) |
| Visual inspection of the R2 PDFs | `docs/evidence/r2/contact-sheet.png` | Pass |

## Per-language results (Release 2 features)
| Language | Library | Marks control | Romanisation | Result |
|---|---|---|---|---|
| Arabic | 15 sets: alphabet, positional forms (ZWJ-forced), shape families, non-joining letters, harakat, lām-alif, words, numbers, days, phrases | Show / keep shadda and tanwīn / hide / progressive | Not automatic (unvowelled text hides vowels); library words carry hand-checked readings | **Pass** |
| Hebrew | 11 sets incl. final forms and look-alikes | Show / keep dagesh and shin-sin dots / hide / progressive | Not automatic; niqqud never added automatically | **Pass** |
| Persian | 12 sets incl. پ چ ژ گ and ZWNJ words | As Arabic | Not automatic | **Pass** |
| Thai | 16 sets incl. middle / high / low consonant classes, vowels, tone marks, digits | n/a | Not automatic (tones and hidden vowels need a dictionary) | **Pass** |
| Vietnamese | 14 sets incl. tones and vowel letters | Tone marks show / hide / progressive (vowel letters ă â ê ô ơ ư kept) | Not applicable (Latin script) | **Pass** |
| Amharic | 15 sets: 34 core families × 7 orders, family table, each order, labialised forms, homophones, numerals | n/a | Automatic learner romanisation (ä u i a e ə o) | **Pass** |
| Korean | 15 sets: jamo, double consonants, 가–하 grid, batchim, words | n/a | Automatic Revised Romanization with liaison, nasalisation, ㄹ and ㅎ rules (44 cases tested) | **Pass** |
| Japanese | 18 sets: kana tables, dakuten, yōon, radicals, kanji with on/kun readings, compounds | n/a | Automatic Hepburn for kana only; kanji are never guessed | **Pass** |

## Limitations found in Release 2
- Automatic Amharic romanisation cannot know where the sixth order is silent inside a word (for example አንድ comes out as "anəd"); type your own reading after a `|` when that matters.
- Japanese romanisation needs kana. Kanji-only items get no automatic reading unless one is typed.
- Readings print as a line above, below or beside the item; they are not placed over individual characters as true furigana.
- Library vocabulary was written for this app from common beginner material and is labelled as such. It is not an official or exam list.
- Arabic positional forms are produced by forcing joins with ZWJ; this matches what the font draws in real words but isn't a separate dataset.

---

# Release 3: corpus management

Run on 13 Dec 2026 in the same environment. Evidence is in `docs/evidence/r3/`. The test CSV/TSV/TXT files are in `tests/fixtures/`.

## Summary
| Suite | Command | Result |
|---|---|---|
| Unit, layout, PDF and corpus tests (R1 + R2 + R3) | `npm test` | **165 / 165 passed** (33 new for R3) |
| Type check and production build | `npm run build` | Pass |
| End-to-end, earlier releases | `npm run test:e2e` | R1 24 / 24, R2 116 / 116 library sets + 9 / 9 features, 0 console errors |
| End-to-end import of a native-script file in each language, through the real file picker, then into a worksheet | part of e2e | **8 / 8**: every row imported, no script warnings, the worksheet renders with no warnings |
| Re-import of the same file into the same collection | part of e2e | 0 entries added; existing data kept |
| Collections after a page reload (IndexedDB) | part of e2e | Kept |
| Anki CSV download (Japanese, Amharic) | part of e2e | Starts with Anki headers (no BOM), 13 columns, card counts match the dialog |
| Preset export, delete and re-import | part of e2e | Pass |
| Collection manager on a 390 px phone | part of e2e | No horizontal overflow |

## Per-language import results
| Language | Test file (what it exercises) | Rows | Script check | Worksheet from collection | Result |
|---|---|---|---|---|---|
| Arabic | `arabic.csv`: semicolon separator, fully vowelled words, space-separated tags | 4 / 4 | Pass | Renders, readings above | **Pass** |
| Hebrew | `hebrew.csv`: lowercase headers, quoted comma, a quoted field with a line break, niqqud | 4 / 4 | Pass | Renders; the line break is shown as a space | **Pass** |
| Persian | `persian.csv`: ZWNJ inside می‌خواهم | 3 / 3 | Pass | ZWNJ kept, joins correctly | **Pass** |
| Thai | `thai.tsv`: tab separator, "Romanisation" header alias, consonant classes as families | 5 / 5 | Pass | Renders, stacked marks intact | **Pass** |
| Vietnamese | `vietnamese.csv`: six-tone minimal set ma má mà mả mã mạ | 9 / 9 | Pass | Renders, tone marks intact | **Pass** |
| Amharic | `amharic.csv` + `amharic.txt`: fidel families, the bar syntax in TXT | 6 / 6 | Pass | Renders in cells | **Pass** |
| Korean | `korean.csv`: UTF-8 BOM, CRLF, "Word/Reading/Meaning" headers, quoted tag list | 4 / 4 | Pass | Renders | **Pass** |
| Japanese | `japanese.csv`: "Kanji/Kana/Romaji/Meaning" headers | 4 / 4 | Pass | Prints "みず · mizu" readings | **Pass** |

## What the automated tests check (R3)
- CSV: delimiter detection; BOM; CRLF; doubled quotes; quoted separators and line breaks; write → read round trip.
- Mapping: all the brief's headers; alternatives such as Kanji, Kana, Romaji, Word, Reading and Meaning; files without a header row use the native | reading | meaning order; a data row that happens to contain the word "book" is not taken as a header.
- Import keeps the exact values (NFC only), skips and counts rows with no native text, and flags rows with no text in the selected script.
- Merge: existing readings and meanings are never overwritten; empty fields are filled; differences are reported; NFC and NFD spellings count as the same entry; "keep both" is available; the input is not mutated.
- Filters, facets, CSV export that re-imports to identical data, worksheet text, store isolation.
- Anki: character, word and sentence classification in spaced and unspaced scripts; exact header lines; 13 columns; stable and unique Card_IDs; skipped-card counts; confusion pairs within a family; Vietnamese tone minimal pairs.
- Preset files: round trip; unknown or mistyped settings and unknown languages are dropped; clear errors for other files.

## Not tested / limitations (R3)
- The Anki file has **not been imported into a real Anki installation** here. The format follows the Anki manual's text-import headers (2.1.54+) and is checked by tests; please try one import.
- Non-UTF-8 files (for example a CSV saved by older Excel in a legacy code page) are rejected with a message asking for "CSV UTF-8". They are not converted.
- Collections live in this browser only. There is no sync between devices; use CSV export/import or preset files to move them.
- Large files: tested with small fixtures only. Files over 20 MB are refused. The manager shows the first 300 rows, while exports and worksheets use all rows.
- Confusion-pair cards need a Character_Family value and a reading; the app does not guess which characters look alike.

---

# Release 4: advanced practice

Run on 13 Dec 2026 in the same environment. Evidence is in `docs/evidence/r4/`.

## Summary
| Suite | Command | Result |
|---|---|---|
| All unit tests (R1–R4) | `npm test` | **187 / 187 passed** (22 new for R4) |
| Type check and production build | `npm run build` | Pass |
| End-to-end, earlier releases | `npm run test:e2e` | All R1–R3 checks still pass, 0 console errors |
| Stroke-order strips in the preview (永 5, 書 10, き 4 strokes) | part of e2e | 80 / 80 cumulative stroke paths drawn; PDF downloaded |
| Activities × languages (Arabic, Thai, Korean, Japanese × recall, recognition, dictation, progressive) | part of e2e | **16 / 16** render with an answer key and no unexpected warnings |
| Writing pad, 十 drawn with the mouse in the right order and direction | part of e2e | Both strokes reported as matching |
| Writing pad, vertical stroke drawn first and upwards | part of e2e | Reported as stroke 2, drawn the opposite way, with 1 stroke still to write |
| Save attempt and compare with the model | part of e2e | Pass |
| Quiz answer and feedback | part of e2e | Pass |
| Voice check | part of e2e | The headless browser has no Japanese voice: the app says so and disables dictation playback |
| Practice window on a 390 px phone | part of e2e | No overflow |

## Per-language results (Release 4)
| Language | Stroke order | Activities (recall / recognition / dictation / progressive) | Writing pad | Audio | Result |
|---|---|---|---|---|---|
| Japanese | KanjiVG, 6,984 kana and kanji; strip, demo and stroke check | Pass (e2e + unit) | Pass, including the stroke check | Voice check works; no voice here to play | **Pass** |
| Korean | Not available (no verified open dataset); stated in the app | Pass (e2e + unit) | Pass (unit + layout) | As above | **Pass** |
| Arabic | Not available; stated | Pass (e2e + unit), RTL recognition layout | Pass | As above | **Pass** |
| Thai | Not available; stated | Pass (e2e + unit) | Pass | As above | **Pass** |
| Hebrew, Persian, Vietnamese, Amharic | Not available; stated | Pass (unit: all four activities in every language, no warnings, nothing off the page) | Pass | As above | **Pass** |

## What the automated tests check (R4)
- SVG paths: relative, smooth and quadratic commands become absolute cubics; sampling runs from start to end.
- KanjiVG data: standard stroke counts (永 5, 水 4, 書 10, あ 3, 学 8, 校 10, 日 4, 本 5, き 4); writing direction (日's first stroke goes down, 一 goes left to right); uncovered characters return nothing.
- Strips: one box per stroke with cumulative strokes, start dots, SVG and PDF output. They are off by default and never drawn for languages without data, and a warning names any characters without data.
- Activities: recall prompts and a key, with items that lack prompts counted in a warning; dictation hides the items and lists all of them in the key; recognition shows the item once with sound and meaning fields; progressive has three parts with strips only in the trace part; trace output is identical to before; all activities work in all 8 languages.
- Stroke check: right order and direction accepted; reversed, swapped, missing and extra strokes reported.
- Voices: a language match is required (including the legacy Hebrew code iw), and a voice in another language is never used.
- Quiz: the right answer is always among unique options, items without the needed field are skipped, and a seed gives the same questions.

## Fixed during this release
- The end-to-end script could report success after an exception, because its `finally` block exited the process. It now records exceptions as failures. The R1–R3 runs above had printed every step to the end, so they were not affected.

## Not tested / limitations (R4)
- **Audio was not heard.** The test browser has no voices, so only the voice check and the disabled state were verified. Real playback depends on the voices installed on each device. Many Android and desktop systems lack Amharic, Persian or Hebrew voices, and some voices are online (the app asks before using them).
- **Stylus and touch** were not tested on real devices. The pad uses Pointer Events with pressure and palm rejection, and was tested with a mouse in desktop Chrome.
- **Stroke check** compares only where each stroke starts and ends (order, count, direction). It is not handwriting recognition and does not judge shape or proportions.
- **Stroke order** exists only for Japanese. KanjiVG follows Japanese school conventions, and a few characters have accepted variant orders.
- Contrast (look-alike) practice uses the similar-character library sets in trace or recall mode; there is no dedicated side-by-side contrast layout.
- Saved handwriting attempts last for the session (with PNG download); they are not stored in collections.

# Hindi, Urdu and Punjabi

Run on 13 Dec 2026 in the same environment. Evidence is in `docs/evidence/indic/`.

## Summary
| Suite | Command | Result |
|---|---|---|
| All unit tests | `npm test` | **232 / 232 passed** (19 new in `tests/indic.test.ts`; existing per-language tests now run all 12 languages) |
| Type check and production build | `npm run build` | Pass |
| End-to-end | `npm run test:e2e` | All earlier checks pass; the 4 new languages × 3 modes render and download a PDF; all 48 new library sets render with no warnings; 0 console errors |
| Visual check of PDFs (pdftoppm) | manual | Conjuncts, reph, reordered i-signs, pairin letters and Nastaliq joining look right; guides line up with the letters |

## What the automated tests check
- Shaping in all six new fonts: क्ष forms one glyph; कि and ਕਿ draw the vowel sign first; ਪ੍ਰ attaches below; Nastaliq joins and uses Urdu digit forms for ۴ ۶ ۷.
- Grid cells: क्षत्रिय → क्ष · त्रि · य; ਸ੍ਰੀ stays one cell (ICU splits it, so the adapter joins it); ਪੜ੍ਹ → ਪ · ੜ੍ਹ.
- Transliteration cases for both scripts, including nukta letters typed either way, addak, tippi and bindi, carriers and digits.
- Head-line guide: its strongest line is the head line, above the baseline. Nastaliq guide: five lines per row.
- Every font × every allowed guide × every mode renders without warnings; every page stays inside the margins.
- Voices: Gurmukhi and Shahmukhi voices are never swapped, and Urdu is never used for Hindi or the reverse.

## Fixed during this work
- Text mode measured lines by advance width only. Nastaliq ink overhangs its advance, so an Urdu line ran 1.4 pt past the right margin. Lines are now measured and placed by ink as well.
- Tracing copies used transparency, so the head lines of Devanagari and Gurmukhi (and Arabic joins) showed darker patches where glyphs overlap. Copies are now drawn in a solid lighter grey, in both the preview and the PDF.

## Not tested / limitations
- No native speaker reviewed the learning sets. Readings are learner romanisations, not a standard.
- Transliteration keeps every inherent "a" (कमल → kamala) and does not mark Punjabi tone, by design; it is a spelling key.
- Nastaliq rows are sized to the tallest word in the content, so with steep words the letters are smaller in the row.
- Audio for these languages was not heard (no voices in the test browser).

# 21 alphabetic languages and region grouping

Run on 15 Dec 2026 in the same environment. Evidence is in `docs/evidence/alphabetic/`.

| Suite | Command | Result |
|---|---|---|
| All unit tests | `npm test` | **450 / 450 passed** (37 new in `tests/alphabetic.test.ts`; existing per-language tests now run all 33 languages) |
| Type check and production build | `npm run build` | Pass |
| End-to-end | `npm run test:e2e` | All earlier checks pass; the 21 new languages × 3 modes render and download a PDF; every new library set renders; 0 console errors |
| Visual check | manual | Stacked Yoruba marks (ẹ́, ọ̀), Polish ogonek, Greek tonos and Cyrillic print correctly; the grouped picker fits desktop and phone |

## What the automated tests check
- Every language appears in exactly one region; alphabet letter counts (French 26, German 30, Russian 33, Greek 24, Turkish 29, Hungarian 44 with double letters, Filipino 28 with ng, Yoruba 25 with gb ...).
- Turkish capitals use İ; German capitals use ẞ; Romanian ş/ţ become ș/ț.
- Hiding marks removes only tone or stress marks.
- Russian and Greek romanisation cases (Щука → Shchuka, ευχαριστώ → efcharistó, Αγγλία → Anglía).
- Voices: pt-BR is preferred for Brazilian Portuguese; fil-PH voices serve Tagalog.

## Not tested / limitations
- No native speaker reviewed the 21 learning sets.
- Russian uses printed letterforms; the joined school cursive is not available as an openly licensed font.
- Audio for these languages was not heard (no voices in the test browser).

## Mandarin Chinese (December 2026)
- `tests/mandarin.test.ts`: pinyin (readings by context, neutral tones, apostrophes, erhua, punctuation), every typed reading in the 20 learning sets checked against the automatic pinyin, stroke counts and Chinese versus Japanese order, font coverage, CSV import, voice choice.
- End-to-end: all three modes, PDF download and all 20 learning sets render with no warnings.
- Known: the 9 "Answer key" end-to-end checks that fail on `main` still fail; none of them involve Mandarin.
- Not checked: the learning sets have not been reviewed by a native speaker, and no Mandarin voice was available to test audio.
