# Part 3 — Solution architecture

## System context
```mermaid
flowchart LR
  user([Learner / teacher]) -->|text, settings| app[Script Studio<br/>static web app in the browser]
  app -->|vector PDF download| user
  app -->|print dialog| printer[(Printer)]
  host[(Static host or local server)] -->|HTML, JS, WASM, fonts| app
  app -.->|localStorage: settings, texts, presets| store[(Browser storage)]
```
There is no backend. All text processing, shaping, layout and PDF creation run in the browser, so a learner's material never leaves the device.

## Logical components
```mermaid
flowchart TB
  subgraph UI[UI — React]
    CP[ContentPanel] --- SP[SettingsPanel] --- PP[PreviewPanel]
  end
  subgraph Engine[Engine — framework-free TypeScript]
    C[content.ts<br/>parse, segment, dedupe]
    L[layout.ts<br/>guides, rows, pagination]
    F[fonts.ts<br/>HarfBuzz shaping + bidi]
    S[svg.ts<br/>preview renderer]
    P[pdf.ts<br/>vector PDF renderer]
  end
  subgraph Lang[Language adapters]
    A1[arabic] & A2[hebrew] & A3[persian] & A4[thai] & A5[vietnamese] & A6[amharic] & A7[korean] & A8[japanese]
  end
  UI --> C --> L
  L --> F
  L --> M[(DocumentModel<br/>pages of primitives)]
  M --> S --> PP
  M --> P --> PP
  Lang --> C & L
  Fonts[(OFL fonts)] --> F
```

## Worksheet-generation flow
1. **Input** (text, `word | reading | meaning` lines) → `adapter.normalize` (NFC; composes Vietnamese diacritics and Hangul jamo).
2. Optional native digits (`toNativeDigits`) and `adapter.stripMarks(text, 'all' | 'partial')` (harakat, niqqud, Vietnamese tone marks). Progressive mode emits each item twice, pointed then bare.
3. **Units** by mode: `adapter.characters` (letter graphemes), list items or `adapter.words` (ICU segmentation for Thai/Japanese), or paragraphs.
4. **Metrics**: the chosen font's ink extents for the adapter's reference letters (body, ascender, descender) and every unit, so guides fit the real letters and no mark clips.
5. **Layout**: the guide decides cell rows (one grapheme per cell) or line rows (one shaped run per slot). Slots get kinds model → dark → light → blank; RTL fills from the right.
6. **Annotations** (user reading, automatic romanisation, meaning) go above, below or beside the row, or are collected into answer-key pages after the body.
7. **Pagination** keeps each item's block together.
8. The **DocumentModel** (lines, rects, positioned glyph ids) is drawn by `svg.ts` for the preview and `pdf.ts` for export, so they cannot disagree.

## Language-adapter architecture
`src/languages/types.ts` defines `LanguageAdapter`: direction, ISO script, BCP-47 locale, joining flag, em-box flag, fonts (with licence and source), recommended guide per mode, allowed guides, guide metric reference letters, optional marks layer (`marks` labels and notes, `stripMarks(text, level)`), optional `transliteration` scheme (`name`, `note`, `romanize(unit)` returning null when it cannot be sure), optional native `digits`, a `library` of learning sets, `normalize`, `characters`, `words`, `cells`, capability flags (stroke order, transliteration, audio, each with an honest note), notes, samples and size defaults. The engine and UI never branch on a language id. To add a language: write one adapter, drop its fonts in `public/fonts`, register it in `src/languages/index.ts`. Hindi, Urdu and both Punjabi scripts were added this way; the only engine changes were two line guides (`headline`, `nastaliq`), ink-based line measuring in text mode, and opaque tracing colours.

