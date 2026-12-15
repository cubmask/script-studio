import { alphabetLibrary } from './alphabetic';

export const somaliLibrary = alphabetLibrary('so', 'so', {
  alphabetTitle: 'Single letters (23, no p, v or z)',
  alphabet: 'a b c d e f g h i j k l m n o q r s t u w x y',
  sets: [
    { category: 'Script inventory', id: 'alifbeeto', title: 'Alphabet in Somali order', lines: 'b t j x kh d r s sh dh c g f q k l m n w h y a e i o u' },
    { category: 'Character families', title: 'Letters with sounds unlike English', lines: 'c | | a throat sound (ʿayn): caano (milk)\nx | | a breathy h (ḥ): xoolo (livestock)\nq | | a deep k: qalin (pen)\ndh | | d with the tongue curled back: dhul (land)' },
    { category: 'Vowels and diacritics', title: 'Long vowels and the glottal stop', lines: "aa ee ii oo uu | | long vowels are written twice\nsu'aal | | question: the apostrophe (hakad) marks a glottal stop" },
    { category: 'Combinations', title: 'Letter pairs', lines: 'kh | | Khamiis (Thursday)\nsh | | shan (five)\ndh | | dhul (land)' },
    { category: 'Similar characters', title: 'Easily confused pairs', lines: 'h x | | h · breathy ḥ\nk q | | k · deep q\nd dh | | d · curled-back dh\na c | | vowel · throat consonant' },
  ],
  words: [['guri', 'house'], ['biyo', 'water'], ['rooti', 'bread'], ['buug', 'book'], ['bisad', 'cat'], ['eey', 'dog'], ['dugsi', 'school'], ['saaxiib', 'friend'], ['hooyo', 'mother'], ['aabbe', 'father']],
  numbers: [['kow', 'one'], ['laba', 'two'], ['saddex', 'three'], ['afar', 'four'], ['shan', 'five'], ['lix', 'six'], ['toddoba', 'seven'], ['siddeed', 'eight'], ['sagaal', 'nine'], ['toban', 'ten']],
  days: [['Isniin', 'Monday'], ['Talaado', 'Tuesday'], ['Arbaco', 'Wednesday'], ['Khamiis', 'Thursday'], ['Jimce', 'Friday'], ['Sabti', 'Saturday'], ['Axad', 'Sunday']],
  expressions: [['iska warran?', 'how are you?'], ['waan fiicnahay', 'I am fine'], ['mahadsanid', 'thank you'], ['soo dhawoow', 'welcome'], ['waan ka xumahay', 'I am sorry'], ['nabad gelyo', 'goodbye'], ['haa', 'yes'], ['maya', 'no'], ['fadlan', 'please']],
  sentences: 'Waxaan ahay arday.\nKani waa buug.\nWaxaan jeclahay shaah.',
});
