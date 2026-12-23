# Part 2 — Product requirements

Priority: **M** must (Release 1), **S** should (R2–R3), **C** could (R4+). Status: ✅ done and tested in R1, ◐ partial, ⏳ planned.

| ID | Feature | Description | Priority | Acceptance criteria | Status |
|---|---|---|---|---|---|
| FR-01 | Language selection | Arabic, Hebrew, Persian, Thai, Vietnamese, Amharic, Korean, Japanese | M | All eight selectable; each loads its own fonts, direction and guides | ✅ |
| FR-02 | Custom native text | Type, paste or open a .txt file | M | Any Unicode text in the script is accepted, NFC-normalised, and printed unchanged | ✅ |
| FR-03 | Character mode | Extract letters/graphemes, optional de-duplication preserving order | M | Marks stay with their base; duplicates removed only when enabled | ✅ |
| FR-04 | Word mode | One item per line/comma, or automatic word segmentation (ICU for Thai, Japanese) | M | Arabic/Persian words stay joined; Vietnamese multi-syllable lines stay whole | ✅ |
| FR-05 | Text mode | Paragraphs wrapped to the page, model + trace + blank rows | M | No line exceeds the content width; RTL lines right-aligned | ✅ |
| FR-06 | Writing guides | 13 guides: 6 cell (square, cross, diagonal, nine, genkō, syllable-block) and 7 line (baseline, ruled, four-line, three-line, connected, Thai zones, blank) | M | Recommended guide per language/mode; cell grids not forced on connected scripts (warning if chosen) | ✅ |
| FR-07 | Graduated practice | Model, dark-trace, light-trace and blank counts; opacity 0–100%; faded / outline / dotted tracing | M | Positions appear in that order; RTL from the right | ✅ |
| FR-08 | Repetitions / rows | Rows per item 1–8 | M | Sequence continues across rows | ✅ |
| FR-09 | Paper | A4 and US Letter, portrait and landscape, margins 5–30 mm | M | PDF page size equals paper size | ✅ |
| FR-10 | Pagination | Automatic, keeps each item's practice block together | M | No glyph outside margins; no block split when it fits on a page | ✅ |
| FR-11 | Header/footer | Title, Name/Date/Class, page numbers | M | Configurable on/off | ✅ |
| FR-12 | Live preview | Debounced auto-update, page navigation, zoom, fit, full screen | M | Preview uses the same layout model as the PDF | ✅ |
| FR-13 | PDF download | Vector, shaped outlines, no screenshots | M | Valid PDF, page count and size match preview | ✅ |
| FR-14 | Print | Browser print of vector SVG pages at exact paper size | M | Print dialog opens with correct page size | ◐ (not tested on a physical printer) |
| FR-15 | Diacritic visibility | Show/hide harakat (Arabic, Persian) and niqqud (Hebrew) | M | Maddah/hamza kept; letters unchanged | ✅ |
| FR-16 | User readings | `text | reading | meaning` printed above the row | M | Stored and printed verbatim, never overwritten | ✅ |
| FR-17 | Presets & persistence | Settings, text per language, named presets in localStorage | S | Survive reload; nothing sent to a server | ✅ |
| FR-18 | Themes & responsive UI | Light/dark; desktop 3-pane, tablet 2-pane, phone tabs | M | No horizontal overflow at 390–1440 px | ✅ |
| FR-19 | Honest capability notices | Per-language notes on stroke order, transliteration, audio | M | Unsupported features stated, never faked | ✅ |
| FR-20 | Character families & inventories | Arabic positional tables, Amharic 7-order tables, Thai classes, jamo sets, kana tables | S | Verified against cited references | ✅ R2: 116 built-in sets (65 Unicode-chart inventories, 49 authored beginner sets, each labelled with its source) |
| FR-21 | Transliteration & pronunciation | Revised Romanisation, Hepburn, Persian romanisation, IPA where reliable | S | Algorithmic only where deterministic; ambiguous readings asked of the user | ◐ R2: Korean RR, Japanese Hepburn (kana only), Amharic (SERA-style learner romanisation). Arabic, Persian, Hebrew, Thai and Vietnamese are not romanised automatically, with the reason shown; IPA not offered |
| FR-22 | Partial niqqud / progressive vowelling | Pointed → unpointed sequences | S | Same vocabulary in both forms on one sheet | ✅ R2: show / partial / hide / progressive for Arabic, Persian, Hebrew; tone marks for Vietnamese |
| FR-23 | Furigana layout, vertical Japanese | | S | | ◐ R2: readings above, below, beside or in an answer key; true per-character furigana and vertical text not built |
| FR-24 | CSV import with column mapping | UTF-8, native text, mapping of alternate headers | S | Round-trips all fields | ✅ R3: CSV, TSV and TXT; separator detection; header detection; per-column mapping; script check; tested with native-script files in all 8 languages |
| FR-25 | Anki CSV export | Schema from the brief | S | Imports into Anki | ◐ R3: schema, Anki 2.1.54+ file headers and stable Card_IDs built and tested; not yet imported into a real Anki install |
| FR-26 | Stroke-order demos | KanjiVG (CC BY-SA) for kana/kanji; others only with verified data | C | No invented sequences | ✅ R4: Japanese kana and kanji (6,984 characters) from KanjiVG; worksheet strips and an animated demo. Other non-Latin scripts: draft writing guides authored for Script Studio (public/strokes/guides), labelled as drafts not yet checked by a teacher, with the font's letter drawn faintly behind |
| FR-27 | Audio | Web Speech API with per-language voice detection | C | Disabled with a message when no voice | ✅ R4: per-language voice check, consent before online voices; playback not tested with a real voice here (the test browser has none) |
| FR-28 | Handwriting canvas | Pointer/stylus canvas, undo, clear, compare | C | Separate from recognition | ✅ R4: pen with pressure, palm rejection, eraser, undo, clear, model reveal, saved attempts beside the model, PNG; stroke order/direction check for single Japanese characters |
| FR-29 | Recognition / recall / dictation / contrast modes | | C | | ◐ R4: recall, recognition, dictation and progressive worksheets with answer keys; on-screen quiz and dictation player. Contrast (look-alike) worksheets use the R2 similar-character sets in trace mode; no dedicated contrast layout |
| NFR-01 | Local-first privacy | All shaping, layout and PDF in the browser; no network calls except same-origin fonts | M | Verified: no third-party requests | ✅ |
| NFR-02 | Licensing | Only OFL fonts, MIT/Apache code | M | Licences shipped in `public/fonts/licenses` | ✅ |
| NFR-03 | Extensibility | New language = one adapter + fonts | M | No language rules in UI or engine | ✅ |
| NFR-04 | Accessibility | Labels, focus rings, keyboard use, contrast, 40 px targets | M | Manual review | ◐ (no automated audit tool run) |

