import { alphabetLibrary } from './alphabetic';

export const polishLibrary = alphabetLibrary('pl', 'pl', {
  alphabetTitle: 'Alphabet (32 letters)',
  alphabet: 'a ą b c ć d e ę f g h i j k l ł m n ń o ó p r s ś t u w y z ź ż',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a ą e ę i o ó u y' },
    { category: 'Vowels and diacritics', title: 'Letters with diacritics', lines: 'ą ę | | nasal vowels: są, się\nć ś ź ń | | soft consonants: ćma, śnieg, źle, koń\nł | | said like English w: łyżka (spoon)\nó | | said like u: góra (mountain)\nż | | żaba (frog)' },
    { category: 'Combinations', title: 'Double letters', lines: 'ch | | chleb (bread)\ncz | | czas (time)\nsz | | szkoła (school)\nrz | | rzeka (river), said like ż\ndz dź dż | | dzwon, dźwięk, dżem\nci si zi ni | | soft before i: ciocia, siedem, zima, nie' },
    { category: 'Similar characters', title: 'Same sound, different spelling', lines: 'ż rz | | żaba · rzeka\nu ó | | mur · góra\nh ch | | hak · chleb\nl ł | | lata (years) · łata (patch)' },
  ],
  words: [['dom', 'house'], ['woda', 'water'], ['chleb', 'bread'], ['książka', 'book'], ['kot', 'cat'], ['pies', 'dog'], ['szkoła', 'school'], ['przyjaciel', 'friend'], ['mama', 'mother'], ['tata', 'father']],
  numbers: [['jeden', 'one'], ['dwa', 'two'], ['trzy', 'three'], ['cztery', 'four'], ['pięć', 'five'], ['sześć', 'six'], ['siedem', 'seven'], ['osiem', 'eight'], ['dziewięć', 'nine'], ['dziesięć', 'ten']],
  days: [['poniedziałek', 'Monday'], ['wtorek', 'Tuesday'], ['środa', 'Wednesday'], ['czwartek', 'Thursday'], ['piątek', 'Friday'], ['sobota', 'Saturday'], ['niedziela', 'Sunday']],
  expressions: [['cześć', 'hi, bye'], ['dzień dobry', 'good day'], ['dziękuję', 'thank you'], ['proszę', 'please, you are welcome'], ['przepraszam', 'sorry'], ['do widzenia', 'goodbye'], ['tak', 'yes'], ['nie', 'no'], ['jak się masz?', 'how are you?']],
  sentences: 'Jestem studentem.\nTo jest książka.\nLubię kawę.',
});
