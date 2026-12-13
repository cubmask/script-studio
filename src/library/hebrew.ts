import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

const NAMES: [string, string][] = [
  ['א', 'alef'], ['ב', 'bet'], ['ג', 'gimel'], ['ד', 'dalet'], ['ה', 'he'], ['ו', 'vav'], ['ז', 'zayin'], ['ח', 'chet'], ['ט', 'tet'],
  ['י', 'yod'], ['כ', 'kaf'], ['ל', 'lamed'], ['מ', 'mem'], ['נ', 'nun'], ['ס', 'samekh'], ['ע', 'ayin'], ['פ', 'pe'], ['צ', 'tsadi'],
  ['ק', 'qof'], ['ר', 'resh'], ['ש', 'shin'], ['ת', 'tav'],
];

export const hebrewLibrary: LibrarySet[] = [
  { id: 'he-alefbet', title: 'Alef-bet (22 letters) with names', category: 'Script inventory', mode: 'character', source: SRC_UNICODE,
    lines: NAMES.map(([c, n]) => `${c} | ${n}`).join('\n') },
  { id: 'he-finals', title: 'Final forms (sofit) beside regular forms', category: 'Character families', mode: 'word', source: SRC_UNICODE,
    lines: 'כ ך | kaf · kaf sofit\nמ ם | mem · mem sofit\nנ ן | nun · nun sofit\nפ ף | pe · pe sofit\nצ ץ | tsadi · tsadi sofit' },
  { id: 'he-dagesh', title: 'Dagesh and shin/sin dots that change the sound', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'בּ ב | b · v\nכּ כ | k · kh\nפּ פ | p · f\nשׁ שׂ | sh · s' },
  { id: 'he-niqqud', title: 'Niqqud vowels on bet', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE,
    lines: 'בַּ | ba | patach\nבָּ | ba | qamats\nבֶּ | be | segol\nבֵּ | be | tsere\nבִּ | bi | chiriq\nבֹּ | bo | cholam\nבּוֹ | bo | cholam male\nבֻּ | bu | qubbuts\nבּוּ | bu | shuruk\nבְּ | be / b | shva' },
  { id: 'he-syllables', title: 'Letter + niqqud syllables', category: 'Combinations', mode: 'word', source: SRC_UNICODE,
    lines: 'מַ מִ מוֹ מוּ מֶ | ma mi mo mu me\nלַ לִ לוֹ לוּ לֶ | la li lo lu le\nשָׁ שִׁ שׁוֹ שׁוּ שֶׁ | sha shi sho shu she\nדַּ דִּ דּוֹ דּוּ דֶּ | da di do du de\nתַּ תִּ תּוֹ תּוּ תֶּ | ta ti to tu te' },
  { id: 'he-similar', title: 'Visually similar letters', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'ב כ\nד ר ך\nה ח ת\nו ז ן\nס ם\nע צ\nג נ' },
  { id: 'he-words', title: 'Beginner words (pointed)', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: 'שָׁלוֹם | shalom | hello, peace\nבַּיִת | bayit | house\nסֵפֶר | sefer | book\nמַיִם | mayim | water\nלֶחֶם | lechem | bread\nיֶלֶד | yeled | boy\nיַלְדָּה | yalda | girl\nשֻׁלְחָן | shulchan | table\nכֶּלֶב | kelev | dog\nחָתוּל | chatul | cat' },
  { id: 'he-numbers', title: 'Numbers 1–10 (counting forms)', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: 'אַחַת | achat | one\nשְׁתַּיִם | shtayim | two\nשָׁלוֹשׁ | shalosh | three\nאַרְבַּע | arba | four\nחָמֵשׁ | chamesh | five\nשֵׁשׁ | shesh | six\nשֶׁבַע | sheva | seven\nשְׁמוֹנֶה | shmone | eight\nתֵּשַׁע | tesha | nine\nעֶשֶׂר | eser | ten' },
  { id: 'he-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: 'יוֹם רִאשׁוֹן | yom rishon | Sunday\nיוֹם שֵׁנִי | yom sheni | Monday\nיוֹם שְׁלִישִׁי | yom shlishi | Tuesday\nיוֹם רְבִיעִי | yom revi\'i | Wednesday\nיוֹם חֲמִישִׁי | yom chamishi | Thursday\nיוֹם שִׁשִּׁי | yom shishi | Friday\nשַׁבָּת | shabat | Saturday' },
  { id: 'he-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'שָׁלוֹם | shalom | hello, goodbye\nבֹּקֶר טוֹב | boker tov | good morning\nלַיְלָה טוֹב | layla tov | good night\nתּוֹדָה | toda | thank you\nבְּבַקָּשָׁה | bevakasha | please, you are welcome\nסְלִיחָה | slicha | sorry, excuse me\nכֵּן | ken | yes\nלֹא | lo | no' },
  { id: 'he-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'אֲנִי לוֹמֵד עִבְרִית.\nזֶה סֵפֶר.\nאֵיפֹה הַבַּיִת?' },
];
