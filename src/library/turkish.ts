import { alphabetLibrary } from './alphabetic';

export const turkishLibrary = alphabetLibrary('tr', 'tr', {
  alphabetTitle: 'Alphabet (29 letters)',
  alphabet: 'a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y z',
  capitals: 'A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z',
  sets: [
    { category: 'Character families', title: 'Vowel harmony groups', lines: 'a ı o u | | back vowels\ne i ö ü | | front vowels' },
    { category: 'Vowels and diacritics', title: 'Letters with marks', lines: 'ç | | ch: çay (tea)\nğ | | soft g, lengthens the vowel: dağ (mountain)\nı I | | dotless i: ılık (warm)\ni İ | | dotted i keeps its dot as a capital: İstanbul\nö ü | | göz (eye), gül (rose)\nş | | sh: şeker (sugar)\nâ î û | | circumflex in some loanwords: kâğıt (paper)' },
    { category: 'Combinations', title: 'Suffixes and vowel harmony', lines: 'evler | | houses (-ler after front vowels)\nkitaplar | | books (-lar after back vowels)\nevde | | in the house\nokulda | | at school\ngözlük | | glasses' },
    { category: 'Similar characters', title: 'Letters with and without marks', lines: 'ı i | | kır (countryside) · kir (dirt)\no ö | | ol (be) · öl (die)\nu ü | | un (flour) · ün (fame)\ns ş | | sis (fog) · şiş (skewer)\nc ç | | cam (glass) · çam (pine)\ng ğ | | the soft g never starts a word' },
  ],
  words: [['ev', 'house'], ['su', 'water'], ['ekmek', 'bread'], ['kitap', 'book'], ['kedi', 'cat'], ['köpek', 'dog'], ['okul', 'school'], ['arkadaş', 'friend'], ['anne', 'mother'], ['baba', 'father']],
  numbers: [['bir', 'one'], ['iki', 'two'], ['üç', 'three'], ['dört', 'four'], ['beş', 'five'], ['altı', 'six'], ['yedi', 'seven'], ['sekiz', 'eight'], ['dokuz', 'nine'], ['on', 'ten']],
  days: [['Pazartesi', 'Monday'], ['Salı', 'Tuesday'], ['Çarşamba', 'Wednesday'], ['Perşembe', 'Thursday'], ['Cuma', 'Friday'], ['Cumartesi', 'Saturday'], ['Pazar', 'Sunday']],
  expressions: [['merhaba', 'hello'], ['teşekkür ederim', 'thank you'], ['rica ederim', 'you are welcome'], ['özür dilerim', 'sorry'], ['hoşça kal', 'goodbye (said by the one leaving)'], ['evet', 'yes'], ['hayır', 'no'], ['lütfen', 'please'], ['nasılsın?', 'how are you?']],
  sentences: 'Ben öğrenciyim.\nBu bir kitap.\nÇay severim.',
});
