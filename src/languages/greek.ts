import { authoredStrokeOrder } from './common';
import { alphabeticLanguage, FONTS, stripCombining } from './alphabetic';
import { greekLibrary } from '../library/greek';
import { romanizeGreek } from '../translit/alphabetic';

export const greek = alphabeticLanguage({
  id: 'greek', name: 'Greek', nativeName: 'Ελληνικά', locale: 'el',
  script: 'Grek',
  fonts: [FONTS.notoSans, FONTS.notoSerif],
  metrics: { extentSample: 'ΆΪΫΐΰβγζξρφψ', bodyTop: 'ανιοκ', ascTop: 'βδθλ', descBottom: 'γηρχ' },
  marks: { label: 'Tonos (stress marks)', note: 'Removes the tonos only. The dialytika (ϊ, ϋ) stays because it changes how the word is said.' },
  stripMarks: stripCombining(/\u0301/gu),
  transliteration: {
    name: 'ELOT 743 (ISO 843)',
    note: 'The official Greek scheme used on signs and passports: ου ou, αυ av/af, ευ ev/ef, γγ ng, χ ch, η and υ i/y. Stress carries over as an acute.',
    capability: 'Optional ELOT 743 romanisation (turn on in Settings). It shows spelling, so η, ι, υ and ει, which sound the same, are told apart.',
    romanize: romanizeGreek,
  },
  notes: [
    "Modern monotonic spelling: one stress mark (tonos) on words of two or more syllables. Polytonic texts print as typed.",
    "Σ is written ς at the end of a word; type the form you want to practise.",
    "Andika has no Greek letters, so Greek offers Noto Sans and Noto Serif.",
  ],
  strokeOrder: authoredStrokeOrder('the 24 capital and small letters, with tonos and dialytika'),
  library: greekLibrary,
});
