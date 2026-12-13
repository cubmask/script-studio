import type { Direction, GuideId, LanguageId, PracticeMode, WorksheetConfig } from '../engine/types';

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
  fonts: FontOption[];
  recommendedGuide: Record<PracticeMode, GuideId>;
  /** Guides that make sense for this script; others are hidden in the UI. */
  guides: GuideId[];
  metrics: GuideMetricRefs;
  /** Name of the optional diacritic layer, e.g. "Niqqud". Undefined = no toggle. */
  marksLabel?: string;
  /** Unicode normalisation and cleanup applied to all input. */
  normalize(text: string): string;
  /** Removes the optional diacritic layer (only called when marksLabel is defined). */
  stripMarks?(text: string): string;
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
  /** Size defaults that suit this script (applied when the language is selected). */
  defaults?: Partial<Pick<WorksheetConfig, 'rowHeightMm' | 'cellMm' | 'glyphScale'>>;
}
