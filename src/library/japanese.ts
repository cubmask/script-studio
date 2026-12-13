import type { LibrarySet } from './types';
import { SRC_AUTHORED, SRC_UNICODE } from './types';

const HIRAGANA = 'あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも やゆよ らりるれろ わをん';
const toKatakana = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
const DAKUTEN = 'がぎぐげご ざじずぜぞ だぢづでど ばびぶべぼ ぱぴぷぺぽ';
const YOON = 'きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ';

export const japaneseLibrary: LibrarySet[] = [
  { id: 'ja-hiragana', title: 'Hiragana gojūon (46)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE, lines: HIRAGANA },
  { id: 'ja-katakana', title: 'Katakana gojūon (46)', category: 'Script inventory', mode: 'character', source: SRC_UNICODE, lines: toKatakana(HIRAGANA) },
  { id: 'ja-hiragana-rows', title: 'Hiragana by row (あ row … わ row)', category: 'Character families', mode: 'word', source: SRC_UNICODE, lines: HIRAGANA.split(' ').join('\n') },
  { id: 'ja-katakana-rows', title: 'Katakana by row', category: 'Character families', mode: 'word', source: SRC_UNICODE, lines: toKatakana(HIRAGANA).split(' ').join('\n') },
  { id: 'ja-dakuten', title: 'Dakuten and handakuten (25)', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE, lines: DAKUTEN.split(' ').join('\n') },
  { id: 'ja-dakuten-kata', title: 'Katakana dakuten and handakuten', category: 'Vowels and diacritics', mode: 'word', source: SRC_UNICODE, lines: toKatakana(DAKUTEN).split(' ').join('\n') },
  { id: 'ja-yoon', title: 'Combined sounds (yōon)', category: 'Combinations', mode: 'word', source: SRC_UNICODE, lines: YOON.split(' ').join('\n') },
  { id: 'ja-yoon-kata', title: 'Katakana combined sounds', category: 'Combinations', mode: 'word', source: SRC_UNICODE, lines: toKatakana(YOON).split(' ').join('\n') },
  { id: 'ja-sokuon', title: 'Small っ / ッ and long vowels', category: 'Combinations', mode: 'word', source: SRC_AUTHORED,
    lines: 'きって | | stamp\nがっこう | | school\nざっし | | magazine\nおかあさん | | mother\nおにいさん | | older brother\nコーヒー | | coffee\nケーキ | | cake\nサッカー | | football' },
  { id: 'ja-kana-confusion', title: 'Kana confusion pairs', category: 'Similar characters', mode: 'word', source: SRC_UNICODE,
    lines: 'シ ツ\nソ ン\nク ケ タ\nウ ワ フ\nコ ユ\nぬ め\nね れ わ\nさ ち\nは ほ\nる ろ\nい り\nき さ\nあ お\nシ ツ ソ ン' },
  { id: 'ja-radicals', title: 'Common radicals and components', category: 'Character families', mode: 'character', source: SRC_AUTHORED,
    lines: '亻 | | person\n氵 | | water\n扌 | | hand\n木 | | tree\n口 | | mouth\n日 | | sun, day\n月 | | moon; flesh\n女 | | woman\n心 | | heart\n艹 | | grass\n言 | | speech\n金 | | metal, gold\n糸 | | thread\n宀 | | roof\n辶 | | movement' },
  { id: 'ja-kanji-basic', title: 'First kanji with on · kun readings', category: 'Script inventory', mode: 'character', source: SRC_AUTHORED,
    lines: '日 | on ニチ・ジツ · kun ひ・か | day, sun\n月 | on ゲツ・ガツ · kun つき | moon, month\n火 | on カ · kun ひ | fire\n水 | on スイ · kun みず | water\n木 | on モク・ボク · kun き | tree\n金 | on キン・コン · kun かね | gold, money\n土 | on ド・ト · kun つち | earth\n山 | on サン · kun やま | mountain\n川 | on セン · kun かわ | river\n人 | on ジン・ニン · kun ひと | person\n口 | on コウ・ク · kun くち | mouth\n本 | on ホン · kun もと | book; origin' },
  { id: 'ja-numbers', title: 'Numbers 1–10 (kanji)', category: 'Numbers', mode: 'word', source: SRC_AUTHORED,
    lines: '一 | いち | one\n二 | に | two\n三 | さん | three\n四 | よん | four (also し)\n五 | ご | five\n六 | ろく | six\n七 | なな | seven (also しち)\n八 | はち | eight\n九 | きゅう | nine (also く)\n十 | じゅう | ten' },
  { id: 'ja-days', title: 'Days of the week', category: 'Days and time', mode: 'word', source: SRC_AUTHORED,
    lines: '月曜日 | げつようび | Monday\n火曜日 | かようび | Tuesday\n水曜日 | すいようび | Wednesday\n木曜日 | もくようび | Thursday\n金曜日 | きんようび | Friday\n土曜日 | どようび | Saturday\n日曜日 | にちようび | Sunday' },
  { id: 'ja-words', title: 'Beginner words', category: 'Beginner vocabulary', mode: 'word', source: SRC_AUTHORED,
    lines: '水 | みず | water\n山 | やま | mountain\n川 | かわ | river\n人 | ひと | person\n日本 | にほん | Japan\n学校 | がっこう | school\n先生 | せんせい | teacher\n猫 | ねこ | cat\n犬 | いぬ | dog\n本 | ほん | book' },
  { id: 'ja-compounds', title: 'Kanji compounds', category: 'Combinations', mode: 'word', source: SRC_AUTHORED,
    lines: '日本語 | にほんご | Japanese language\n学生 | がくせい | student\n先生 | せんせい | teacher\n大学 | だいがく | university\n電車 | でんしゃ | train\n時間 | じかん | time\n今日 | きょう | today\n明日 | あした | tomorrow' },
  { id: 'ja-expressions', title: 'Everyday expressions', category: 'Everyday expressions', mode: 'word', source: SRC_AUTHORED,
    lines: 'こんにちは | | hello\nおはようございます | | good morning\nありがとう | | thank you\nすみません | | excuse me, sorry\nはい | | yes\nいいえ | | no\nさようなら | | goodbye\nいただきます | | (said before eating)' },
  { id: 'ja-sentences', title: 'Beginner sentences', category: 'Beginner sentences', mode: 'text', source: SRC_AUTHORED,
    lines: 'わたしはがくせいです。\nこれはほんです。\n私は日本語を勉強しています。' },
];
