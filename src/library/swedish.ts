import { alphabetLibrary } from './alphabetic';

export const swedishLibrary = alphabetLibrary('sv', 'sv', {
  alphabetTitle: 'Alphabet (29 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z å ä ö',
  sets: [
    { category: 'Character families', title: 'Hard and soft vowels', lines: 'a o u å | | hard vowels: g and k stay hard (gata, ko)\ne i y ä ö | | soft vowels: g and k soften (göra, kör)' },
    { category: 'Vowels and diacritics', title: 'Å, Ä, Ö and é', lines: 'å | | båt (boat)\nä | | äta (eat)\nö | | öga (eye)\né | | idé (idea), in a few words and names' },
    { category: 'Combinations', title: 'Sj- and tj-sounds', lines: 'sj skj stj | | sju, skjorta, stjärna\nsk | | sk before a soft vowel: sked (spoon)\ntj kj | | tjugo, kjol\nk | | k before a soft vowel: kära (dear)' },
    { category: 'Combinations', title: 'Other letter groups', lines: 'ng | | ring\nck | | tack\nlj gj dj hj | | silent first letter: ljus, gjorde, djur, hjärta' },
    { category: 'Similar characters', title: 'Vowel pairs', lines: 'a å ä | | three different vowels\no ö | | sol (sun), söt (sweet)\nvar vår | | where · spring, our\nman män | | one (you) · men\nfar får | | father · sheep' },
  ],
  words: [['hus', 'house'], ['vatten', 'water'], ['bröd', 'bread'], ['bok', 'book'], ['katt', 'cat'], ['hund', 'dog'], ['skola', 'school'], ['vän', 'friend'], ['mamma', 'mother'], ['pappa', 'father']],
  numbers: [['ett', 'one'], ['två', 'two'], ['tre', 'three'], ['fyra', 'four'], ['fem', 'five'], ['sex', 'six'], ['sju', 'seven'], ['åtta', 'eight'], ['nio', 'nine'], ['tio', 'ten']],
  days: [['måndag', 'Monday'], ['tisdag', 'Tuesday'], ['onsdag', 'Wednesday'], ['torsdag', 'Thursday'], ['fredag', 'Friday'], ['lördag', 'Saturday'], ['söndag', 'Sunday']],
  expressions: [['hej', 'hello'], ['tack', 'thank you'], ['varsågod', 'you are welcome, here you are'], ['förlåt', 'sorry'], ['hej då', 'goodbye'], ['ja', 'yes'], ['nej', 'no'], ['snälla', 'please'], ['hur mår du?', 'how are you?']],
  sentences: 'Jag är student.\nDet här är en bok.\nJag gillar kaffe.',
});
