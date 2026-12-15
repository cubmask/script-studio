import { alphabetLibrary } from './alphabetic';

export const twiLibrary = alphabetLibrary('tw', 'tw', {
  alphabetTitle: 'Alphabet (22 letters)',
  alphabet: 'a b d e ɛ f g h i k l m n o ɔ p r s t u w y',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e ɛ i o ɔ u' },
    { category: 'Vowels and diacritics', title: 'Open and close vowels', lines: 'e ɛ | | close e · open ɛ: ɛ is like the e in bed\no ɔ | | close o · open ɔ: ɔ is like the o in hot\nƐ Ɔ | | capital forms' },
    { category: 'Combinations', title: 'Letter pairs', lines: 'dw | | dwom (song)\ngy | | gyata (lion), said like j\nhw | | hwɛ (look)\nhy | | hyia (meet), said like sh\nkw | | kwan (road)\nky | | kyerɛw (write), said like ch\nny | | nyansa (wisdom)\ntw | | Twi' },
    { category: 'Similar characters', title: 'Easily confused pairs', lines: 'e ɛ | | two different vowels\no ɔ | | two different vowels\nky gy | | ch sound · j sound\nhw hy | | rounded h · sh sound' },
  ],
  words: [['efie', 'house'], ['nsuo', 'water'], ['paanoo', 'bread'], ['nwoma', 'book'], ['agyinamoa', 'cat'], ['ɔkraman', 'dog'], ['sukuu', 'school'], ['adamfo', 'friend'], ['maame', 'mother'], ['agya', 'father']],
  numbers: [['baako', 'one'], ['mmienu', 'two'], ['mmiɛnsa', 'three'], ['ɛnan', 'four'], ['enum', 'five'], ['nsia', 'six'], ['nson', 'seven'], ['nwɔtwe', 'eight'], ['nkron', 'nine'], ['du', 'ten']],
  days: [['Dwoada', 'Monday'], ['Benada', 'Tuesday'], ['Wukuada', 'Wednesday'], ['Yawoada', 'Thursday'], ['Fiada', 'Friday'], ['Memeneda', 'Saturday'], ['Kwasiada', 'Sunday']],
  expressions: [['maakye', 'good morning'], ['akwaaba', 'welcome'], ['wo ho te sɛn?', 'how are you?'], ['me ho yɛ', 'I am fine'], ['medaase', 'thank you'], ['mepa wo kyɛw', 'please, excuse me'], ['kafra', 'sorry'], ['nante yie', 'goodbye (walk well)'], ['aane', 'yes'], ['daabi', 'no']],
  sentences: 'Meyɛ sukuuni.\nWei yɛ nwoma.\nMepɛ nsuo.',
});
