import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';
import { positionalForms } from './arabic';

export const URDU_LETTERS = 'ا ب پ ت ٹ ث ج چ ح خ د ڈ ذ ر ڑ ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن ں و ہ ھ ء ی ے'.split(' ');
/** Letters that never join to the following letter. */
export const URDU_NON_JOINING = new Set('ا د ڈ ذ ر ڑ ز ژ و ے'.split(' '));
export const URDU_NAMES: Record<string, string> = {
  'ا': 'alif', 'ب': 'be', 'پ': 'pe', 'ت': 'te', 'ٹ': 'ṭe', 'ث': 'se', 'ج': 'jīm', 'چ': 'che', 'ح': 'baṛī he', 'خ': 'khe',
  'د': 'dāl', 'ڈ': 'ḍāl', 'ذ': 'zāl', 'ر': 're', 'ڑ': 'ṛe', 'ز': 'ze', 'ژ': 'zhe', 'س': 'sīn', 'ش': 'shīn', 'ص': 'svād',
  'ض': 'zvād', 'ط': 'to’e', 'ظ': 'zo’e', 'ع': 'ʿain', 'غ': 'ghain', 'ف': 'fe', 'ق': 'qāf', 'ک': 'kāf', 'گ': 'gāf', 'ل': 'lām',
  'م': 'mīm', 'ن': 'nūn', 'ں': 'nūn ghunna', 'و': 'vāo', 'ہ': 'choṭī he', 'ھ': 'do-chashmī he', 'ء': 'hamza', 'ی': 'choṭī ye', 'ے': 'baṛī ye',
};
/** Letters with positional forms worth drilling (hamza and nūn ghunna are left out: they have no medial/initial form in normal spelling). */
const POSITIONAL = URDU_LETTERS.filter((c) => c !== 'ء' && c !== 'ں');
export const ASPIRATES = 'بھ پھ تھ ٹھ جھ چھ دھ ڈھ کھ گھ';

export const urduLibrary: LibrarySet[] = [
  { id: 'ur-alphabet', title: 'Alphabet (39 letters) with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: URDU_LETTERS.map((c) => `${c} | ${URDU_NAMES[c]}`).join('\n') },
  { id: 'ur-positional', title: 'Positional forms of every letter', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: positionalForms(POSITIONAL, URDU_NON_JOINING, URDU_NAMES) },
  { id: 'ur-special', title: 'Letters Urdu adds to the Arabic alphabet', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: 'پ | pe | p\nٹ | ṭe | retroflex ṭ\nچ | che | ch\nڈ | ḍāl | retroflex ḍ\nڑ | ṛe | retroflex ṛ\nژ | zhe | zh\nگ | gāf | g\nں | nūn ghunna | nasal vowel\nھ | do-chashmī he | aspiration\nے | baṛī ye | final e / ai' },
  { id: 'ur-aspirates', title: 'Aspirated letters with do-chashmī he', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ASPIRATES.split(' ').map((c) => `${c} | ${({ 'بھ': 'bh', 'پھ': 'ph', 'تھ': 'th', 'ٹھ': 'ṭh', 'جھ': 'jh', 'چھ': 'chh', 'دھ': 'dh', 'ڈھ': 'ḍh', 'کھ': 'kh', 'گھ': 'gh' } as Record<string, string>)[c]}`).join('\n') },
  { id: 'ur-nonjoining', title: 'Non-joining letters', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: [...URDU_NON_JOINING].join('\n') },
  { id: 'ur-aerab', title: 'Vowel marks (zabar, zer, pesh) on ب', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'بَ | ba | zabar\nبِ | bi | zer\nبُ | bu | pesh\nبْ | b | jazm (no vowel)\nبّ | bb | tashdīd (doubled)' },
  { id: 'ur-similar', title: 'Visually similar letters', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ب پ ت ٹ ث | | same tooth, different dots\nج چ ح خ\nد ڈ ذ\nر ڑ ز ژ\nس ش\nص ض\nط ظ\nہ ھ | | choṭī he vs do-chashmī he\nی ے | | choṭī ye vs baṛī ye\nن ں | | nūn vs nūn ghunna' },
  { id: 'ur-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'پانی | pānī | water\nگھر | ghar | house\nکتاب | kitāb | book\nماں | mā̃ | mother\nدوست | dost | friend\nکھانا | khānā | food\nقلم | qalam | pen\nدن | din | day\nرات | rāt | night' },
  { id: 'ur-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'ایک | ek | one (۱)\nدو | do | two (۲)\nتین | tīn | three (۳)\nچار | chār | four (۴)\nپانچ | pā̃ch | five (۵)\nچھ | chhe | six (۶)\nسات | sāt | seven (۷)\nآٹھ | āṭh | eight (۸)\nنو | nau | nine (۹)\nدس | das | ten (۱۰)' },
  { id: 'ur-digits', title: 'Urdu digits ۰–۹', category: 'Numbers', mode: 'character', source: SRC_UNICODE,
    lines: '۰۱۲۳۴۵۶۷۸۹'.split('').map((d, i) => `${d} | | ${i}`).join('\n') },
  { id: 'ur-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'پیر | pīr | Monday\nمنگل | mangal | Tuesday\nبدھ | budh | Wednesday\nجمعرات | jumerāt | Thursday\nجمعہ | jumʿa | Friday\nہفتہ | hafta | Saturday\nاتوار | itvār | Sunday' },
  { id: 'ur-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'السلام علیکم | assalāmu ʿalaikum | hello (peace be upon you)\nشکریہ | shukriya | thank you\nجی ہاں | jī hā̃ | yes\nنہیں | nahī̃ | no\nخدا حافظ | khudā hāfiz | goodbye\nآپ کیسے ہیں؟ | āp kaise haĩ? | how are you?' },
  { id: 'ur-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'میں اردو سیکھ رہا ہوں۔\nیہ کتاب ہے۔\nپانی کہاں ہے؟' },
];
