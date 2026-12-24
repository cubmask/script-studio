# Script Studio

Printable handwriting and script-practice worksheets for 34 languages, grouped by region in the picker: **Europe** (French, German, Italian, Spanish, Danish, Swedish, Polish, Hungarian, Romanian, Greek, Russian), **Middle East** (Arabic, Hebrew, Persian, Turkish), **South Asia** (Hindi, Urdu, Punjabi in Gurmukhi and Shahmukhi), **East Asia** (Mandarin Chinese, Japanese, Korean), **Southeast Asia** (Indonesian, Tagalog, Thai, Vietnamese), **Africa** (Amharic, Somali, Swahili, Twi, Yoruba, Xhosa, Zulu) and the **Americas** (Brazilian Portuguese), from your own text. Runs entirely in the browser: nothing you type is uploaded.

**Release 1** (this version): custom native-script input · Characters / Words / Text modes · 13 writing guides with a recommended guide per script · configurable model, dark-trace, light-trace and blank positions with 0–100 % opacity and faded/outline/dotted tracing · rows per item · A4 and US Letter, portrait and landscape · title and Name/Date/Class header · page numbers · live preview with zoom and page navigation · vector PDF download · browser print · `word | reading | meaning` annotations printed verbatim · show/hide harakat and niqqud · presets, light/dark theme, desktop/tablet/phone layouts.

**Release 2**: a learning library of 116 sets (script inventories, character families, positional forms, vowels and marks, look-alikes, beginner words, numbers, days, phrases) · partial, hidden and progressive harakat, niqqud and Vietnamese tone marks · automatic romanisation where it is deterministic (Korean Revised Romanization, Hepburn for kana, Amharic) · readings above, below, beside, or in an answer key · native digits for Arabic, Persian and Thai.

**Release 3**: import CSV, TSV or TXT with automatic column matching (Native_Text, Transliteration, Pronunciation, English, Character_Family, Topic, Level, Source, Tags and common alternatives) · collections kept in the browser with search, tags, topics, levels and inline editing · duplicates never overwrite your readings · use any collection or filtered part in a worksheet, or save it as a learning set · Anki CSV export with eight card types · CSV export · preset files.

**Release 4**: verified stroke order for 6,984 Japanese kana and kanji from KanjiVG (worksheet strips and an animated demo); draft writing guides authored for Script Studio for Hebrew, Arabic, Persian, Urdu, Shahmukhi, Thai, Hindi, Punjabi, Amharic, Korean, Greek and Russian · activities: write from memory, recognition, dictation and trace-copy-recall, with answer keys · on-screen practice: a writing pad for mouse, touch and stylus with a stroke order and direction check, multiple-choice recognition and recall, and a dictation player using the device's own voices.

**21 alphabetic languages** (Latin, Cyrillic, Greek): one shared adapter (`src/languages/alphabetic.ts`) with Andika, Noto Sans and Noto Serif · learning sets for each (alphabet, capitals, diacritics, letter pairs, look-alikes, words, numbers, days, expressions, sentences) · hideable tone marks for Yoruba, stress marks for Russian and Tagalog, and tonos for Greek · optional romanisation for Russian (BGN/PCGN style) and Greek (ELOT 743) · Romanian cedilla letters converted to comma-below letters.

**Hindi, Urdu and Punjabi**: Hindi in Devanagari and Punjabi in Gurmukhi with a head-line (shirorekha) guide, conjuncts and subjoined letters kept in one grid cell, and optional letter-by-letter IAST transliteration · Urdu and Punjabi in Shahmukhi in Nastaliq (Noto Nastaliq Urdu, Gulzar) with a Nastaliq guide that has no Naskh tooth line, plus Noto Naskh for beginners · learning sets for each (alphabet, vowel signs, conjuncts or aspirates, numbers, days, words, expressions).

**Mandarin Chinese**: Simplified characters in the learning sets, with Traditional input also supported · a handwriting (kǎishū) font, LXGW WenKai GB, and Noto Sans SC · tián zì gé, mǐ zì gé and jiǔ gōng gé grids · automatic Hanyu Pinyin with tone marks, read by the surrounding word (pinyin-pro plus a list of neutral-tone words) · stroke order for 9,574 characters from Make Me a Hanzi, kept apart from the Japanese data · dictation playback never uses a Cantonese voice.

