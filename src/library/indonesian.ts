import { alphabetLibrary } from './alphabetic';

export const indonesianLibrary = alphabetLibrary('id', 'id', {
  alphabetTitle: 'Alphabet (26 letters)',
  alphabet: 'a b c d e f g h i j k l m n o p q r s t u v w x y z',
  sets: [
    { category: 'Character families', title: 'Vowels', mode: 'character', lines: 'a e i o u' },
    { category: 'Vowels and diacritics', title: 'Vowels and diphthongs', lines: 'e | | two sounds: a schwa in enam (six), é in sore (afternoon)\nai | | pantai (beach)\nau | | pulau (island)\noi | | amboi (wow)' },
    { category: 'Combinations', title: 'Letter pairs', lines: 'ng | | dengan (with)\nny | | nyanyi (sing)\nsy | | syarat (condition)\nkh | | khusus (special)\nc | | always ch: cari (look for)' },
    { category: 'Similar characters', title: 'Minimal pairs', lines: 'bagi pagi | | for · morning\ndua tua | | two · old\nng ny | | dengan · nyanyi\ntahu | | to know · tofu (same spelling)' },
  ],
  words: [['rumah', 'house'], ['air', 'water'], ['roti', 'bread'], ['buku', 'book'], ['kucing', 'cat'], ['anjing', 'dog'], ['sekolah', 'school'], ['teman', 'friend'], ['ibu', 'mother'], ['ayah', 'father']],
  numbers: [['satu', 'one'], ['dua', 'two'], ['tiga', 'three'], ['empat', 'four'], ['lima', 'five'], ['enam', 'six'], ['tujuh', 'seven'], ['delapan', 'eight'], ['sembilan', 'nine'], ['sepuluh', 'ten']],
  days: [['Senin', 'Monday'], ['Selasa', 'Tuesday'], ['Rabu', 'Wednesday'], ['Kamis', 'Thursday'], ['Jumat', 'Friday'], ['Sabtu', 'Saturday'], ['Minggu', 'Sunday']],
  expressions: [['halo', 'hello'], ['selamat pagi', 'good morning'], ['terima kasih', 'thank you'], ['sama-sama', 'you are welcome'], ['maaf', 'sorry'], ['sampai jumpa', 'see you'], ['ya', 'yes'], ['tidak', 'no'], ['tolong', 'please (asking for help)'], ['apa kabar?', 'how are you?']],
  sentences: 'Saya pelajar.\nIni buku.\nSaya suka kopi.',
});
