import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

const VARGAS: [string, string][] = [
  ['क ख ग घ ङ', 'velar (ka-varga)'], ['च छ ज झ ञ', 'palatal (ca-varga)'], ['ट ठ ड ढ ण', 'retroflex (ṭa-varga)'],
  ['त थ द ध न', 'dental (ta-varga)'], ['प फ ब भ म', 'labial (pa-varga)'], ['य र ल व', 'semivowels'], ['श ष स ह', 'sibilants and h'],
];
const MATRAS: [string, string, string][] = [
  ['का', 'kā', 'ā'], ['कि', 'ki', 'i (written before)'], ['की', 'kī', 'ī'], ['कु', 'ku', 'u'], ['कू', 'kū', 'ū'], ['कृ', 'kr̥', 'r̥'],
  ['के', 'ke', 'e'], ['कै', 'kai', 'ai'], ['को', 'ko', 'o'], ['कौ', 'kau', 'au'], ['कं', 'kaṃ', 'anusvāra'], ['कँ', 'kam̐', 'candrabindu'], ['कः', 'kaḥ', 'visarga'],
];

export const hindiLibrary: LibrarySet[] = [
  { id: 'hi-vowels', title: 'Vowels (svar)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: 'अ | a\nआ | ā\nइ | i\nई | ī\nउ | u\nऊ | ū\nऋ | r̥\nए | e\nऐ | ai\nओ | o\nऔ | au\nअं | aṃ\nअः | aḥ' },
  { id: 'hi-consonants', title: 'Consonants (vyañjan)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: VARGAS.flatMap(([cs]) => cs.split(' ')).join('\n') },
  { id: 'hi-vargas', title: 'Consonants by place of articulation', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: VARGAS.map(([cs, n]) => `${cs} | | ${n}`).join('\n') },
  { id: 'hi-matras', title: 'Vowel signs (mātrā) on क', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: MATRAS.map(([w, r, m]) => `${w} | ${r} | ${m}`).join('\n') },
  { id: 'hi-nukta', title: 'Nukta letters', category: 'Vowels and diacritics', mode: 'character', source: SRC_UNICODE,
    lines: 'क़ | q\nख़ | k͟h\nग़ | ġ\nज़ | z\nड़ | ṛ\nढ़ | ṛh\nफ़ | f' },
  { id: 'hi-conjuncts', title: 'Common conjuncts', category: 'Combinations', mode: 'character', source: SRC_UNICODE,
    lines: 'क्ष | kṣ\nत्र | tr\nज्ञ | jñ | said gy in Hindi\nश्र | śr\nप्र | pr\nक्र | kr\nस्त | st\nद्ध | ddh' },
  { id: 'hi-cv', title: 'Consonant + vowel rows', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ['क', 'म', 'न', 'स', 'र', 'ल'].map((c) => ['', 'ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ो'].map((m) => c + m).join(' ')).join('\n') },
  { id: 'hi-similar', title: 'Visually similar letters', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ख रव | | kha vs ra + va\nब व\nघ ध\nभ म\nप ष य\nड ङ ड़\nठ ढ\nद ढ' },
  { id: 'hi-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'पानी | pānī | water\nघर | ghar | house\nकिताब | kitāb | book\nमाँ | mā̃ | mother\nदोस्त | dost | friend\nखाना | khānā | food\nकलम | kalam | pen\nदिन | din | day\nरात | rāt | night\nस्कूल | skūl | school' },
  { id: 'hi-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'एक | ek | one (१)\nदो | do | two (२)\nतीन | tīn | three (३)\nचार | cār | four (४)\nपाँच | pā̃c | five (५)\nछह | chah | six (६)\nसात | sāt | seven (७)\nआठ | āṭh | eight (८)\nनौ | nau | nine (९)\nदस | das | ten (१०)' },
  { id: 'hi-digits', title: 'Devanagari digits ०–९', category: 'Numbers', mode: 'character', source: SRC_UNICODE,
    lines: '०१२३४५६७८९'.split('').map((d, i) => `${d} | | ${i}`).join('\n') },
  { id: 'hi-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'सोमवार | somvār | Monday\nमंगलवार | maṅgalvār | Tuesday\nबुधवार | budhvār | Wednesday\nगुरुवार | guruvār | Thursday\nशुक्रवार | śukravār | Friday\nशनिवार | śanivār | Saturday\nरविवार | ravivār | Sunday' },
  { id: 'hi-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'नमस्ते | namaste | hello\nधन्यवाद | dhanyavād | thank you\nहाँ | hā̃ | yes\nनहीं | nahī̃ | no\nआप कैसे हैं? | āp kaise haĩ? | how are you?\nफिर मिलेंगे | phir milẽge | see you again\nमाफ़ कीजिए | māf kījie | excuse me, sorry' },
  { id: 'hi-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'मैं हिंदी सीख रहा हूँ।\nयह किताब है।\nपानी कहाँ है?' },
];
