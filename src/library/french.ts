import { alphabetLibrary } from './alphabetic';

export const frenchLibrary = alphabetLibrary('fr', 'fr', {
  alphabetTitle: 'Alphabet (26 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u y' },
    { category: 'Vowels and diacritics', title: 'Accents and the cedilla', lines: 'é | | accent aigu (été)\nè à ù | | accent grave (mère, à, où)\nê â î ô û | | accent circonflexe (fête, château)\në ï ü ÿ | | tréma: said separately (Noël, naïf)\nç | | cédille: soft c before a, o, u (ça, garçon)' },
    { category: 'Vowels and diacritics', title: 'Ligatures', lines: 'œ | | o-e ligature (cœur, sœur)\næ | | a-e ligature (ex æquo)' },
    { category: 'Combinations', title: 'Vowel spellings', lines: 'ou | | vous\noi | | moi\nai ei | | lait, neige\nau eau | | chaud, beau\neu œu | | deux, cœur\nan en | | blanc, enfant\nin ain ein | | vin, pain, plein\non | | bon\nun | | brun' },
    { category: 'Combinations', title: 'Consonant spellings', lines: 'ch | | chat\nph | | photo\ngn | | montagne\nqu | | qui\ngu | | guitare\nill | | fille\nth | | thé' },
    { category: 'Similar characters', title: 'Accent pairs', lines: 'ou où | | or · where\nla là | | the · there\na à | | has · to, at\nsur sûr | | on · sure\ndu dû | | some · owed' },
  ],
  words: [['maison', 'house'], ['eau', 'water'], ['pain', 'bread'], ['livre', 'book'], ['chat', 'cat'], ['chien', 'dog'], ['école', 'school'], ['ami', 'friend'], ['mère', 'mother'], ['père', 'father']],
  numbers: [['un', 'one'], ['deux', 'two'], ['trois', 'three'], ['quatre', 'four'], ['cinq', 'five'], ['six', 'six'], ['sept', 'seven'], ['huit', 'eight'], ['neuf', 'nine'], ['dix', 'ten']],
  days: [['lundi', 'Monday'], ['mardi', 'Tuesday'], ['mercredi', 'Wednesday'], ['jeudi', 'Thursday'], ['vendredi', 'Friday'], ['samedi', 'Saturday'], ['dimanche', 'Sunday']],
  expressions: [['bonjour', 'hello'], ['merci', 'thank you'], ['de rien', 'you are welcome'], ['pardon', 'sorry, excuse me'], ['au revoir', 'goodbye'], ['oui', 'yes'], ['non', 'no'], ["s'il vous plaît", 'please'], ['comment ça va ?', 'how are you?']],
  sentences: "Je suis étudiant.\nC'est un livre.\nJ'aime le café.",
});
