import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

const ZWJ = '‍';
const LETTERS = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' ');
/** Letters that never join to the following letter. */
export const ARABIC_NON_JOINING = new Set('ا د ذ ر ز و'.split(' '));
const NAMES: Record<string, string> = {
  'ا': 'alif', 'ب': 'bāʾ', 'ت': 'tāʾ', 'ث': 'thāʾ', 'ج': 'jīm', 'ح': 'ḥāʾ', 'خ': 'khāʾ', 'د': 'dāl', 'ذ': 'dhāl', 'ر': 'rāʾ',
  'ز': 'zāy', 'س': 'sīn', 'ش': 'shīn', 'ص': 'ṣād', 'ض': 'ḍād', 'ط': 'ṭāʾ', 'ظ': 'ẓāʾ', 'ع': 'ʿayn', 'غ': 'ghayn', 'ف': 'fāʾ',
  'ق': 'qāf', 'ك': 'kāf', 'ل': 'lām', 'م': 'mīm', 'ن': 'nūn', 'ه': 'hāʾ', 'و': 'wāw', 'ي': 'yāʾ',
};

/** Isolated, final, medial and initial forms produced by the font (zero-width joiners force the joins). */
export function positionalForms(letters: string[], nonJoining: Set<string>, names: Record<string, string>): string {
  return letters.map((c) => {
    const forms = nonJoining.has(c) ? [c, ZWJ + c] : [c, c + ZWJ, ZWJ + c + ZWJ, ZWJ + c];
    const label = nonJoining.has(c) ? 'isolated · final (does not join to the left)' : 'isolated · initial · medial · final';
    return `${forms.join('  ')} | ${names[c] ?? ''} | ${label}`;
  }).join('\n');
}

export const arabicLibrary: LibrarySet[] = [
  { id: 'ar-alphabet', title: 'Alphabet (28 letters) with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: LETTERS.map((c) => `${c} | ${NAMES[c]}`).join('\n') },
  { id: 'ar-positional', title: 'Positional forms of every letter', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: positionalForms(LETTERS, ARABIC_NON_JOINING, NAMES) },
  { id: 'ar-dot-families', title: 'Letter families by shape (dots differ)', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: 'ب ت ث ن ي | | same tooth shape\nج ح خ | | same bowl\nد ذ\nر ز\nس ش\nص ض\nط ظ\nع غ\nف ق' },
  { id: 'ar-nonjoining', title: 'Non-joining letters', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: 'ا\nد\nذ\nر\nز\nو' },
  { id: 'ar-harakat', title: 'Short vowels, sukūn, shadda, tanwīn on ب', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'بَ | ba | fatḥa\nبِ | bi | kasra\nبُ | bu | ḍamma\nبْ | b | sukūn (no vowel)\nبّ | bb | shadda (doubled)\nبً | ban | tanwīn fatḥ\nبٍ | bin | tanwīn kasr\nبٌ | bun | tanwīn ḍamm' },
  { id: 'ar-long-vowels', title: 'Long vowels', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'بَا | bā | long a (alif)\nبِي | bī | long i (yāʾ)\nبُو | bū | long u (wāw)' },
  { id: 'ar-special', title: 'Hamza forms, tāʾ marbūṭa, alif maqṣūra', category: 'Vowels and diacritics', mode: 'character', source: SRC_UNICODE,
    lines: 'ء | | hamza\nأ | | hamza on alif (above)\nإ | | hamza on alif (below)\nؤ | | hamza on wāw\nئ | | hamza on yāʾ\nآ | | alif madda\nة | | tāʾ marbūṭa\nى | | alif maqṣūra' },
  { id: 'ar-cv', title: 'Consonant + vowel combinations', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ['ب', 'ت', 'س', 'م', 'ن', 'ل'].map((c) => `${c}َ ${c}ِ ${c}ُ ${c}َا ${c}ِي ${c}ُو | ${NAMES[c]}`).join('\n') },
  { id: 'ar-lam-alif', title: 'Lām-alif ligatures', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: 'لا | lā\nلأ | laʾ\nلإ | liʾ\nلآ | lāʾ' },
  { id: 'ar-similar', title: 'Visually similar letters', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ب ت ث | | one, two, three dots\nج ح خ\nد ر\nذ ز\nس ص\nف ق\nه ة | | hāʾ vs tāʾ marbūṭa\nى ي | | alif maqṣūra vs yāʾ' },
  { id: 'ar-words', title: 'Beginner words (vowelled)', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'كِتَاب | kitāb | book\nبَيْت | bayt | house\nقَلَم | qalam | pen\nمَدْرَسَة | madrasa | school\nبَاب | bāb | door\nمَاء | māʾ | water\nشَمْس | shams | sun\nقَمَر | qamar | moon\nوَلَد | walad | boy\nبِنْت | bint | girl' },
  { id: 'ar-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'وَاحِد | wāḥid | one (١)\nاِثْنَان | ithnān | two (٢)\nثَلَاثَة | thalātha | three (٣)\nأَرْبَعَة | arbaʿa | four (٤)\nخَمْسَة | khamsa | five (٥)\nسِتَّة | sitta | six (٦)\nسَبْعَة | sabʿa | seven (٧)\nثَمَانِيَة | thamāniya | eight (٨)\nتِسْعَة | tisʿa | nine (٩)\nعَشَرَة | ʿashara | ten (١٠)' },
  { id: 'ar-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'الْأَحَد | al-aḥad | Sunday\nالِاثْنَيْن | al-ithnayn | Monday\nالثُّلَاثَاء | ath-thulāthāʾ | Tuesday\nالْأَرْبِعَاء | al-arbiʿāʾ | Wednesday\nالْخَمِيس | al-khamīs | Thursday\nالْجُمُعَة | al-jumuʿa | Friday\nالسَّبْت | as-sabt | Saturday' },
  { id: 'ar-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'مَرْحَبًا | marḥaban | hello\nالسَّلَامُ عَلَيْكُمْ | as-salāmu ʿalaykum | peace be upon you\nصَبَاحُ الْخَيْر | ṣabāḥ al-khayr | good morning\nشُكْرًا | shukran | thank you\nعَفْوًا | ʿafwan | you are welcome\nنَعَم | naʿam | yes\nلَا | lā | no\nمَعَ السَّلَامَة | maʿa as-salāma | goodbye' },
  { id: 'ar-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'أَنَا طَالِبٌ.\nهٰذَا كِتَابٌ.\nأَيْنَ الْبَيْتُ؟\nأَنَا أَتَعَلَّمُ اللُّغَةَ الْعَرَبِيَّةَ.' },
];
