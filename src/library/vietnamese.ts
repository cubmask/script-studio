import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

const TONES = (v: string) => {
  const marks = ['', '̀', '́', '̉', '̃', '̣'];
  return marks.map((m) => (v + m).normalize('NFC')).join(' ');
};

export const vietnameseLibrary: LibrarySet[] = [
  { id: 'vi-alphabet', title: 'Alphabet (29 letters)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: 'a ă â b c d đ e ê g h i k l m n o ô ơ p q r s t u ư v x y' },
  { id: 'vi-capitals', title: 'Capital letters', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: 'A Ă Â B C D Đ E Ê G H I K L M N O Ô Ơ P Q R S T U Ư V X Y' },
  { id: 'vi-vowel-quality', title: 'Vowel-quality marks (breve, circumflex, horn)', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'a ă â | | plain · breve · circumflex\ne ê | | plain · circumflex\no ô ơ | | plain · circumflex · horn\nu ư | | plain · horn\nd đ | | d · crossed d' },
  { id: 'vi-tones-ma', title: 'Six tones on "ma"', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'ma | | ngang (level)\nmà | | huyền (falling)\nmá | | sắc (rising)\nmả | | hỏi (dipping)\nmã | | ngã (broken rising)\nmạ | | nặng (heavy)' },
  { id: 'vi-tone-grid', title: 'Every vowel with every tone mark', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ['a', 'ă', 'â', 'e', 'ê', 'i', 'o', 'ô', 'ơ', 'u', 'ư', 'y'].map((v) => `${TONES(v)} | | ${v}: ngang · huyền · sắc · hỏi · ngã · nặng`).join('\n') },
  { id: 'vi-vowel-combos', title: 'Common vowel combinations', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: 'ai ao au âu ay ây\neo êu ia iu iê yê\noa oe oi ôi ơi\nua uê ui uy ưa ưi ươ ưu uô' },
  { id: 'vi-initials', title: 'Consonant clusters (initials)', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: 'ch gh gi kh ng ngh nh ph qu th tr' },
  { id: 'vi-tone-pairs', title: 'Tone minimal pairs', category: 'Similar characters', mode: 'word', source: SRC_AUTHORED,
    lines: 'ma | | ghost\nmà | | but\nmá | | mother (Southern); cheek\nmả | | grave, tomb\nmã | | horse (Sino-Vietnamese); code\nmạ | | rice seedling' },
  { id: 'vi-vowel-pairs', title: 'Vowel minimal pairs', category: 'Similar characters', mode: 'word', source: SRC_AUTHORED,
    lines: 'tam tăm tâm\nđo đô đơ\ncu cư\nhe hê' },
  { id: 'vi-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'nhà | | house\nnước | | water\ncơm | | cooked rice\nsách | | book\nmèo | | cat\nchó | | dog\ntrường | | school\nbạn | | friend\nmẹ | | mother\nbố | | father (Northern)' },
  { id: 'vi-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'một | | one\nhai | | two\nba | | three\nbốn | | four\nnăm | | five\nsáu | | six\nbảy | | seven\ntám | | eight\nchín | | nine\nmười | | ten' },
  { id: 'vi-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'thứ hai | | Monday\nthứ ba | | Tuesday\nthứ tư | | Wednesday\nthứ năm | | Thursday\nthứ sáu | | Friday\nthứ bảy | | Saturday\nchủ nhật | | Sunday' },
  { id: 'vi-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'xin chào | | hello\ncảm ơn | | thank you\nkhông có gì | | you are welcome\nxin lỗi | | sorry\ntạm biệt | | goodbye\nvâng | | yes (Northern, polite)\nkhông | | no\nbạn khỏe không? | | how are you?' },
  { id: 'vi-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'Tôi là sinh viên.\nĐây là quyển sách.\nTôi thích uống cà phê.' },
];
