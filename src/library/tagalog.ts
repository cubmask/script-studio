import { alphabetLibrary } from './alphabetic';

export const tagalogLibrary = alphabetLibrary('tl', 'tl', {
  alphabetTitle: 'Single letters (27)',
  alphabet: 'a b c d e f g h i j k l m n ñ o p q r s t u v w x y z',
  sets: [
    { category: 'Script inventory', id: 'filipino-alphabet', title: 'Filipino alphabet (28, with ng)', lines: 'a b c d e f g h i j k l m n ñ ng o p q r s t u v w x y z' },
    { category: 'Character families', title: 'Abakada (20 native letters)', lines: 'a b k d e g h i l m n ng o p r s t u w y' },
    { category: 'Vowels and diacritics', title: 'Pronunciation marks (dictionaries)', lines: 'á é í ó ú | | pahilís: stressed vowel\nà è ì ò ù | | paiwà: ends in a glottal stop\nâ ê î ô û | | pakupyâ: stressed and ends in a glottal stop' },
    { category: 'Combinations', title: 'Letter pairs', lines: 'ng | | ngipin (tooth)\nmga | | plural marker, said ma-nga\nts | | tsinelas (slippers)\nsy | | syempre (of course)\ndy | | dyaryo (newspaper)' },
    { category: 'Similar characters', title: 'Stress pairs', lines: 'áso asó | | dog · smoke\nbáka baká | | cow · maybe\npíto pitó | | whistle · seven\nng nang | | of · when, so that' },
  ],
  words: [['bahay', 'house'], ['tubig', 'water'], ['tinapay', 'bread'], ['aklat', 'book'], ['pusa', 'cat'], ['aso', 'dog'], ['paaralan', 'school'], ['kaibigan', 'friend'], ['nanay', 'mother'], ['tatay', 'father']],
  numbers: [['isa', 'one'], ['dalawa', 'two'], ['tatlo', 'three'], ['apat', 'four'], ['lima', 'five'], ['anim', 'six'], ['pito', 'seven'], ['walo', 'eight'], ['siyam', 'nine'], ['sampu', 'ten']],
  days: [['Lunes', 'Monday'], ['Martes', 'Tuesday'], ['Miyerkoles', 'Wednesday'], ['Huwebes', 'Thursday'], ['Biyernes', 'Friday'], ['Sabado', 'Saturday'], ['Linggo', 'Sunday']],
  expressions: [['kumusta', 'hello, how are you?'], ['magandang umaga', 'good morning'], ['salamat', 'thank you'], ['walang anuman', 'you are welcome'], ['pasensya na', 'sorry'], ['paalam', 'goodbye'], ['oo', 'yes'], ['hindi', 'no'], ['pakiusap', 'please (request)'], ['po', 'polite particle']],
  sentences: 'Estudyante ako.\nIto ay aklat.\nGusto ko ng kape.',
});
