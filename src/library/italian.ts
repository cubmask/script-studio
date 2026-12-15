import { alphabetLibrary } from './alphabetic';

export const italianLibrary = alphabetLibrary('it', 'it', {
  alphabetTitle: 'Alphabet (21 letters)',
  alphabet: 'a b c d e f g h i l m n o p q r s t u v z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u' },
    { category: 'Character families', title: 'Letters in borrowed words', lines: 'j | | jeans\nk | | kiwi\nw | | weekend\nx | | taxi\ny | | yogurt' },
    { category: 'Vowels and diacritics', title: 'Accented vowels', lines: 'à | | città (city)\nè | | open e: è (is), caffè\né | | closed e: perché (why)\nì | | così (so)\nò | | però (but)\nù | | più (more)' },
    { category: 'Combinations', title: 'Hard and soft c and g', lines: 'ca co cu | | hard c: casa, cosa, cuore\nce ci | | soft c: cena, ciao\nche chi | | hard c before e, i: che, chi\nga go gu | | hard g: gatto, gonna, gusto\nge gi | | soft g: gelato, giro\nghe ghi | | hard g before e, i: spaghetti, ghiaccio' },
    { category: 'Combinations', title: 'Other letter groups', lines: 'gn | | gnocchi\ngli | | figlio\nsc sci sce | | sh sound: scena, sciare\nqu | | quando\nzz | | pizza' },
    { category: 'Similar characters', title: 'Accent and double-letter pairs', lines: 'e è | | and · is\nda dà | | from · gives\nla là | | the · there\ncasa cassa | | house · till\npala palla | | shovel · ball\ncaro carro | | dear · cart' },
  ],
  words: [['casa', 'house'], ['acqua', 'water'], ['pane', 'bread'], ['libro', 'book'], ['gatto', 'cat'], ['cane', 'dog'], ['scuola', 'school'], ['amico', 'friend'], ['madre', 'mother'], ['padre', 'father']],
  numbers: [['uno', 'one'], ['due', 'two'], ['tre', 'three'], ['quattro', 'four'], ['cinque', 'five'], ['sei', 'six'], ['sette', 'seven'], ['otto', 'eight'], ['nove', 'nine'], ['dieci', 'ten']],
  days: [['lunedì', 'Monday'], ['martedì', 'Tuesday'], ['mercoledì', 'Wednesday'], ['giovedì', 'Thursday'], ['venerdì', 'Friday'], ['sabato', 'Saturday'], ['domenica', 'Sunday']],
  expressions: [['ciao', 'hi, bye (informal)'], ['buongiorno', 'good morning, hello'], ['grazie', 'thank you'], ['prego', 'you are welcome'], ['scusi', 'excuse me (formal)'], ['arrivederci', 'goodbye'], ['sì', 'yes'], ['no', 'no'], ['per favore', 'please'], ['come stai?', 'how are you?']],
  sentences: 'Sono uno studente.\nQuesto è un libro.\nMi piace il caffè.',
});
