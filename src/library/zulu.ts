import { alphabetLibrary } from './alphabetic';

export const zuluLibrary = alphabetLibrary('zu', 'zu', {
  alphabetTitle: 'Alphabet (26 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z',
  sets: [
    { category: 'Character families', title: 'Click letters', lines: 'c | | dental click (tsk): cela (ask)\nq | | palatal click (a pop): iqanda (egg)\nx | | lateral click (giddy-up): xoxa (chat)' },
    { category: 'Vowels and diacritics', title: 'Vowels', lines: 'a e i o u | | five vowels; tone is not written' },
    { category: 'Combinations', title: 'Click combinations', lines: 'c ch gc nc | | dental clicks: plain, aspirated, voiced, nasal\nq qh gq nq | | palatal clicks\nx xh gx nx | | lateral clicks' },
    { category: 'Combinations', title: 'Other letter groups', lines: 'hl | | hlala (sit, stay)\ndl | | dlala (play)\nsh | | shaya (hit)\nbh | | bhala (write)\nkh ph th | | aspirated: khuluma (speak), phila (live), thatha (take)' },
    { category: 'Similar characters', title: 'Easily confused sounds', lines: 'c q x | | three click places\nhl dl | | voiceless · voiced\nk kh | | plain · aspirated\nb bh | | implosive b · plain b' },
  ],
  words: [['indlu', 'house'], ['amanzi', 'water'], ['isinkwa', 'bread'], ['incwadi', 'book'], ['ikati', 'cat'], ['inja', 'dog'], ['isikole', 'school'], ['umngane', 'friend'], ['umama', 'mother'], ['ubaba', 'father']],
  numbers: [['kunye', 'one'], ['kubili', 'two'], ['kuthathu', 'three'], ['kune', 'four'], ['kuhlanu', 'five'], ['isithupha', 'six'], ['isikhombisa', 'seven'], ['isishiyagalombili', 'eight'], ['isishiyagalolunye', 'nine'], ['ishumi', 'ten']],
  days: [['uMsombuluko', 'Monday'], ['uLwesibili', 'Tuesday'], ['uLwesithathu', 'Wednesday'], ['uLwesine', 'Thursday'], ['uLwesihlanu', 'Friday'], ['uMgqibelo', 'Saturday'], ['iSonto', 'Sunday']],
  expressions: [['sawubona', 'hello (to one person)'], ['sanibonani', 'hello (to several people)'], ['unjani?', 'how are you?'], ['ngiyabonga', 'thank you'], ['uxolo', 'sorry, excuse me'], ['hamba kahle', 'goodbye (to someone leaving)'], ['sala kahle', 'goodbye (to someone staying)'], ['yebo', 'yes'], ['cha', 'no'], ['ngicela', 'please (I ask for)']],
  sentences: 'Ngingumfundi.\nLena yincwadi.\nNgithanda itiye.',
});
