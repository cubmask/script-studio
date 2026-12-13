import { graphemes, isLetterish } from '../engine/text';
import type { Capability } from './types';

export const nfc = (t: string) => t.normalize('NFC');
export const letterGraphemes = (text: string, locale: string) => graphemes(text, locale).filter(isLetterish);
/** Whitespace / punctuation word split for scripts that use spaces (keeps ZWNJ, marks). */
export const spaceWords = (text: string) => text.split(/[\s\p{P}\p{S}]+/u).filter((w) => /[\p{L}\p{M}]/u.test(w));

export const NO_STROKE_ORDER: Capability = {
  supported: false,
  note: 'No verified stroke-order data is bundled yet, so no stroke sequence is shown. Tracing and copying work normally.',
};
export const NO_TRANSLIT: Capability = {
  supported: false,
  note: 'Automatic transliteration is planned for Release 2. Readings you type after a "|" are printed exactly as supplied.',
};
export const NO_AUDIO: Capability = {
  supported: false,
  note: 'Audio playback is planned for Release 4, with a check for an installed voice before it is offered.',
};
export const FONT_LICENSE = 'OFL-1.1';
