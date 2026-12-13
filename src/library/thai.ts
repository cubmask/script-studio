import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

// Consonant classes per the standard Thai school curriculum (9 middle, 11 high, 24 low).
export const THAI_MIDDLE = 'ก จ ด ต ฎ ฏ บ ป อ'.split(' ');
export const THAI_HIGH = 'ข ฃ ฉ ฐ ถ ผ ฝ ศ ษ ส ห'.split(' ');
export const THAI_LOW = 'ค ฅ ฆ ง ช ซ ฌ ญ ฑ ฒ ณ ท ธ น พ ฟ ภ ม ย ร ล ว ฬ ฮ'.split(' ');
// Acrophonic names (letter + key word), as taught in Thai schools.
const NAMES: Record<string, string> = {
  ก: 'ko kai', ข: 'kho khai', ฃ: 'kho khuat (obsolete)', ค: 'kho khwai', ฅ: 'kho khon (obsolete)', ฆ: 'kho rakhang', ง: 'ngo ngu',
  จ: 'cho chan', ฉ: 'cho ching', ช: 'cho chang', ซ: 'so so', ฌ: 'cho choe', ญ: 'yo ying', ฎ: 'do chada', ฏ: 'to patak',
  ฐ: 'tho than', ฑ: 'tho montho', ฒ: 'tho phuthao', ณ: 'no nen', ด: 'do dek', ต: 'to tao', ถ: 'tho thung', ท: 'tho thahan',
  ธ: 'tho thong', น: 'no nu', บ: 'bo baimai', ป: 'po pla', ผ: 'pho phueng', ฝ: 'fo fa', พ: 'pho phan', ฟ: 'fo fan',
  ภ: 'pho samphao', ม: 'mo ma', ย: 'yo yak', ร: 'ro ruea', ล: 'lo ling', ว: 'wo waen', ศ: 'so sala', ษ: 'so ruesi',
  ส: 'so suea', ห: 'ho hip', ฬ: 'lo chula', อ: 'o ang', ฮ: 'ho nokhuk',
};
const withNames = (cs: string[], cls: string) => cs.map((c) => `${c} | ${NAMES[c]} | ${cls} class`).join('\n');

export const thaiLibrary: LibrarySet[] = [
  { id: 'th-consonants', title: '44 consonants with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: Object.keys(NAMES).map((c) => `${c} | ${NAMES[c]}`).join('\n') },
  { id: 'th-middle', title: 'Middle-class consonants (9)', category: 'Character families', mode: 'character', source: SRC_UNICODE, lines: withNames(THAI_MIDDLE, 'middle') },
  { id: 'th-high', title: 'High-class consonants (11)', category: 'Character families', mode: 'character', source: SRC_UNICODE, lines: withNames(THAI_HIGH, 'high') },
  { id: 'th-low', title: 'Low-class consonants (24)', category: 'Character families', mode: 'character', source: SRC_UNICODE, lines: withNames(THAI_LOW, 'low') },
  { id: 'th-vowels', title: 'Vowel forms on the carrier อ (short · long)', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'อะ อา | a · aa\nอิ อี | i · ii\nอึ อื | ue · uee\nอุ อู | u · uu\nเอะ เอ | e · ee\nแอะ แอ | ae · aae\nโอะ โอ | o · oo\nเอาะ ออ | o · oo (open o)\nเออะ เออ | oe · ooe\nเอียะ เอีย | ia · iia\nเอือะ เอือ | uea · ueea\nอัวะ อัว | ua · uua\nอำ ใอ ไอ เอา | am · ai · ai · ao' },
  { id: 'th-preposed', title: 'Vowels written before the consonant', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'เก | ke\nแก | kae\nโก | ko\nใก | kai\nไก | kai' },
  { id: 'th-tone-marks', title: 'Tone marks on กา (spelling, not spoken tone)', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'กา | | no mark\nก่า | | mai ek\nก้า | | mai tho\nก๊า | | mai tri\nก๋า | | mai chattawa' },
  { id: 'th-cv', title: 'Consonant + vowel combinations', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ['ก', 'ม', 'น', 'ด', 'ส', 'ป'].map((c) => `${c}า ${c}ิ ${c}ี ${c}ุ ${c}ู เ${c} แ${c} โ${c}`).join('\n') },
  { id: 'th-stacks', title: 'Stacked marks (vowel + tone above)', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: 'ปั้น\nกิ่ง\nพี่\nน้ำ\nเสื้อ\nปู่\nตุ๊กตา' },
  { id: 'th-similar', title: 'Visually similar consonants', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ข ช ซ\nค ด ต ศ\nบ ป ษ\nผ ฝ พ ฟ\nฎ ฏ ฐ\nถ ภ\nท ห\nว ร\nน ม\nล ส\nอ ฮ\nฑ ฒ' },
  { id: 'th-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'น้ำ | nam | water\nข้าว | khao | rice\nบ้าน | ban | house\nแมว | maeo | cat\nหมา | ma | dog\nรถ | rot | car\nโรงเรียน | rongrian | school\nหนังสือ | nangsue | book\nปลา | pla | fish\nไก่ | kai | chicken' },
  { id: 'th-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'หนึ่ง | nueng | one (๑)\nสอง | song | two (๒)\nสาม | sam | three (๓)\nสี่ | si | four (๔)\nห้า | ha | five (๕)\nหก | hok | six (๖)\nเจ็ด | chet | seven (๗)\nแปด | paet | eight (๘)\nเก้า | kao | nine (๙)\nสิบ | sip | ten (๑๐)' },
  { id: 'th-digits', title: 'Thai digits ๐–๙', category: 'Numbers', mode: 'character', source: SRC_UNICODE,
    lines: '๐ | | 0\n๑ | | 1\n๒ | | 2\n๓ | | 3\n๔ | | 4\n๕ | | 5\n๖ | | 6\n๗ | | 7\n๘ | | 8\n๙ | | 9' },
  { id: 'th-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'วันอาทิตย์ | wan athit | Sunday\nวันจันทร์ | wan chan | Monday\nวันอังคาร | wan angkhan | Tuesday\nวันพุธ | wan phut | Wednesday\nวันพฤหัสบดี | wan pharuehatsabodi | Thursday\nวันศุกร์ | wan suk | Friday\nวันเสาร์ | wan sao | Saturday' },
  { id: 'th-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'สวัสดี | sawatdi | hello\nขอบคุณ | khop khun | thank you\nขอโทษ | kho thot | sorry\nไม่เป็นไร | mai pen rai | never mind\nสบายดีไหม | sabai di mai | how are you?\nลาก่อน | la kon | goodbye\nใช่ | chai | yes, that is right\nไม่ใช่ | mai chai | no, that is not right' },
  { id: 'th-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'ฉันกินข้าว\nนี่คือหนังสือ\nสวัสดีครับ ผมเรียนภาษาไทย' },
];
