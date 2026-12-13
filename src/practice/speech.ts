// Text-to-speech through the browser's own voices. Nothing is sent anywhere by this code; note that some
// browsers use online voices supplied by the operating system or browser vendor (marked "online" in the UI).

const ALIASES: Record<string, string[]> = { he: ['he', 'iw'], fa: ['fa', 'pes'], am: ['am'], vi: ['vi'], th: ['th'], ar: ['ar'], ko: ['ko'], ja: ['ja'] };
const primary = (tag: string) => tag.toLowerCase().replace('_', '-').split('-')[0];

/** Best installed voice for a language, or null. Never falls back to another language. */
export function pickVoice(voices: SpeechSynthesisVoice[], locale: string): SpeechSynthesisVoice | null {
  const want = ALIASES[primary(locale)] ?? [primary(locale)];
  const matches = voices.filter((v) => want.includes(primary(v.lang)));
  if (!matches.length) return null;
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
