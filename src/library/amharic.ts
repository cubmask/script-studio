import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

/** Core Amharic consonant series (first-order fidel), in traditional hallehamme order. ቨ is used for loanwords. */
export const AMHARIC_CORE = 'ሀ ለ ሐ መ ሠ ረ ሰ ሸ ቀ በ ቨ ተ ቸ ኀ ነ ኘ አ ከ ኸ ወ ዐ ዘ ዠ የ ደ ጀ ገ ጠ ጨ ጰ ጸ ፀ ፈ ፐ'.split(' ');
/** Labialised (-wa) forms used in Amharic. */
export const AMHARIC_LABIALISED = 'ሏ ሟ ሯ ሷ ሿ ቧ ቷ ቿ ኗ ኟ ዟ ዧ ዷ ጇ ጧ ጯ ጷ ጿ ፏ ቋ ኳ ጓ'.split(' ');
const ORDERS = ['ä', 'u', 'i', 'a', 'e', 'ə', 'o'];
const family = (base: string) => Array.from({ length: 7 }, (_, i) => String.fromCodePoint(base.codePointAt(0)! + i));

export const amharicLibrary: LibrarySet[] = [
  { id: 'am-families', title: 'All 34 core families in seven orders', category: 'Script inventory', mode: 'word', source: SRC_UNICODE,
    lines: AMHARIC_CORE.map((b) => family(b).join('')).join('\n') },
  { id: 'am-first-order', title: 'First-order fidel (one per family)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: AMHARIC_CORE.join(' ') },
  { id: 'am-family-table', title: 'Family table: one family per row, seven cells', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: AMHARIC_CORE.slice(0, 12).map((b) => family(b).join('')).join('\n') },
  ...[1, 3, 5].map((o) => ({
    id: `am-order-${o + 1}`, title: `Order ${o + 1} (${ORDERS[o]}) across all families`, category: 'Character families' as const, mode: 'character' as const, source: SRC_UNICODE,
    lines: AMHARIC_CORE.map((b) => String.fromCodePoint(b.codePointAt(0)! + o)).join(' '),
  })),
  { id: 'am-labialised', title: 'Labialised forms (-wa)', category: 'Combinations', mode: 'character', source: SRC_UNICODE,
    lines: AMHARIC_LABIALISED.join(' ') },
  { id: 'am-homophones', title: 'Same sound, different families', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ሀ ሐ ኀ ኸ | ha\nሰ ሠ | sä\nአ ዐ | a\nጸ ፀ | ts\'ä' },
  { id: 'am-confusion', title: 'Visually similar fidel', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ለ ሰ\nበ ሰ ለ\nተ ፐ\nጠ ጨ\nደ ጀ\nዘ ዠ\nሸ ቸ\nነ ኘ\nመ ሠ ፀ\nገ ፐ\nሀ ሆ ሁ' },
  { id: 'am-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'ቤት | | house\nውሃ | | water\nዳቦ | | bread\nቡና | | coffee\nልጅ | | child\nእናት | | mother\nአባት | | father\nመጽሐፍ | | book\nድመት | | cat\nውሻ | | dog' },
  { id: 'am-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'አንድ | | one\nሁለት | | two\nሦስት | | three\nአራት | | four\nአምስት | | five\nስድስት | | six\nሰባት | | seven\nስምንት | | eight\nዘጠኝ | | nine\nአሥር | | ten' },
  { id: 'am-numerals', title: 'Ethiopic numerals ፩–፲', category: 'Numbers', mode: 'character', source: SRC_UNICODE,
    lines: '፩ | | 1\n፪ | | 2\n፫ | | 3\n፬ | | 4\n፭ | | 5\n፮ | | 6\n፯ | | 7\n፰ | | 8\n፱ | | 9\n፲ | | 10' },
  { id: 'am-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'እሑድ | | Sunday\nሰኞ | | Monday\nማክሰኞ | | Tuesday\nረቡዕ | | Wednesday\nሐሙስ | | Thursday\nዓርብ | | Friday\nቅዳሜ | | Saturday' },
  { id: 'am-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'ሰላም | | hello, peace\nአመሰግናለሁ | | thank you\nእንደምን ነህ? | | how are you? (to a man)\nእንደምን ነሽ? | | how are you? (to a woman)\nአዎ | | yes\nአይ | | no\nይቅርታ | | sorry\nደህና ሁን | | goodbye (to a man)' },
  { id: 'am-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'ይህ ቤት ነው።\nቡና እወዳለሁ።\nአማርኛ እማራለሁ።' },
];
