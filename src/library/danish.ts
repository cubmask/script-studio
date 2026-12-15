import { alphabetLibrary } from './alphabetic';

export const danishLibrary = alphabetLibrary('da', 'da', {
  alphabetTitle: 'Alphabet (29 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z æ ø å',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u y æ ø å' },
    { category: 'Vowels and diacritics', title: 'Æ, Ø, Å and é', lines: 'æ | | æble (apple)\nø | | øre (ear)\nå | | år (year)\né | | allé, idé: in a few words' },
    { category: 'Combinations', title: 'Letter groups', lines: 'aa | | old spelling of å, kept in names (Aalborg)\nhv | | silent h: hvad, hvor\nhj | | silent h: hjem\nng | | ring\nsj | | sjov (fun)\nej øj | | hej, øje (eye)' },
    { category: 'Similar characters', title: 'Vowel pairs', lines: 'a æ | | kan · kæmpe\no ø å | | three different vowels\nfor før | | for, too · before\nhvor hver | | where · each\nar år | | scar · year' },
  ],
  words: [['hus', 'house'], ['vand', 'water'], ['brød', 'bread'], ['bog', 'book'], ['kat', 'cat'], ['hund', 'dog'], ['skole', 'school'], ['ven', 'friend'], ['mor', 'mother'], ['far', 'father']],
  numbers: [['en', 'one'], ['to', 'two'], ['tre', 'three'], ['fire', 'four'], ['fem', 'five'], ['seks', 'six'], ['syv', 'seven'], ['otte', 'eight'], ['ni', 'nine'], ['ti', 'ten']],
  days: [['mandag', 'Monday'], ['tirsdag', 'Tuesday'], ['onsdag', 'Wednesday'], ['torsdag', 'Thursday'], ['fredag', 'Friday'], ['lørdag', 'Saturday'], ['søndag', 'Sunday']],
  expressions: [['hej', 'hello'], ['tak', 'thank you'], ['selv tak', 'you are welcome'], ['undskyld', 'sorry'], ['farvel', 'goodbye'], ['ja', 'yes'], ['nej', 'no'], ['vær så venlig', 'please (formal)'], ['hvordan har du det?', 'how are you?']],
  sentences: 'Jeg er studerende.\nDet er en bog.\nJeg kan lide kaffe.',
});
