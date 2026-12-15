import { alphabetLibrary } from './alphabetic';

export const romanianLibrary = alphabetLibrary('ro', 'ro', {
  alphabetTitle: 'Alphabet (31 letters)',
  alphabet: 'a ă â b c d e f g h i î j k l m n o p q r s ș t ț u v w x y z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a ă â e i î o u' },
    { category: 'Vowels and diacritics', title: 'Letters with diacritics', lines: 'ă | | casă (house)\nâ î | | the same sound: â inside a word (român), î at the start or end (înger)\nș | | s with a comma below (șase, six)\nț | | t with a comma below (țară, country)' },
    { category: 'Combinations', title: 'C and g before e and i', lines: 'ce ci | | ch sound: cer (sky), cinci (five)\nche chi | | k sound: ochi (eyes), unchi (uncle)\nge gi | | j sound: ger (frost), gin\nghe ghi | | hard g: ghem (ball of yarn), ghid (guide)\nea oa | | diphthongs: seară (evening), soare (sun)' },
    { category: 'Similar characters', title: 'Diacritic pairs', lines: 's ș | | sare (salt) · șase (six)\nt ț | | tată (father) · țară (country)\na ă â | | three different vowels\ncasa casă | | the house · house' },
  ],
  words: [['casă', 'house'], ['apă', 'water'], ['pâine', 'bread'], ['carte', 'book'], ['pisică', 'cat'], ['câine', 'dog'], ['școală', 'school'], ['prieten', 'friend'], ['mamă', 'mother'], ['tată', 'father']],
  numbers: [['unu', 'one'], ['doi', 'two'], ['trei', 'three'], ['patru', 'four'], ['cinci', 'five'], ['șase', 'six'], ['șapte', 'seven'], ['opt', 'eight'], ['nouă', 'nine'], ['zece', 'ten']],
  days: [['luni', 'Monday'], ['marți', 'Tuesday'], ['miercuri', 'Wednesday'], ['joi', 'Thursday'], ['vineri', 'Friday'], ['sâmbătă', 'Saturday'], ['duminică', 'Sunday']],
  expressions: [['bună', 'hi'], ['bună ziua', 'good day'], ['mulțumesc', 'thank you'], ['cu plăcere', 'you are welcome'], ['scuze', 'sorry'], ['la revedere', 'goodbye'], ['da', 'yes'], ['nu', 'no'], ['vă rog', 'please'], ['ce faci?', 'how are you?']],
  sentences: 'Sunt student.\nAceasta este o carte.\nÎmi place cafeaua.',
});
