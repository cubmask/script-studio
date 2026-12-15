import { alphabetLibrary } from './alphabetic';

export const hungarianLibrary = alphabetLibrary('hu', 'hu', {
  alphabetTitle: 'Single letters (35)',
  alphabet: 'a á b c d e é f g h i í j k l m n o ó ö ő p q r s t u ú ü ű v w x y z',
  sets: [
    { category: 'Script inventory', id: 'full-alphabet', title: 'Full alphabet with double letters (44)', lines: 'a á b c cs d dz dzs e é f g gy h i í j k l ly m n ny o ó ö ő p q r s sz t ty u ú ü ű v w x y z zs' },
    { category: 'Character families', title: 'Front and back vowels', lines: 'a á o ó u ú | | back vowels\ne é i í ö ő ü ű | | front vowels' },
    { category: 'Vowels and diacritics', title: 'Short and long vowels', lines: 'a á | | short · long\ne é | | short · long\ni í | | short · long\no ó | | short · long\nö ő | | short · long (double acute)\nu ú | | short · long\nü ű | | short · long (double acute)' },
    { category: 'Combinations', title: 'Double and triple letters', lines: 'cs | | csak (only)\ndz | | bodza (elderflower)\ndzs | | dzsem (jam)\ngy | | magyar (Hungarian)\nly | | folyó (river)\nny | | nyár (summer)\nsz | | szó (word)\nty | | tyúk (hen)\nzs | | zsák (sack)' },
    { category: 'Similar characters', title: 'Easily confused pairs', lines: 's sz zs | | s = sh, sz = s, zs = zh\nkor kór kör | | age · disease · circle\ntör tőr | | breaks · dagger\nmegy meggy | | goes · sour cherry' },
  ],
  words: [['ház', 'house'], ['víz', 'water'], ['kenyér', 'bread'], ['könyv', 'book'], ['macska', 'cat'], ['kutya', 'dog'], ['iskola', 'school'], ['barát', 'friend'], ['anya', 'mother'], ['apa', 'father']],
  numbers: [['egy', 'one'], ['kettő', 'two'], ['három', 'three'], ['négy', 'four'], ['öt', 'five'], ['hat', 'six'], ['hét', 'seven'], ['nyolc', 'eight'], ['kilenc', 'nine'], ['tíz', 'ten']],
  days: [['hétfő', 'Monday'], ['kedd', 'Tuesday'], ['szerda', 'Wednesday'], ['csütörtök', 'Thursday'], ['péntek', 'Friday'], ['szombat', 'Saturday'], ['vasárnap', 'Sunday']],
  expressions: [['szia', 'hi, bye (informal)'], ['jó napot', 'good day'], ['köszönöm', 'thank you'], ['szívesen', 'you are welcome'], ['bocsánat', 'sorry'], ['viszontlátásra', 'goodbye'], ['igen', 'yes'], ['nem', 'no'], ['kérem', 'please'], ['hogy vagy?', 'how are you?']],
  sentences: 'Diák vagyok.\nEz egy könyv.\nSzeretem a kávét.',
});
