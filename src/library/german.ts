import { alphabetLibrary } from './alphabetic';

export const germanLibrary = alphabetLibrary('de', 'de', {
  alphabetTitle: 'Alphabet (26 letters + ä ö ü ß)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z ä ö ü ß',
  // Upper-casing would turn ß into SS; the capital eszett ẞ is shown instead.
  capitals: 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z Ä Ö Ü ẞ',
  sets: [
    { category: 'Character families', title: 'Vowels and umlauts', mode: 'character', lines: 'a e i o u ä ö ü' },
    { category: 'Vowels and diacritics', title: 'Umlauts and eszett', lines: 'ä | | Mädchen (girl)\nö | | schön (beautiful)\nü | | über (over)\nß | | Straße (street): after a long vowel or diphthong' },
    { category: 'Combinations', title: 'Vowel pairs', lines: 'ei | | mein (my)\nie | | Liebe (love)\neu äu | | heute (today), Häuser (houses)\nau | | Haus (house)' },
    { category: 'Combinations', title: 'Consonant groups', lines: 'ch | | ich, Buch\nsch | | Schule\nsp st | | Spiel, Stein (shp, sht at the start)\npf | | Apfel\ntz | | Katze\nck | | Zucker' },
    { category: 'Similar characters', title: 'Umlaut and spelling pairs', lines: 'schon schön | | already · beautiful\nzahlen zählen | | to pay · to count\nWein Wien | | wine · Vienna\nMasse Maße | | mass · measures (ss after a short vowel, ß after a long one)' },
  ],
  words: [['Haus', 'house'], ['Wasser', 'water'], ['Brot', 'bread'], ['Buch', 'book'], ['Katze', 'cat'], ['Hund', 'dog'], ['Schule', 'school'], ['Freund', 'friend'], ['Mutter', 'mother'], ['Vater', 'father']],
  numbers: [['eins', 'one'], ['zwei', 'two'], ['drei', 'three'], ['vier', 'four'], ['fünf', 'five'], ['sechs', 'six'], ['sieben', 'seven'], ['acht', 'eight'], ['neun', 'nine'], ['zehn', 'ten']],
  days: [['Montag', 'Monday'], ['Dienstag', 'Tuesday'], ['Mittwoch', 'Wednesday'], ['Donnerstag', 'Thursday'], ['Freitag', 'Friday'], ['Samstag', 'Saturday'], ['Sonntag', 'Sunday']],
  expressions: [['Hallo', 'hello'], ['Guten Tag', 'good day'], ['Danke', 'thank you'], ['Bitte', 'please, you are welcome'], ['Entschuldigung', 'sorry, excuse me'], ['Tschüss', 'bye'], ['Auf Wiedersehen', 'goodbye'], ['Ja', 'yes'], ['Nein', 'no'], ["Wie geht's?", 'how are you?']],
  sentences: 'Ich bin Student.\nDas ist ein Buch.\nIch trinke gern Kaffee.',
});
