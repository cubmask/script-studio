import { alphabetLibrary } from './alphabetic';

export const xhosaLibrary = alphabetLibrary('xh', 'xh', {
  alphabetTitle: 'Alphabet (26 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z',
  sets: [
    { category: 'Character families', title: 'Click letters', lines: 'c | | dental click (tsk): cinga (think)\nq | | palatal click (a pop): iqanda (egg)\nx | | lateral click (giddy-up): xela (tell)' },
    { category: 'Vowels and diacritics', title: 'Vowels', lines: 'a e i o u | | five vowels; tone is not written' },
    { category: 'Combinations', title: 'Click combinations', lines: 'c ch gc nc ngc | | dental clicks: plain, aspirated, voiced, nasal\nq qh gq nq ngq | | palatal clicks\nx xh gx nx ngx | | lateral clicks: ixhego (old man)' },
    { category: 'Combinations', title: 'Other letter groups', lines: 'hl | | hlala (sit, stay)\ndl | | dlala (play)\ntsh | | tshona (sink)\nty | | tyala (plant)\nny | | nyama (meat)' },
    { category: 'Similar characters', title: 'Easily confused sounds', lines: 'c q x | | three click places\nhl dl | | voiceless · voiced\nc ch | | plain · aspirated click' },
  ],
  words: [['indlu', 'house'], ['amanzi', 'water'], ['isonka', 'bread'], ['incwadi', 'book'], ['ikati', 'cat'], ['inja', 'dog'], ['isikolo', 'school'], ['umhlobo', 'friend'], ['umama', 'mother'], ['utata', 'father']],
  numbers: [['nye', 'one'], ['mbini', 'two'], ['ntathu', 'three'], ['ne', 'four'], ['ntlanu', 'five'], ['ntandathu', 'six'], ['sixhenxe', 'seven'], ['sibhozo', 'eight'], ['lithoba', 'nine'], ['lishumi', 'ten']],
  days: [['uMvulo', 'Monday'], ['uLwesibini', 'Tuesday'], ['uLwesithathu', 'Wednesday'], ['uLwesine', 'Thursday'], ['uLwesihlanu', 'Friday'], ['uMgqibelo', 'Saturday'], ['iCawa', 'Sunday']],
  expressions: [['molo', 'hello (to one person)'], ['molweni', 'hello (to several people)'], ['unjani?', 'how are you?'], ['enkosi', 'thank you'], ['uxolo', 'sorry, excuse me'], ['hamba kakuhle', 'goodbye (to someone leaving)'], ['sala kakuhle', 'goodbye (to someone staying)'], ['ewe', 'yes'], ['hayi', 'no'], ['nceda', 'please']],
  sentences: 'Ndingumfundi.\nLe yincwadi.\nNdithanda ikofu.',
});
