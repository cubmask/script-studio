import { alphabeticLanguage, stripCombining } from './alphabetic';
import { yorubaLibrary } from '../library/yoruba';

export const yoruba = alphabeticLanguage({
  id: 'yoruba', name: 'Yoruba', nativeName: 'Èdè Yorùbá', locale: 'yo',
  metrics: { extentSample: 'Ọ̀Ẹ́Ṣ́ỌỌ́gjpy' },
  marks: { label: 'Tone marks', note: 'Removes only the tone marks (à, á, ā). The dots under ẹ, ọ and ṣ are part of the letters and always stay.' },
  stripMarks: stripCombining(/[\u0300\u0301\u0304]/gu),
  notes: [
    "Tone marks sit on top of the dot-below letters (ọ̀, ẹ́); each letter with its marks stays in one cell.",
    "Mid tone is usually left unmarked. Hide the tone marks in Settings to practise reading without them.",
    "Some print uses a short vertical line instead of a dot under e, o and s; it prints as typed.",
  ],
  library: yorubaLibrary,
});