## Release 1 acceptance criteria (from §17 of the brief)
1 eight languages ✅ · 2 custom text ✅ · 3 character/word/sentence sheets ✅ · 4 RTL ✅ · 5 contextual shaping ✅ · 6 combining marks ✅ · 7 language guides ✅ · 8 configurable positions ✅ · 9 preview updates ✅ · 10 downloadable PDF ✅ · 11 legible PDF ✅ on screen raster; physical print not verified · 12 imported vocabulary preserved ✅ for typed/.txt input, CSV is R3 · 13 honest notices ✅ · 14 layouts ✅ · 15 source and docs ✅ · 16 end-to-end validation ✅ · 17 extensible architecture ✅.

## Release 2 additions
| ID | Requirement | Status |
|---|---|---|
| FR-30 | Annotation position: above, below, beside the row, or an answer key at the end | ✅ |
| FR-31 | Native digits on request (Arabic-Indic, Persian, Thai) | ✅ |
| FR-32 | Library sets load into the editor or append to it, with source shown | ✅ |
| FR-33 | No exam (JLPT, TOPIK) labels on any list, since no official list is bundled | ✅ |

## Release 3 additions
| ID | Requirement | Status |
|---|---|---|
| FR-34 | Collections per language, stored in the browser (IndexedDB), surviving reloads | ✅ |
| FR-35 | Duplicate handling: an existing entry's readings and meanings are never overwritten; empty fields are filled; differences are listed | ✅ |
| FR-36 | Search and filter by tag, topic, level and character family; inline editing; add and delete entries | ✅ |
| FR-37 | Extract words or characters from the editor text into a collection | ✅ |
| FR-38 | Use a collection (or a filtered part) in a worksheet, with its name as the title; save a filtered part or the editor text as a new learning set | ✅ |
| FR-39 | Collection CSV export with the brief's column names, UTF-8 with BOM | ✅ |
| FR-40 | Anki card types: Character → Sound, Sound → Character, Character → Meaning, Word → Pronunciation, Word → Meaning, Writing from memory, Confusion pairs, Sentence reading | ✅ |
| FR-41 | Preset export and import as a JSON file, with unknown or mistyped settings dropped | ✅ |