**Dialogues and stories from your corpus**: **Generate a dialogue or story from my words…** turns your text box or any collection (words, phrases and sentences) into a complete dialogue or a full story for recall testing. *Arrange my sentences* works offline: it picks the sentences that use the most of your words, keeps your order and alternates speakers. *Write new with Claude* writes new sentences around your words (any level, topic and length, with readings and English), using your own Anthropic API key; only then is your corpus sent to Anthropic, straight from the browser. Either result becomes a recall test in one click: **Fill the gaps** (corpus words blanked, a shuffled word bank, a row to write the line, answer key), write from memory, dictation, or read and trace. Scripts can be saved as collections and tested again later. In the text box, a dialogue line is `text | pronunciation | meaning | speaker | transliteration` (Settings can hide the pronunciation, transliteration or meaning separately) and words to test are marked `{like this}`.

## Quick start
```bash
npm ci
npm run dev          # http://localhost:5173
```
Build and checks:
```bash
npm test             # 531 unit/layout/PDF/corpus/practice/compose tests
npm run build        # type-check + production build in dist/
npm run test:e2e     # Chrome end-to-end (set CHROME_PATH if Chrome isn't at /usr/bin/google-chrome)
npm run samples      # writes sample PDFs for every language and mode to out/samples
```

## How it works
Text is shaped with **HarfBuzz** (WebAssembly) so Arabic joining, Thai and Hebrew mark stacking and Vietnamese double diacritics are exactly right; mixed-direction lines go through the Unicode bidi algorithm. A single layout model of vector primitives is drawn as SVG for the preview and as a vector PDF (glyph outlines as reusable Form XObjects) for download, so the two always match.

```
src/engine/      framework-free engine: fonts/shaping, content parsing, layout, SVG, PDF
src/languages/   one adapter per language (rules, fonts, guides, samples, capability notes)
src/library/     built-in learning sets per language, each with its source
src/translit/    romanisation: Korean RR, Japanese Hepburn (kana), Mandarin pinyin, Amharic, Devanagari and Gurmukhi (IAST)
src/corpus/      CSV/TXT import, collections, Anki export, preset files (no UI code)
src/practice/    stroke check, voice selection, quiz building (no UI code)
src/compose/     dialogue and story generation: corpus reading, offline arranger, Claude client, script <-> worksheet/collection
public/strokes/  ja/ KanjiVG stroke data (CC BY-SA 3.0), rebuilt by scripts/build-strokes.py;
                 zh/ Make Me a Hanzi centre lines (Arphic Public License), rebuilt by scripts/build-strokes-zh.py;
                 guides/<script>.txt holds the authored writing guides for other scripts
src/ui/          React workspace
tests/           Vitest suites        scripts/  e2e + sample rendering
public/fonts/    OFL fonts + licences docs/  analysis, requirements, architecture, UX, test report, deployment
```

**Adding a language:** create `src/languages/<id>.ts` implementing `LanguageAdapter`, put its fonts in `public/fonts/`, add it to `src/languages/index.ts` and the `LanguageId` type.

## Documents
1. [Reference analysis](docs/01-reference-analysis.md) · 2. [Requirements](docs/02-requirements.md) · 3. [Architecture](docs/03-architecture.md) · 4. [UX design](docs/04-ux-design.md) · 6. [Test report](docs/06-test-report.md) · 7. [Deployment](docs/07-deployment.md) · [Fonts and licences](FONTS.md)

## Not built yet
IPA, romanisation for Arabic, Persian, Urdu, Shahmukhi, Hebrew and Thai, schwa-deleting or tone-marking readings for Hindi and Punjabi, true furigana, vertical Japanese, teacher-checked stroke order for scripts other than Japanese and Chinese, and handwriting recognition are not built. The app says so rather than imitating them. PDF text is drawn as outlines, so it isn't selectable.

## Anki
In a collection, open **Manage…**, choose card types under **Anki cards** and download. Columns: Card_ID, Language, Script, Exercise_Type, Front, Back, Native_Text, Pronunciation, Transliteration, English, Character_Family, Difficulty, Tags. With Anki headers on (Anki 2.1.54+), Anki reads the separator, columns, tag column and deck from the file. Create a note type with those fields (Tags excepted), front template `{{Front}}`, back `{{FrontSide}}<hr id=answer>{{Back}}`, then File → Import. Card_IDs are stable, so re-importing updates notes rather than duplicating them. The app shows the same steps.
