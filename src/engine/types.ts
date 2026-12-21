// Shared types for the Script Studio worksheet engine.
// Nothing in this file is language-specific.

export type LanguageId =
  | 'arabic' | 'hebrew' | 'persian' | 'urdu' | 'thai'
  | 'vietnamese' | 'amharic' | 'korean' | 'japanese'
  | 'hindi' | 'punjabi' | 'shahmukhi'
  | 'french' | 'italian' | 'german' | 'spanish' | 'portuguese' | 'swedish' | 'danish'
  | 'hungarian' | 'romanian' | 'polish' | 'russian' | 'greek' | 'turkish'
  | 'indonesian' | 'tagalog' | 'swahili' | 'somali' | 'yoruba' | 'twi' | 'xhosa' | 'zulu';

export type Direction = 'ltr' | 'rtl';

export type PracticeMode = 'character' | 'word' | 'text';

/** Square-cell guides: each grapheme sits in its own cell. */
export type CellGuideId = 'square' | 'cross' | 'diagonal' | 'nine' | 'genko' | 'syllable-block';
/** Line guides: units sit on a horizontal writing line, scripts can join. */
export type LineGuideId =
  | 'baseline' | 'ruled' | 'four-line' | 'three-line' | 'connected' | 'thai-zones' | 'headline' | 'nastaliq' | 'blank';
export type GuideId = CellGuideId | LineGuideId;

export const CELL_GUIDES: CellGuideId[] = ['square', 'cross', 'diagonal', 'nine', 'genko', 'syllable-block'];
export const LINE_GUIDES: LineGuideId[] = ['baseline', 'ruled', 'four-line', 'three-line', 'connected', 'thai-zones', 'headline', 'nastaliq', 'blank'];
export const isCellGuide = (g: GuideId): g is CellGuideId => (CELL_GUIDES as string[]).includes(g);

export type PaperSize = 'a4' | 'letter';
export type Orientation = 'portrait' | 'landscape';
export type TraceStyle = 'fill' | 'outline' | 'dotted';
/** show = as typed; partial = adapter-defined reduced layer; hide = remove; progressive = each item with marks, then without. */
export type MarksMode = 'show' | 'partial' | 'hide' | 'progressive';
export type AnnotationMode = 'above' | 'below' | 'beside' | 'key' | 'none';
export type HeaderMode = 'fields' | 'title' | 'both' | 'none';
/**
 * What the learner does with each item.
 * trace = model / tracing / blank positions as configured; recall = write from a prompt (reading or meaning), no model;
 * recognition = read the item, write its sound and meaning; dictation = write what you hear (numbered blanks);
 * progressive = trace, then copy, then recall, as three parts of one sheet;
 * cloze = each line with its target words blanked out, a word bank, and a row to write the whole line. All but trace add an answer key.
 */
export type Activity = 'trace' | 'recall' | 'recognition' | 'dictation' | 'progressive' | 'cloze';

export interface WorksheetConfig {
  language: LanguageId;
  mode: PracticeMode;
  /** 'auto' picks the adapter's recommended guide for the mode. */
  guide: GuideId | 'auto';
  fontId: string; // '' = adapter default
  paper: PaperSize;
  orientation: Orientation;
  marginMm: number;
  /** Cell edge for cell guides, in mm. */
  cellMm: number;
  /** Writing-line height for line guides, in mm. */
  rowHeightMm: number;
  /** Glyph size as a share of the cell / line height (0.4 – 0.95). */
  glyphScale: number;
  /** Extra space between slots on line guides, as a share of the line height. */
  slotGap: number;
  /** Rows given to each character / word (character & word modes). */
  rowsPerUnit: number;
  modelCount: number;
  darkTraceCount: number;
  lightTraceCount: number;
  /** Blank positions after tracing; 0 = fill the rest of the row. In text mode: blank rows per line. */
  blankCount: number;
  darkOpacity: number;  // 0 – 1
  lightOpacity: number; // 0 – 1
  traceStyle: TraceStyle;
  marks: MarksMode;
  dedupe: boolean;
  header: HeaderMode;
  title: string;
  pageNumbers: boolean;
  /** Where readings, romanisation and meanings appear. */
  annotation: AnnotationMode;
  /** Print the typed pronunciation (the reading field) on the worksheet. */
  showPronunciation: boolean;
  /** Print the typed transliteration on the worksheet. */
  showTransliteration: boolean;
  /** Print the meaning on the worksheet. */
  showMeaning: boolean;
  /** Add automatic romanisation where the adapter has a deterministic scheme. */
  transliterate: boolean;
  /** Write 0–9 with the script's own digits (Arabic-Indic, Persian, Thai). */
  nativeDigits: boolean;
  activity: Activity;
  /** Add a verified stroke-order strip above each item where stroke data exists (Japanese, KanjiVG). */
  strokeOrder: boolean;
}

