import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

const compose = (l: number, v: number, t = 0) => String.fromCharCode(0xac00 + (l * 21 + v) * 28 + t);
const BASIC_VOWELS = [0, 2, 4, 6, 8, 12, 13, 17, 18, 20]; // ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ
const BASIC_INITIALS = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18]; // ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ

export const koreanLibrary: LibrarySet[] = [
  { id: 'ko-consonants', title: 'Basic consonants (14)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ' },
  { id: 'ko-vowels', title: 'Basic vowels (10)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: 'ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ' },
  { id: 'ko-double', title: 'Double (tense) consonants (5)', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: 'ㄲ ㄸ ㅃ ㅆ ㅉ' },
  { id: 'ko-compound', title: 'Compound vowels (11)', category: 'Vowels and diacritics', mode: 'character', source: SRC_UNICODE,
    lines: 'ㅐ ㅒ ㅔ ㅖ ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ' },
  { id: 'ko-plain-aspirated-tense', title: 'Plain · aspirated · tense', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: 'ㄱ ㅋ ㄲ\nㄷ ㅌ ㄸ\nㅂ ㅍ ㅃ\nㅈ ㅊ ㅉ\nㅅ ㅆ' },
  { id: 'ko-ga-row', title: 'Consonant + vowel: 가 row to 하 row', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: BASIC_INITIALS.map((l) => BASIC_VOWELS.map((v) => compose(l, v)).join('')).join('\n') },
  { id: 'ko-batchim', title: 'Batchim: the seven final sounds', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: '각 | gak | final k (ㄱ ㅋ ㄲ)\n간 | gan | final n\n갇 | gat | final t (ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ)\n갈 | gal | final l\n감 | gam | final m\n갑 | gap | final p (ㅂ ㅍ)\n강 | gang | final ng' },
  { id: 'ko-double-batchim', title: 'Double batchim', category: 'Combinations', mode: 'word', source: SRC_AUTHORED,
    lines: '읽다 | | to read\n앉다 | | to sit\n많다 | | to be many\n넓다 | | to be wide\n삶 | | life\n없다 | | to not exist' },
  { id: 'ko-similar', title: 'Similar-looking jamo', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ㄱ ㅋ\nㄷ ㅌ ㄹ\nㅁ ㅂ\nㅅ ㅈ ㅊ\nㅇ ㅎ\nㅓ ㅏ\nㅗ ㅜ\nㅐ ㅔ\nㅒ ㅖ' },
  { id: 'ko-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: '학교 | | school\n물 | | water\n밥 | | cooked rice, meal\n집 | | house\n책 | | book\n친구 | | friend\n고양이 | | cat\n개 | | dog\n사과 | | apple\n우유 | | milk' },
  { id: 'ko-native-numbers', title: 'Native Korean numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: '하나 | | one\n둘 | | two\n셋 | | three\n넷 | | four\n다섯 | | five\n여섯 | | six\n일곱 | | seven\n여덟 | | eight\n아홉 | | nine\n열 | | ten' },
  { id: 'ko-sino-numbers', title: 'Sino-Korean numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: '일 | | one\n이 | | two\n삼 | | three\n사 | | four\n오 | | five\n육 | | six\n칠 | | seven\n팔 | | eight\n구 | | nine\n십 | | ten' },
  { id: 'ko-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: '월요일 | | Monday\n화요일 | | Tuesday\n수요일 | | Wednesday\n목요일 | | Thursday\n금요일 | | Friday\n토요일 | | Saturday\n일요일 | | Sunday' },
  { id: 'ko-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: '안녕하세요 | | hello\n감사합니다 | | thank you\n죄송합니다 | | I am sorry\n괜찮아요 | | it is okay\n네 | | yes\n아니요 | | no\n안녕히 가세요 | | goodbye (to someone leaving)\n잘 먹겠습니다 | | thank you for the meal (before eating)' },
  { id: 'ko-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: '저는 학생이에요.\n이것은 책이에요.\n한국어를 공부해요.' },
];
