import type { ContentUnit, Direction, GuideId, LanguageId, PracticeMode, WorksheetConfig } from '../engine/types';
import type { LibrarySet } from '../library/types';

export interface FontOption {
  id: string;
  label: string;
  file: string;          // file name under /fonts
  style: 'print' | 'textbook' | 'serif' | 'rounded';
  license: string;       // SPDX id
  source: string;        // upstream project URL
}

/** Strings whose ink extents define writing-guide lines for this script, measured in the chosen font. */
export interface GuideMetricRefs {
  /** Union of these strings' ink = everything that must fit inside a row/cell without clipping. */
  extentSample: string;
  /** Top of these glyphs = main body line (x-height / head line / tooth height). */
  bodyTop: string;
  /** Top of these glyphs = ascender line (tall letters). */
  ascTop?: string;
  /** Bottom of these glyphs = descender line. */
  descBottom?: string;
}

export interface Capability { supported: boolean; note: string }

/**
 * The contract every language implements. Shared UI and the layout engine only talk
 * to this interface; adding a language means adding one adapter file and its fonts.
 */
export interface LanguageAdapter {
  id: LanguageId;
  name: string;
  nativeName: string;
  direction: Direction;
  /** ISO 15924 script code for shaping, e.g. 'Arab'. */
  script: string;
  /** BCP 47 tag passed to the shaper and to Intl.Segmenter. */
  locale: string;
  /** True for cursive scripts whose letters join (Arabic, Persian). */
  joining: boolean;
  /** True for scripts designed on a square em box (CJK, Hangul): centre glyphs by advance, not ink. */
  emBox?: boolean;
  /** Bundled stroke-order dataset under public/strokes, for scripts that have one. */
  strokeSet?: { id: 'ja' | 'zh'; name: string };
  fonts: FontOption[];
  recommendedGuide: Record<PracticeMode, GuideId>;
  /** Guides that make sense for this script; others are hidden in the UI. */
  guides: GuideId[];
  metrics: GuideMetricRefs;
  /** The optional diacritic layer, e.g. Niqqud. Undefined = no control. */
  marks?: { label: string; partialLabel?: string; note?: string };
  /** Unicode normalisation and cleanup applied to all input. */
  normalize(text: string): string;
  /** Removes all ('all') or part ('partial') of the optional diacritic layer. */
  stripMarks?(text: string, level: 'all' | 'partial'): string;
  /** Deterministic romanisation, used only when the user turns it on. Returns null when not applicable. */
  transliteration?: { name: string; note: string; romanize(unit: ContentUnit): string | null };
  /** The script's own digits for 0–9, when it has positional digits. */
  digits?: string;
  /** Splits text into the units practised in Character mode. */
  characters(text: string): string[];
  /** Splits a run of text into words when the user did not list one word per line. */
  words(text: string): string[];
  /** Splits one character/word into the graphemes that occupy one grid cell each. */
  cells(unit: string): string[];
  capabilities: {
    strokeOrder: Capability;
    transliteration: Capability;
    audio: Capability;
  };
  /** Script facts and honest limitations shown in the UI. */
  notes: string[];
  samples: Record<PracticeMode, string>;
  /** Built-in learning sets (inventories, families, vocabulary). */
  library: LibrarySet[];
  /** Size defaults that suit this script (applied when the language is selected). */
  defaults?: Partial<Pick<WorksheetConfig, 'rowHeightMm' | 'cellMm' | 'glyphScale'>>;
}
