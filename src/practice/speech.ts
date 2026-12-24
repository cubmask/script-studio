// Text-to-speech through the browser's own voices. Nothing is sent anywhere by this code; note that some
// browsers use online voices supplied by the operating system or browser vendor (marked "online" in the UI).

const ALIASES: Record<string, string[]> = { he: ['he', 'iw'], fa: ['fa', 'pes'], am: ['am'], vi: ['vi'], th: ['th'], ar: ['ar'], ko: ['ko'], ja: ['ja'], hi: ['hi'], ur: ['ur'], zh: ['zh', 'cmn'], tl: ['tl', 'fil'], fil: ['fil', 'tl'], id: ['id', 'in'], tw: ['tw', 'ak'], ak: ['ak', 'tw'] };
const norm = (tag: string) => tag.toLowerCase().replace(/_/g, '-');
const primary = (tag: string) => norm(tag).split('-')[0];
/** Punjabi is written in two scripts. A voice tagged pa-PK / pa-Arab / pnb reads Shahmukhi; any other pa voice reads Gurmukhi. */
const isShahmukhiVoice = (lang: string) => primary(lang) === 'pnb' || /^pa-(arab|pk)\b/.test(norm(lang));
/** zh-HK, zh-MO and zh-yue voices speak Cantonese, so they never read Mandarin. */
const isCantoneseVoice = (lang: string) => /^zh-(.*-)?(hk|mo|yue)\b/.test(norm(lang));
const isShahmukhiLocale = (locale: string) => isShahmukhiVoice(locale);

/** Best installed voice for a language, or null. Never falls back to another language or script. */
export function pickVoice(voices: SpeechSynthesisVoice[], locale: string): SpeechSynthesisVoice | null {
  let matches: SpeechSynthesisVoice[];
  if (primary(locale) === 'pa' || primary(locale) === 'pnb') {
    const shahmukhi = isShahmukhiLocale(locale);
    matches = voices.filter((v) => (primary(v.lang) === 'pa' || primary(v.lang) === 'pnb') && isShahmukhiVoice(v.lang) === shahmukhi);
  } else {
    const want = ALIASES[primary(locale)] ?? [primary(locale)];
    matches = voices.filter((v) => want.includes(primary(v.lang)) && !isCantoneseVoice(v.lang));
  }
  if (!matches.length) return null;
  // A regional locale (pt-BR) prefers voices from that region, then any voice of the language.
  if (norm(locale).includes('-')) {
    const regional = matches.filter((v) => norm(v.lang) === norm(locale));
    if (regional.length) matches = regional;
  }
  return matches.find((v) => v.localService) ?? matches[0];
}

/** Voices load asynchronously in Chrome; wait briefly for them. */
export function loadVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (typeof speechSynthesis === 'undefined') return Promise.resolve([]);
  const now = speechSynthesis.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((res) => {
    const done = () => res(speechSynthesis.getVoices());
    speechSynthesis.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, timeoutMs);
  });
}

export function speak(text: string, voice: SpeechSynthesisVoice, rate = 0.85): Promise<void> {
  return new Promise((res) => {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = rate;
    u.onend = () => res(); u.onerror = () => res();
    speechSynthesis.speak(u);
  });
}
export const stopSpeech = () => { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); };