export const DEFAULT_CONFIG: WorksheetConfig = {
  language: 'japanese',
  mode: 'character',
  guide: 'auto',
  fontId: '',
  paper: 'a4',
  orientation: 'portrait',
  marginMm: 12,
  cellMm: 16,
  rowHeightMm: 16,
  glyphScale: 0.78,
  slotGap: 0.5,
  rowsPerUnit: 1,
  modelCount: 1,
  darkTraceCount: 2,
  lightTraceCount: 2,
  blankCount: 0,
  darkOpacity: 0.35,
  lightOpacity: 0.15,
  traceStyle: 'fill',
  marks: 'show',
  dedupe: true,
  header: 'both',
  title: '',
  pageNumbers: true,
  annotation: 'above',
  showPronunciation: true,
  showTransliteration: true,
  showMeaning: true,
  transliterate: false,
  nativeDigits: false,
  activity: 'trace',
  strokeOrder: false,
};

/** One practice item after parsing user input. User-supplied data is preserved verbatim. */
export interface ContentUnit {
  text: string;
  /** The typed pronunciation: a reading or pronunciation notes (2nd bar field). */
  reading?: string;
  meaning?: string;
  /** The typed transliteration (5th bar field), kept apart so it can be shown without the pronunciation. */
  translit?: string;
  /** Automatic romanisation (never replaces a user-supplied reading). */
  auto?: string;
  /** Who says this line in a dialogue (4th bar field). */
  speaker?: string;
  /** Words to blank out in the fill-the-gaps activity, marked {like this} in the text. */
  gaps?: string[];
}

// ---------- Layout model (shared by SVG preview and PDF export) ----------

export type SlotKind = 'model' | 'dark' | 'light' | 'blank';

export interface PlacedGlyph { gid: number; x: number; y: number }

export interface LinePrim {
  type: 'line'; x1: number; y1: number; x2: number; y2: number;
  color: string; width: number; dash?: number[];
}
export interface RectPrim {
  type: 'rect'; x: number; y: number; w: number; h: number;
  stroke?: string; fill?: string; width?: number; dash?: number[];
}
/**
 * Shaped text: glyph ids positioned in page space (pt, y down, baseline origin).
 * `scale` converts font units to pt. Glyph outlines are in font units, y up.
 */
export interface GlyphsPrim {
  type: 'glyphs';
  fontKey: string;
  scale: number;
  glyphs: PlacedGlyph[];
  color: string;
  opacity: number;
  style: 'fill' | 'outline' | 'dotted';
  /** Original text, kept for accessibility, search and tests. */
  text: string;
}
/** A stroked vector path (absolute M/L/C/Z in its own units) placed with translate + uniform scale. */
export interface PathPrim {
  type: 'path'; d: string; tx: number; ty: number; scale: number;
  color: string; width: number; opacity?: number; dash?: number[];
}
export interface CirclePrim { type: 'circle'; cx: number; cy: number; r: number; fill: string }
export type Primitive = LinePrim | RectPrim | GlyphsPrim | PathPrim | CirclePrim;

export interface PageModel { width: number; height: number; items: Primitive[] }

export interface DocumentModel {
  pages: PageModel[];
  title: string;
  warnings: string[];
  /** For tests/diagnostics: the guide actually used. */
  guide: GuideId;
}