## Release 4 additions
| ID | Requirement | Status |
|---|---|---|
| FR-42 | Stroke-order strip per item on worksheets: one box per stroke, earlier strokes grey, current stroke highlighted, start dot, direction arrow, number; preview and PDF | ✅ |
| FR-43 | Activities: trace, write from memory, recognition, dictation, progressive (trace → copy → recall), each with an answer key where it has answers | ✅ |
| FR-44 | Practice window: Write (canvas + stroke demo), Recognise and recall (multiple choice from the learner's own data), Listen and write (dictation player) | ✅ |
| FR-45 | Stroke check reports order, count and direction only, and says it is not handwriting recognition | ✅ |

## Hindi, Urdu and Punjabi additions
| ID | Requirement | Status |
|---|---|---|
| FR-46 | Hindi (Devanagari): two OFL fonts, head-line guide, conjuncts and reordered vowel signs from the shaper, conjuncts kept in one cell, Devanagari digits | ✅ |
| FR-47 | Urdu: Nastaliq by default (Noto Nastaliq Urdu, Gulzar) plus Naskh, Nastaliq guide without a Naskh tooth line, taller rows, Urdu digit forms, aʿrāb layer | ✅ |
| FR-48 | Punjabi in Gurmukhi (default) and Shahmukhi (separate entry, Nastaliq), subjoined letters kept in one cell, ݨ covered | ✅ |
| FR-49 | Optional letter-by-letter transliteration for Devanagari and Gurmukhi, labelled as a spelling key and not a pronunciation guide; none for Urdu and Shahmukhi | ✅ |
| FR-50 | Learning sets for all four; Shahmukhi deliberately limited to content that can be stated confidently | ✅ |
| FR-51 | Audio never uses a Gurmukhi voice for Shahmukhi or the reverse | ✅ |

## 21 alphabetic languages and region grouping

| ID | Requirement | Status |
|---|---|---|
| FR-50 | French, German, Italian, Spanish, Brazilian Portuguese, Danish, Swedish, Polish, Hungarian, Romanian, Turkish, Indonesian, Tagalog, Swahili, Somali, Yoruba, Twi, Xhosa, Zulu (Latin), Russian (Cyrillic) and Greek, each with a learning library of at least 8 categories | ✅ |
| FR-51 | Language picker grouped by region: Europe, Middle East, South Asia, East Asia, Southeast Asia, East / West / Southern Africa, Americas | ✅ |
| FR-52 | Hideable tone marks (Yoruba), stress marks (Russian, Tagalog) and tonos (Greek) that never remove letters (ẹ ọ ṣ, ё й, ϊ, ñ stay) | ✅ |
| FR-53 | Optional romanisation for Russian (BGN/PCGN style) and Greek (ELOT 743) | ✅ |