## PDF-generation architecture
- **Shaping:** HarfBuzz (WebAssembly, `harfbuzzjs`) applies OpenType GSUB/GPOS for every script — joining, ligatures, mark positioning, stacking.
- **Bidi:** `bidi-js` (UAX #9) splits mixed-direction lines into runs; each run is shaped in its direction and runs are reordered visually (rule L2).
- **Vector output:** each glyph outline from HarfBuzz becomes a PDF Form XObject (quadratic curves converted to cubic), drawn with a transform per placement. Repeated characters reuse one XObject, so a full page of tracing costs ~20–50 KB. Streams are Flate-compressed; opacity uses ExtGState. Written with `pdf-lib` low-level APIs.
- **Trade-off:** text is drawn as outlines, so it is not selectable or searchable in the PDF (see ADR-3).

## Data model
```ts
WorksheetConfig { language, mode, guide|'auto', fontId, paper, orientation, marginMm, cellMm, rowHeightMm,
  glyphScale, slotGap, rowsPerUnit, modelCount, darkTraceCount, lightTraceCount, blankCount,
  darkOpacity, lightOpacity, traceStyle, marks: show|partial|hide|progressive, dedupe, header, title, pageNumbers,
  annotation: above|below|beside|key|none, transliterate, nativeDigits }
ContentUnit { text; reading?; meaning?; auto? }   // reading/meaning kept verbatim; auto = generated romanisation, never overwrites reading
LibrarySet { id; title; category; mode; lines; source }
DocumentModel { pages: PageModel[]; title; warnings; guide }
PageModel { width; height; items: (LinePrim | RectPrim | GlyphsPrim)[] }   // pt, y down
GlyphsPrim { fontKey; scale; glyphs: {gid,x,y}[]; color; opacity; style: fill|outline|dotted; text }
```
Worksheet config gained `activity` (trace | recall | recognition | dictation | progressive) and `strokeOrder` in R4.

Persistence (localStorage): `ss.config`, `ss.texts` and `ss.titles` (per language), `ss.presets`, `ss.theme`. Collections (R3) live in IndexedDB (`script-studio` → `collections`), one record per collection:
```ts
Collection { id; language; name; entries: CorpusEntry[]; created; updated }
CorpusEntry { id; native; transliteration?; pronunciation?; english?; family?; topic?; level?; source?; tags: string[] }
```

## Component responsibilities
| Component | Responsibility |
|---|---|
| `engine/fonts.ts` | Load fonts, shape with HarfBuzz, bidi line shaping, glyph extents/paths, caches |
| `engine/content.ts` | Parse input lines and annotations, build units per mode, de-duplicate |
| `engine/layout.ts` | Guide resolution, script metrics, cell and line rows, header/footer, pagination, warnings |
| `engine/svg.ts` | DocumentModel page → SVG (`<use>` of shared glyph paths) |
| `engine/pdf.ts` | DocumentModel → vector PDF |
| `engine/generate.ts` | Public API: `ensureFonts`, `generate` |
| `corpus/csv.ts` | RFC 4180 parse/write, delimiter detection, BOM |
| `corpus/mapping.ts` | Header aliases → fields, header detection, positional fallback |
| `corpus/collections.ts` | Row/TXT import, merge without overwriting, filters, facets, worksheet text, CSV export, script check |
| `corpus/anki.ts` | Card types, entry kind (character / word / sentence), stable Card_IDs, Anki file headers |
| `corpus/store.ts` | IndexedDB store with in-memory fallback |
| `corpus/presets.ts` | Preset file export and validated import |
| `engine/strokes.ts` | Lazy loading of KanjiVG blocks and authored guide files; Hangul composition, NFD fallback; parsed strokes with start/end points |
| `engine/guides.ts` | Parser for the authored guide format (`char: path \| path`, composites `char = A + B@dx,dy`), guide scripts and Hangul jamo boxes |
| `engine/ghost.ts` | Faint font glyph drawn behind guide strokes, fitted to the 109 box |
| `engine/svgpath.ts` | SVG path normaliser (relative, smooth and quadratic commands → absolute cubics) and sampling |
| `practice/strokeCheck.ts` | Order, count and direction check of drawn strokes against stroke data |
| `practice/speech.ts` | Voice selection per language (never another language), speech helpers |
| `practice/quiz.ts` | Multiple-choice questions from the learner's own readings and meanings |
| `ui/practice/*` | Practice window: WritePad (Pointer Events canvas), StrokeDemo, Quiz, Dictation, AudioStatus |
| `languages/*` | Script rules, fonts, guides, samples, capability notes |
| `library/*` | Built-in learning sets per language, each labelled with its source |
| `translit/*` | Deterministic romanisers: Korean RR (with sound-change rules), Japanese Hepburn for kana, Amharic fidel |
| `ui/*` | Panels, controls, persistence, print, download |

## Technology selection
| Need | Choice | Why |
|---|---|---|
| Complex-script shaping | HarfBuzz WASM | Reference OpenType shaper used by Chrome, Firefox, Android; handles all eight scripts. Basic JS PDF libraries (pdf-lib/fontkit, jsPDF) do not shape Arabic or Thai reliably. |
| PDF | pdf-lib (low-level) + own content streams | Small, MIT, runs in the browser; we only need vector paths. |
| Bidi | bidi-js | Complete UAX #9, MIT, tiny. |
| Segmentation | `Intl.Segmenter` | Built-in ICU grapheme and dictionary word breaking; no data to ship. |
| UI | React 19 + TypeScript + Vite, plain CSS | Small, typed, fast builds; no CSS framework needed. |
| Tests | Vitest (unit/layout/PDF) + Playwright-core with Chrome (end-to-end) + Poppler for raster comparison | |
| Fonts | Noto (Naskh Arabic, Sans Hebrew, Serif Hebrew, Sans Thai Looped, Sans, Sans Ethiopic, Sans JP), Vazirmatn, Sarabun, Andika, Abyssinica SIL, Nanum Gothic/Myeongjo, Klee One — all SIL OFL 1.1 | Free to embed and redistribute; script-appropriate learner styles. |

## Architecture Decision Records
- **ADR-1 Client-only, no server.** Privacy (local-first), zero infrastructure, deployable to any static host. Cost: first load of large CJK fonts (Klee One 8.7 MB, Noto Sans JP 9.6 MB), loaded only when Japanese is chosen.
- **ADR-2 One layout model, two renderers.** Preview (SVG) and PDF draw identical primitives; verified by raster comparison.
- **ADR-3 Glyph outlines instead of embedded text in the PDF.** Guarantees the shaped result is exactly what prints, in every viewer, without relying on the viewer's shaping. Cost: no selectable text. Planned: an invisible text layer (ToUnicode) in a later release.
- **ADR-4 Guides measured from the font.** Guide lines are placed from the ink of reference letters in the chosen font (e.g. Hebrew ב/ל/ק, Thai อ/ป/ฎ, Arabic س/ا/ن), and row size from the actual content, so swapping fonts never misaligns guides or clips marks.
- **ADR-5 Never invent linguistic data.** No automatic readings, tones or stroke order in R1; user-supplied readings are printed verbatim; unsupported features are labelled.
- **ADR-9 Stroke data from KanjiVG only (R4).** `scripts/build-strokes.py` copies each character's stroke paths and number positions unchanged from a pinned KanjiVG commit into 100 JSON blocks (7.9 MB in total, loaded per block only when needed). The layout model gained `path` and `circle` primitives drawn identically by SVG and PDF. No stroke order is derived from fonts; scripts without an openly licensed verified dataset get none.
- **ADR-12 Separate Chinese stroke data.** Mandarin uses Make Me a Hanzi (`public/strokes/zh`, built by `scripts/build-strokes-zh.py`), never KanjiVG, because the same code point can differ in shape and stroke order between Japan and China. An adapter names its dataset in `strokeSet`; each has its own `StrokeRegistry`. The source's centre lines are polylines, smoothed when drawn with sharp corners kept.
- **ADR-13 Dictionary pinyin.** Pinyin depends on the word, so it uses the pinyin-pro dictionary rather than a rule. Typed pinyin always wins, and the app tells the learner to check names and rare words.
- **ADR-11 Authored writing guides for other scripts.** No openly licensed stroke-order dataset exists for Hebrew, Arabic, Thai, Devanagari, Gurmukhi, Ethiopic, Hangul, Greek or Cyrillic, so Script Studio ships its own hand-authored guides in `public/strokes/guides/<script>.txt` (109 box, as KanjiVG). Every guide is marked in the app as a first draft not yet checked by a teacher, and the font's own letter is drawn faintly behind so the true shape is always visible. Hangul syllables are composed from jamo at runtime; accented letters fall back to base + mark. This relaxes ADR-9 for these scripts only; Japanese still uses KanjiVG unchanged.
- **ADR-10 Speech only through the browser's voices (R4).** No speech service of our own. A voice is used only if its language matches; online voices need the learner's consent because the browser or OS vendor receives the text.
- **ADR-8 Collections in IndexedDB, not a server (R3).** Keeps lesson material on the device as the brief requires, and holds far more than localStorage. If the browser refuses storage, an in-memory store is used and the manager says so. Collections feed worksheets through the existing `text | reading | meaning` syntax, so imported readings print verbatim through the same path as typed ones.
- **ADR-7 Romanise only where the script makes it deterministic (R2).** Korean Hangul, Japanese kana and Ethiopic fidel spell their sound; Arabic, Persian and Hebrew without vowels, and Thai (hidden vowels and tones), do not, so they get no automatic romanisation and the UI says why. Generated text is stored separately (`auto`) and the footer marks it as automatic.
- **ADR-6 Cell vs line guides.** Square cells for em-box scripts (CJK, Hangul) and optionally Ethiopic; writing lines for connected and mark-stacking scripts; choosing cells for a connected script shows a warning.
