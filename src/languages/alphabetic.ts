import type { ContentUnit, LanguageId } from '../engine/types';
import type { LibrarySet } from '../library/types';
import type { Capability, FontOption, GuideMetricRefs, LanguageAdapter } from './types';
import { DEVICE_SPEECH, FONT_LICENSE, NO_STROKE_ORDER, letterGraphemes, nfc } from './common';
import { graphemes } from '../engine/text';

// Shared adapter for alphabetic scripts written left to right with spaces between words:
// Latin (French, Yoruba, Turkish ...), Cyrillic (Russian) and Greek. Each language file only
// supplies what is specific to it: names, fonts, samples, notes, optional mark layer and library.

export const FONTS = {
  andika: { id: 'andika', label: 'Andika (literacy letterforms)', file: 'Andika-Regular.ttf', style: 'textbook', license: FONT_LICENSE, source: 'https://software.sil.org/andika/' },
  notoSans: { id: 'notosans', label: 'Noto Sans (print)', file: 'NotoSans.ttf', style: 'print', license: FONT_LICENSE, source: 'https://github.com/notofonts/latin-greek-cyrillic' },
  notoSerif: { id: 'notoserif', label: 'Noto Serif (book)', file: 'NotoSerif.ttf', style: 'serif', license: FONT_LICENSE, source: 'https://github.com/notofonts/latin-greek-cyrillic' },
} satisfies Record<string, FontOption>;

const LATIN_METRICS: GuideMetricRefs = { extentSample: 'ÅÉÊÖŚŻgjpqyÇȘ', bodyTop: 'xmno', ascTop: 'dhkl', descBottom: 'gpqy' };

/** Words keep internal apostrophes and hyphens: l'eau, ba'an, Jean-Luc, ọ̀rẹ́. */
export const alphabeticWords = (t: string) => t.match(/[\p{L}\p{M}\p{N}]+(?:['’\-‐][\p{L}\p{M}\p{N}]+)*/gu) ?? [];

/** Strips the listed combining marks after decomposing, then recomposes. */
export const stripCombining = (marks: RegExp) => (t: string) => t.normalize('NFD').replace(marks, '').normalize('NFC');

export const NO_ROMANISATION_LATIN: Capability = { supported: false, note: 'This language is already written in Latin letters, so no romanisation is needed. IPA is not generated.' };

export interface AlphabeticSpec {
  id: LanguageId;
  name: string;
  nativeName: string;
  locale: string;
  script?: 'Latn' | 'Cyrl' | 'Grek';
  fonts?: FontOption[];
  metrics?: Partial<GuideMetricRefs>;
  /** Extra input cleanup after NFC, e.g. Romanian cedilla letters → comma-below letters. */
  normalize?: (t: string) => string;
  marks?: LanguageAdapter['marks'];
  stripMarks?: LanguageAdapter['stripMarks'];
  transliteration?: { name: string; note: string; romanize(text: string): string; capability: string };
  notes: string[];
  /** Defaults to the alphabet, the first five beginner words and the beginner sentences from the library. */
  samples?: LanguageAdapter['samples'];
  library: LibrarySet[];
  /** Defaults to none (Latin letters have no bundled guide). */
  strokeOrder?: Capability;
}

function samplesFrom(library: LibrarySet[], id: string): LanguageAdapter['samples'] {
  const find = (suffix: string) => {
    const set = library.find((l) => l.id.endsWith(`-${suffix}`));
    if (!set) throw new Error(`${id}: library has no ${suffix} set`);
    return set.lines;
  };
  return { character: find('alphabet'), word: find('words').split('\n').slice(0, 5).join('\n'), text: find('sentences') };
}

export function alphabeticLanguage(s: AlphabeticSpec): LanguageAdapter {
  const script = s.script ?? 'Latn';
  const tr = s.transliteration;
  return {
    id: s.id, name: s.name, nativeName: s.nativeName, direction: 'ltr', script, locale: s.locale, joining: false,
    fonts: s.fonts ?? [FONTS.andika, FONTS.notoSans],
    recommendedGuide: { character: 'four-line', word: 'four-line', text: 'four-line' },
    guides: ['four-line', 'three-line', 'baseline', 'ruled', 'square', 'blank'],
    metrics: { ...LATIN_METRICS, ...s.metrics },
    normalize: s.normalize ? (t) => s.normalize!(nfc(t)) : nfc,
    marks: s.marks,
    stripMarks: s.stripMarks,
    transliteration: tr && {
      name: tr.name, note: tr.note,
      romanize: (u: ContentUnit) => {
        const out = tr.romanize(u.text);
        return out === u.text ? null : out;
      },
    },
    characters: (t) => letterGraphemes(t, s.locale),
    words: alphabeticWords,
    cells: (u) => graphemes(u, s.locale),
    capabilities: {
      strokeOrder: s.strokeOrder ?? NO_STROKE_ORDER,
      transliteration: tr ? { supported: true, note: tr.capability } : NO_ROMANISATION_LATIN,
      audio: DEVICE_SPEECH,
    },
    notes: s.notes,
    defaults: { rowHeightMm: 18 },
    library: s.library,
    samples: s.samples ?? samplesFrom(s.library, s.id),
  };
}
