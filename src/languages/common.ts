import { graphemes, isLetterish } from '../engine/text';
import type { Capability } from './types';

export const nfc = (t: string) => t.normalize('NFC');
export const letterGraphemes = (text: string, locale: string) => graphemes(text, locale).filter(isLetterish);
/** Whitespace / punctuation word split for scripts that use spaces (keeps ZWNJ, marks). */
export const spaceWords = (text: string) => text.split(/[\s\p{P}\p{S}]+/u).filter((w) => /[\p{L}\p{M}\p{N}]/u.test(w));

/**
 * A writing guide authored for Script Studio (public/strokes/guides): stroke order and direction for each letter,
 * drawn over the letter's shape. `what` says what it covers; `draft` marks guides no teacher of the script has checked yet.
 */
export const authoredStrokeOrder = (what: string, draft = true): Capability => ({
  supported: true,
  note: `Writing guide for ${what}, authored for Script Studio: each step shows the next stroke in red, with a dot where the pen starts and an arrow for its direction, over the faint letter.${draft ? ' This is a first draft that a teacher of the script has not checked yet; your teacher\'s order wins where it differs.' : ''} Letters without a guide get no strip.`,
});

export const NO_STROKE_ORDER: Capability = {
  supported: false,
  note: 'No openly licensed, verified stroke-order dataset for this script is bundled, so no stroke sequence is shown (none is inferred from font outlines). Tracing, copying and the handwriting canvas work normally.',
};
export const DEVICE_SPEECH: Capability = {
  supported: true,
  note: 'Audio uses a text-to-speech voice installed on this device or browser. The app checks for a voice in this language before offering playback; many devices have none for some languages, and synthetic voices can mispronounce, so treat audio as a rough guide.',
};
export const FONT_LICENSE = 'OFL-1.1';
