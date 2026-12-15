import { alphabetLibrary } from './alphabetic';

export const russianLibrary = alphabetLibrary('ru', 'ru', {
  alphabetTitle: 'Alphabet (33 letters)',
  alphabet: 'а б в г д е ё ж з и й к л м н о п р с т у ф х ц ч ш щ ъ ы ь э ю я',
  sets: [
    { category: 'Character families', title: 'Hard and soft vowels', lines: 'а э ы о у | | hard-series vowels\nя е и ё ю | | soft-series vowels: soften the consonant before them' },
    { category: 'Character families', title: 'Look-alikes of Latin letters', lines: 'а е о к м т | | look and sound much like Latin letters\nв н р с у х | | look Latin but sound v, n, r, s, u, kh' },
    { category: 'Character families', title: 'Hard and soft signs', lines: 'ь | | soft sign: мать (mother)\nъ | | hard sign: подъезд (entrance)' },
    { category: 'Vowels and diacritics', title: 'Stress marks (learner texts)', lines: 'вода́ | | water\nмолоко́ | | milk\nмаши́на | | car\nхорошо́ | | good, well\nё | | always stressed; often printed as е' },
    { category: 'Combinations', title: 'Spelling rules', lines: 'жи ши | | always и, said ы: жить, шить\nча ща | | always а: час, площадь\nчу щу | | always у: чудо, щука\nтся ться | | verb endings, said tsa' },
    { category: 'Similar characters', title: 'Easily confused letters', lines: 'ш щ | | ш · щ (extra tail)\nи й | | и · й (short i)\nь ъ | | soft sign · hard sign\nе ё э | | ye · yo · e\nы ь | | a vowel · a sign' },
  ],
  words: [['дом', 'house'], ['вода', 'water'], ['хлеб', 'bread'], ['книга', 'book'], ['кошка', 'cat'], ['собака', 'dog'], ['школа', 'school'], ['друг', 'friend'], ['мама', 'mother'], ['папа', 'father']],
  numbers: [['один', 'one'], ['два', 'two'], ['три', 'three'], ['четыре', 'four'], ['пять', 'five'], ['шесть', 'six'], ['семь', 'seven'], ['восемь', 'eight'], ['девять', 'nine'], ['десять', 'ten']],
  days: [['понедельник', 'Monday'], ['вторник', 'Tuesday'], ['среда', 'Wednesday'], ['четверг', 'Thursday'], ['пятница', 'Friday'], ['суббота', 'Saturday'], ['воскресенье', 'Sunday']],
  expressions: [['привет', 'hi'], ['здравствуйте', 'hello (formal)'], ['спасибо', 'thank you'], ['пожалуйста', 'please, you are welcome'], ['извините', 'sorry, excuse me'], ['до свидания', 'goodbye'], ['да', 'yes'], ['нет', 'no'], ['как дела?', 'how are you?']],
  sentences: 'Я студент.\nЭто книга.\nЯ люблю кофе.',
});
