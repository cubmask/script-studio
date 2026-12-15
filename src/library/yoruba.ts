import { alphabetLibrary } from './alphabetic';

export const yorubaLibrary = alphabetLibrary('yo', 'yo', {
  alphabetTitle: 'Single letters (24)',
  alphabet: 'a b d e ẹ f g h i j k l m n o ọ p r s ṣ t u w y',
  sets: [
    { category: 'Script inventory', id: 'abidi', title: 'Alphabet with gb (25)', lines: 'a b d e ẹ f g gb h i j k l m n o ọ p r s ṣ t u w y' },
    { category: 'Character families', title: 'Oral and nasal vowels', lines: 'a e ẹ i o ọ u | | seven oral vowels\nan ẹn in ọn un | | nasal vowels' },
    { category: 'Vowels and diacritics', title: 'Tone marks', lines: 'à a á | | low · mid (unmarked) · high\nọkọ̀ ọkọ ọkọ́ | | vehicle · husband · hoe\nìgbà igbá igba | | time · calabash · two hundred' },
    { category: 'Vowels and diacritics', title: 'Letters with a dot below', lines: 'ẹ | | open e: ẹja (fish)\nọ | | open o: ọmọ (child)\nṣ | | sh: ṣé (thank)' },
    { category: 'Combinations', title: 'Letter pairs', lines: 'gb | | gbogbo (all)\np | | said kp: pupa (red)\nń | | syllabic n with tone: ń lọ (is going)' },
    { category: 'Similar characters', title: 'With and without the dot', lines: 'e ẹ | | ewé (leaf) · ẹwà (beauty)\no ọ | | owó (money) · ọwọ́ (hand)\ns ṣ | | sọ (say) · ṣe (do)' },
  ],
  words: [['ilé', 'house'], ['omi', 'water'], ['búrẹ́dì', 'bread'], ['ìwé', 'book'], ['ológbò', 'cat'], ['ajá', 'dog'], ['ilé-ìwé', 'school'], ['ọ̀rẹ́', 'friend'], ['ìyá', 'mother'], ['bàbá', 'father']],
  numbers: [['ọ̀kan', 'one'], ['èjì', 'two'], ['ẹ̀ta', 'three'], ['ẹ̀rin', 'four'], ['àrún', 'five'], ['ẹ̀fà', 'six'], ['èje', 'seven'], ['ẹ̀jọ', 'eight'], ['ẹ̀sán', 'nine'], ['ẹ̀wá', 'ten']],
  days: [['Ọjọ́ Ajé', 'Monday'], ['Ọjọ́ Ìṣẹ́gun', 'Tuesday'], ['Ọjọ́rú', 'Wednesday'], ['Ọjọ́bọ̀', 'Thursday'], ['Ọjọ́ Ẹtì', 'Friday'], ['Ọjọ́ Àbámẹ́ta', 'Saturday'], ['Ọjọ́ Àìkú', 'Sunday']],
  expressions: [['ẹ kú àárọ̀', 'good morning (respectful)'], ['báwo ni?', 'how are you?'], ['ẹ ṣé', 'thank you (respectful)'], ['ẹ jọ̀ọ́', 'please'], ['má bínú', 'sorry'], ['ó dàbọ̀', 'goodbye'], ['bẹ́ẹ̀ ni', 'yes'], ['rárá', 'no']],
  sentences: 'Akẹ́kọ̀ọ́ ni mí.\nÌwé nìyí.\nMo fẹ́ràn ẹja.',
});
