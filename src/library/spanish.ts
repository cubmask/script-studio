import { alphabetLibrary } from './alphabetic';

export const spanishLibrary = alphabetLibrary('es', 'es', {
  alphabetTitle: 'Alphabet (27 letters)',
  alphabet: 'a b c d e f g h i j k l m n ñ o p q r s t u v w x y z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u' },
    { category: 'Vowels and diacritics', title: 'Accents, diéresis and ñ', lines: 'á é í ó ú | | written stress (café, árbol)\nü | | said u in güe, güi (pingüino)\nñ | | eñe (año, niño)' },
    { category: 'Combinations', title: 'Letter groups', lines: 'ch | | chico\nll | | llamar\nrr | | perro\nque qui | | queso, quince (silent u)\ngue gui | | guerra, guitarra (silent u)\ngüe güi | | pingüino (u is said)\nce ci | | cena, cine\nge gi | | gente, gigante' },
    { category: 'Similar characters', title: 'Accent and spelling pairs', lines: 'si sí | | if · yes\nel él | | the · he\ntu tú | | your · you\nmas más | | but · more\npero perro | | but · dog\ncana caña | | grey hair · cane' },
  ],
  words: [['casa', 'house'], ['agua', 'water'], ['pan', 'bread'], ['libro', 'book'], ['gato', 'cat'], ['perro', 'dog'], ['escuela', 'school'], ['amigo', 'friend'], ['madre', 'mother'], ['padre', 'father']],
  numbers: [['uno', 'one'], ['dos', 'two'], ['tres', 'three'], ['cuatro', 'four'], ['cinco', 'five'], ['seis', 'six'], ['siete', 'seven'], ['ocho', 'eight'], ['nueve', 'nine'], ['diez', 'ten']],
  days: [['lunes', 'Monday'], ['martes', 'Tuesday'], ['miércoles', 'Wednesday'], ['jueves', 'Thursday'], ['viernes', 'Friday'], ['sábado', 'Saturday'], ['domingo', 'Sunday']],
  expressions: [['hola', 'hello'], ['gracias', 'thank you'], ['de nada', 'you are welcome'], ['perdón', 'sorry'], ['adiós', 'goodbye'], ['sí', 'yes'], ['no', 'no'], ['por favor', 'please'], ['¿cómo estás?', 'how are you?']],
  sentences: 'Soy estudiante.\nEsto es un libro.\n¿Te gusta el café?',
});
