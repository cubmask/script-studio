import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

/** The 35 letters (paintī) in traditional order, with their names. */
const PAINTI: [string, string][] = [
  ['ੳ', 'ūṛā'], ['ਅ', 'aiṛā'], ['ੲ', 'īṛī'], ['ਸ', 'sassā'], ['ਹ', 'hāhā'],
  ['ਕ', 'kakkā'], ['ਖ', 'khakkhā'], ['ਗ', 'gaggā'], ['ਘ', 'ghaggā'], ['ਙ', 'ṅaṅṅā'],
  ['ਚ', 'caccā'], ['ਛ', 'chacchā'], ['ਜ', 'jajjā'], ['ਝ', 'jhajjā'], ['ਞ', 'ñaññā'],
  ['ਟ', 'ṭaiṅkā'], ['ਠ', 'ṭhaṭṭhā'], ['ਡ', 'ḍaḍḍā'], ['ਢ', 'ḍhaḍḍā'], ['ਣ', 'ṇāṇā'],
  ['ਤ', 'tattā'], ['ਥ', 'thatthā'], ['ਦ', 'daddā'], ['ਧ', 'dhaddā'], ['ਨ', 'nannā'],
  ['ਪ', 'pappā'], ['ਫ', 'phapphā'], ['ਬ', 'babbā'], ['ਭ', 'bhabbā'], ['ਮ', 'mammā'],
  ['ਯ', 'yayyā'], ['ਰ', 'rārā'], ['ਲ', 'lallā'], ['ਵ', 'vāvā'], ['ੜ', 'ṛāṛā'],
];
const ROWS = ['ੳ ਅ ੲ ਸ ਹ', 'ਕ ਖ ਗ ਘ ਙ', 'ਚ ਛ ਜ ਝ ਞ', 'ਟ ਠ ਡ ਢ ਣ', 'ਤ ਥ ਦ ਧ ਨ', 'ਪ ਫ ਬ ਭ ਮ', 'ਯ ਰ ਲ ਵ ੜ'];

export const punjabiLibrary: LibrarySet[] = [
  { id: 'pa-painti', title: 'The 35 letters (paintī) with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: PAINTI.map(([c, n]) => `${c} | ${n}`).join('\n') },
  { id: 'pa-rows', title: 'Letters in their seven rows', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: ROWS.join('\n') },
  { id: 'pa-nukta', title: 'Letters with a dot at the foot (pair bindī)', category: 'Character families', mode: 'character', source: SRC_UNICODE,
    lines: 'ਸ਼ | ś\nਖ਼ | k͟h\nਗ਼ | ġ\nਜ਼ | z\nਫ਼ | f\nਲ਼ | ḷ' },
  { id: 'pa-matras', title: 'Vowel signs (lagā mātrā) on ਕ', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'ਕ | ka | muktā (no sign)\nਕਾ | kā | kannā\nਕਿ | ki | sihārī (written before)\nਕੀ | kī | bihārī\nਕੁ | ku | auṅkaṛ\nਕੂ | kū | dulaiṅkaṛ\nਕੇ | ke | lāvā̃\nਕੈ | kai | dulāvā̃\nਕੋ | ko | hoṛā\nਕੌ | kau | kanauṛā' },
  { id: 'pa-vowels', title: 'Independent vowels on the three carriers', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'ਅ ਆ ਐ ਔ | a · ā · ai · au | on aiṛā\nੲ ਇ ਈ ਏ | i · ī · e | on īṛī\nੳ ਉ ਊ ਓ | u · ū · o | on ūṛā' },
  { id: 'pa-nasal-addak', title: 'Bindī, ṭippī and addhak', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'ਮਾਂ | mā̃ | bindī (nasal)\nਨਹੀਂ | nahī̃ | bindī\nਪੰਜ | panj | ṭippī\nਮੁੰਡਾ | muṇḍā | ṭippī\nਇੱਕ | ikk | addhak (doubles the next letter)\nਸੱਤ | satt | addhak' },
  { id: 'pa-pairin', title: 'Subjoined letters (pairīṅ)', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: 'ਪ੍ਰ | pr | pairīṅ rārā\nਸ੍ਰੀ | srī | pairīṅ rārā\nਕ੍ਰ | kr | pairīṅ rārā\nਪੜ੍ਹ | paṛh | pairīṅ hāhā' },
  { id: 'pa-cv', title: 'Consonant + vowel rows', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: ['ਕ', 'ਮ', 'ਨ', 'ਸ', 'ਰ', 'ਲ'].map((c) => ['', 'ਾ', 'ਿ', 'ੀ', 'ੁ', 'ੂ', 'ੇ', 'ੋ'].map((m) => c + m).join(' ')).join('\n') },
  { id: 'pa-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'ਪਾਣੀ | pāṇī | water\nਘਰ | ghar | house\nਕਿਤਾਬ | kitāb | book\nਮਾਂ | mā̃ | mother\nਦੋਸਤ | dost | friend\nਰੋਟੀ | roṭī | bread\nਦਿਨ | din | day\nਰਾਤ | rāt | night\nਕਲਮ | kalam | pen' },
  { id: 'pa-numbers', title: 'Numbers 1–10', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'ਇੱਕ | ikk | one (੧)\nਦੋ | do | two (੨)\nਤਿੰਨ | tinn | three (੩)\nਚਾਰ | cār | four (੪)\nਪੰਜ | panj | five (੫)\nਛੇ | che | six (੬)\nਸੱਤ | satt | seven (੭)\nਅੱਠ | aṭṭh | eight (੮)\nਨੌਂ | naũ | nine (੯)\nਦਸ | das | ten (੧੦)' },
  { id: 'pa-digits', title: 'Gurmukhi digits ੦–੯', category: 'Numbers', mode: 'character', source: SRC_UNICODE,
    lines: '੦੧੨੩੪੫੬੭੮੯'.split('').map((d, i) => `${d} | | ${i}`).join('\n') },
  { id: 'pa-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'ਸੋਮਵਾਰ | somvār | Monday\nਮੰਗਲਵਾਰ | maṅgalvār | Tuesday\nਬੁੱਧਵਾਰ | buddhvār | Wednesday\nਵੀਰਵਾਰ | vīrvār | Thursday\nਸ਼ੁੱਕਰਵਾਰ | śukkarvār | Friday\nਸ਼ਨੀਵਾਰ | śanīvār | Saturday\nਐਤਵਾਰ | aitvār | Sunday' },
  { id: 'pa-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ | sat srī akāl | hello\nਧੰਨਵਾਦ | dhannvād | thank you\nਹਾਂ | hā̃ | yes\nਨਹੀਂ | nahī̃ | no\nਤੁਸੀਂ ਕਿਵੇਂ ਹੋ? | tusī̃ kivẽ ho? | how are you?' },
  { id: 'pa-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'ਮੈਂ ਪੰਜਾਬੀ ਸਿੱਖ ਰਿਹਾ ਹਾਂ।\nਇਹ ਕਿਤਾਬ ਹੈ।\nਪਾਣੀ ਕਿੱਥੇ ਹੈ?' },
];
