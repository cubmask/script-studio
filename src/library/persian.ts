import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';
import { positionalForms } from './arabic';

const LETTERS = 'ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی'.split(' ');
const NON_JOINING = new Set('ا د ذ ر ز ژ و'.split(' '));
const NAMES: Record<string, string> = {
  'ا': 'alef', 'ب': 'be', 'پ': 'pe', 'ت': 'te', 'ث': 'se', 'ج': 'jim', 'چ': 'che', 'ح': 'he (jimi)', 'خ': 'xe', 'د': 'dâl', 'ذ': 'zâl',
  'ر': 're', 'ز': 'ze', 'ژ': 'zhe', 'س': 'sin', 'ش': 'shin', 'ص': 'sâd', 'ض': 'zâd', 'ط': 'tâ', 'ظ': 'zâ', 'ع': 'eyn', 'غ': 'gheyn',
  'ف': 'fe', 'ق': 'ghâf', 'ک': 'kâf', 'گ': 'gâf', 'ل': 'lâm', 'م': 'mim', 'ن': 'nun', 'و': 'vâv', 'ه': 'he', 'ی': 'ye',
};

export const persianLibrary: LibrarySet[] = [
  { id: 'fa-alphabet', title: 'Alphabet (32 letters) with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: LETTERS.map((c) => `${c} | ${NAMES[c]}`).join('\n') },
  { id: 'fa-persian-letters', title: 'Letters added for Persian: پ چ ژ گ', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: 'ب پ | be · pe\nج چ | jim · che\nز ژ | ze · zhe\nک گ | kâf · gâf' },
  { id: 'fa-positional', title: 'Positional forms of every letter', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: positionalForms(LETTERS, NON_JOINING, NAMES) },
  { id: 'fa-dots', title: 'Dot-pattern families', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: 'ب پ ت ث\nج چ ح خ\nد ذ\nر ز ژ\nس ش\nص ض\nط ظ\nع غ\nف ق\nک گ' },
  { id: 'fa-same-sound', title: 'Different letters, same sound', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ت ط | t\nث س ص | s\nذ ز ض ظ | z\nح ه | h\nغ ق | gh\nا ع | glottal / vowel carrier' },
  { id: 'fa-nonjoining', title: 'Non-joining letters', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: 'ا\nد\nذ\nر\nز\nژ\nو' },
  { id: 'fa-zwnj', title: 'Words with the zero-width non-joiner', category: 'Combinations', mode: 'word', source: SRC_AUTHORED,
    lines: 'می‌روم | miravam | I go\nمی‌خواهم | mixâham | I want\nکتاب‌ها | ketâbhâ | books\nسه‌شنبه | seshanbe | Tuesday' },
  { id: 'fa-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'کتاب | ketâb | book\nخانه | xâne | house\nپدر | pedar | father\nمادر | mâdar | mother\nآب | âb | water\nنان | nân | bread\nگل | gol | flower\nدوست | dust | friend\nمدرسه | madrese | school\nکیف | kif | bag' },
  { id: 'fa-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'یک | yek | one (۱)\nدو | do | two (۲)\nسه | se | three (۳)\nچهار | chahâr | four (۴)\nپنج | panj | five (۵)\nشش | shesh | six (۶)\nهفت | haft | seven (۷)\nهشت | hasht | eight (۸)\nنه | noh | nine (۹)\nده | dah | ten (۱۰)' },
  { id: 'fa-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'شنبه | shanbe | Saturday\nیکشنبه | yekshanbe | Sunday\nدوشنبه | doshanbe | Monday\nسه‌شنبه | seshanbe | Tuesday\nچهارشنبه | chahârshanbe | Wednesday\nپنجشنبه | panjshanbe | Thursday\nجمعه | jom\'e | Friday' },
  { id: 'fa-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'سلام | salâm | hello\nصبح بخیر | sobh bexeyr | good morning\nمرسی | mersi | thanks\nممنون | mamnun | thank you\nخواهش می‌کنم | xâhesh mikonam | please; you are welcome\nبله | bale | yes\nنه | na | no\nخداحافظ | xodâhâfez | goodbye' },
  { id: 'fa-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'من فارسی یاد می‌گیرم.\nاین کتاب است.\nمن دانشجو هستم.' },
];
