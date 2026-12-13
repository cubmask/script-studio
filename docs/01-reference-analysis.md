# Part 1 — Reference website analysis

Reference: HanziPress Chinese Worksheet Generator (`hanzipress.com/chinese-worksheet-generator`), reviewed 13 Dec 2026 from the live page's content. The collapsed "More options" panel could not be opened in this review, so its contents are unknown.

## Existing functionality

| Area | What the reference does |
|---|---|
| Input | One text box (300-character cap with a counter), **Clear** (gives a blank sheet), textbook lesson loader (Integrated Chinese, New HSK Course, New Practical Chinese Reader), presets (Tang poems, Shijing, Analects). |
| Output mode | Characters · Words · Text. |
| Grids | Tianzige (cross), Mige (cross + diagonals), Square. Grid sizes XS–XL (about 15–27 mm, default 18.6 mm). |
| Practice unit | Per character / whole word. Rows per character 1–4. |
| Header | Name · Date · Class, custom title, or none. |
| Annotations | Tone-marked pinyin in Words/Characters modes, with word-level segmentation for context-correct readings (长城 cháng vs 行长 háng). Characters mode lists every reading. |
| Stroke order | Optional breakdown pages: two characters per page with readings, meaning, common words and a step-by-step row with the newest stroke in red. |
| Preview | Live in-browser drawing that updates with each setting, with a page indicator. |
| Output | Share, Download (100% vector PDF). Free, no account. |

## User workflow
Type or load text → pick output mode → pick paper, grid, size, rows and header → watch the preview → download the PDF.

## Rendering capabilities
Vector PDF, fixed CJK square grids, light tracing guides on every sheet, pinyin above cells. Everything assumes one character = one square cell = one syllable.

## Features to replicate (all done in Release 1 unless marked)
Three output modes · grid styles and sizes · rows per item · header options · live preview with page indicator · vector PDF · clear → blank sheet · no account · whole-word practice. Readings: R1 prints readings the user supplies; automatic readings are R2. Stroke-order pages: R4, only with verified data. Textbook/preset loaders: R2 (built-in learning library).

## Features that need language-specific adaptation
- **Grid model.** Square cells only fit CJK, Hangul and (optionally) Ethiopic. Arabic and Persian join, so they need writing *lines* with baseline, tooth and ascender/descender guides; Hebrew, Thai and Vietnamese need line guides sized to their mark stacks.
- **Direction.** Arabic, Persian and Hebrew fill rows right to left, and mixed digits/Latin need the Unicode bidi algorithm.
- **Shaping.** Arabic/Persian contextual forms and ligatures, Thai and Hebrew mark stacking, Vietnamese double diacritics. Hanzi needs none of this.
- **Segmentation.** Thai and Japanese have no spaces (dictionary segmentation); Vietnamese spaces separate syllables, not words.
- **Readings.** Pinyin is near-deterministic; kanji readings, unpointed Hebrew and Arabic vowels, and Thai tones are not, so readings must be user-supplied or verified.
- **Diacritic layers.** Harakat and niqqud must be switchable; Vietnamese tone marks must never be stripped together with vowel-quality marks.

## Proposed enhancements
Configurable model / dark-trace / light-trace / blank counts with opacity 0–100% and outline or dotted tracing · guides auto-fitted to each font's real letter heights · writing-line guides for connected scripts · `word | reading | meaning` input so the user's own readings print · RTL layout · local presets · light/dark UI · print from the browser · same layout model for preview and PDF (so they match by construction).
