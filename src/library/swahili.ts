import { alphabetLibrary } from './alphabetic';

export const swahiliLibrary = alphabetLibrary('sw', 'sw', {
  alphabetTitle: 'Letters (24, no q or x)',
  alphabet: 'a b c d e f g h i j k l m n o p r s t u v w y z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u' },
    { category: 'Vowels and diacritics', title: 'Pure and double vowels', lines: 'a e i o u | | five vowels, always said the same way\nkaa | | crab; sit (double vowel)\nmzee | | elder\nsiku | | day' },
    { category: 'Combinations', title: 'Letter pairs', lines: "ch | | chai (tea)\ndh | | dhahabu (gold)\ngh | | ghali (expensive)\nng' | | ng'ombe (cow)\nny | | nyumba (house)\nsh | | shule (school)\nth | | thelathini (thirty)" },
    { category: 'Combinations', title: 'Nasal + consonant starts', lines: 'mb | | mbuzi (goat)\nnd | | ndizi (banana)\nnj | | njia (path)\nng | | ngoma (drum)\nmw | | mwalimu (teacher)' },
    { category: 'Similar characters', title: 'Easily confused pairs', lines: "ng' ng | | ng'ombe (cow) · ngoma (drum)\nth dh | | thelathini (thirty) · dhahabu (gold)\nmbuzi mbuni | | goat · ostrich" },
  ],
  words: [['nyumba', 'house'], ['maji', 'water'], ['mkate', 'bread'], ['kitabu', 'book'], ['paka', 'cat'], ['mbwa', 'dog'], ['shule', 'school'], ['rafiki', 'friend'], ['mama', 'mother'], ['baba', 'father']],
  numbers: [['moja', 'one'], ['mbili', 'two'], ['tatu', 'three'], ['nne', 'four'], ['tano', 'five'], ['sita', 'six'], ['saba', 'seven'], ['nane', 'eight'], ['tisa', 'nine'], ['kumi', 'ten']],
  days: [['Jumatatu', 'Monday'], ['Jumanne', 'Tuesday'], ['Jumatano', 'Wednesday'], ['Alhamisi', 'Thursday'], ['Ijumaa', 'Friday'], ['Jumamosi', 'Saturday'], ['Jumapili', 'Sunday']],
  expressions: [['jambo', 'hello'], ['habari?', 'how are you? (what news?)'], ['nzuri', 'fine, good'], ['asante', 'thank you'], ['karibu', 'welcome, you are welcome'], ['samahani', 'sorry'], ['kwaheri', 'goodbye'], ['ndiyo', 'yes'], ['hapana', 'no'], ['tafadhali', 'please']],
  sentences: 'Mimi ni mwanafunzi.\nHiki ni kitabu.\nNinapenda chai.',
});
