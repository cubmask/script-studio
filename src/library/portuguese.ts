import { alphabetLibrary } from './alphabetic';

export const portugueseLibrary = alphabetLibrary('pt', 'pt-BR', {
  alphabetTitle: 'Alphabet (26 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u' },
    { category: 'Vowels and diacritics', title: 'Accents, tilde and cedilla', lines: 'á é í ó ú | | acute: stressed open vowel (café, avó)\nâ ê ô | | circumflex: stressed closed vowel (você, avô)\nã õ | | tilde: nasal vowel (mão, põe)\nà | | crase: a + a joined (à noite)\nç | | cedilha: soft c (coração)' },
    { category: 'Combinations', title: 'Letter groups', lines: 'ch | | chuva (rain)\nlh | | trabalho (work)\nnh | | banho (bath)\nrr | | carro (car)\nss | | passo (step)\nqu gu | | queijo (cheese), guerra (war)\não ões ãe | | pão, lições, mãe' },
    { category: 'Similar characters', title: 'Accent and spelling pairs', lines: 'avô avó | | grandfather · grandmother\npais país | | parents · country\ne é | | and · is\nmas mais | | but · more\ncaro carro | | expensive · car' },
  ],
  words: [['casa', 'house'], ['água', 'water'], ['pão', 'bread'], ['livro', 'book'], ['gato', 'cat'], ['cachorro', 'dog'], ['escola', 'school'], ['amigo', 'friend'], ['mãe', 'mother'], ['pai', 'father']],
  numbers: [['um', 'one'], ['dois', 'two'], ['três', 'three'], ['quatro', 'four'], ['cinco', 'five'], ['seis', 'six'], ['sete', 'seven'], ['oito', 'eight'], ['nove', 'nine'], ['dez', 'ten']],
  days: [['segunda-feira', 'Monday'], ['terça-feira', 'Tuesday'], ['quarta-feira', 'Wednesday'], ['quinta-feira', 'Thursday'], ['sexta-feira', 'Friday'], ['sábado', 'Saturday'], ['domingo', 'Sunday']],
  expressions: [['oi', 'hi'], ['olá', 'hello'], ['obrigado', 'thank you (said by a man)'], ['obrigada', 'thank you (said by a woman)'], ['de nada', 'you are welcome'], ['desculpa', 'sorry'], ['tchau', 'bye'], ['sim', 'yes'], ['não', 'no'], ['por favor', 'please'], ['tudo bem?', 'how are you?']],
  sentences: 'Eu sou estudante.\nIsto é um livro.\nEu gosto de café.',
});
