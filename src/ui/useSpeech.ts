import { useCallback, useEffect, useState } from 'react';
import { loadVoices, pickVoice, speak, stopSpeech } from '../practice/speech';

export interface SpeechState {
  checked: boolean;
  voice: SpeechSynthesisVoice | null;
  /** Online voices send the text to the browser or OS vendor; the learner must agree first. */
  needsConsent: boolean;
  consent: boolean;
  setConsent(v: boolean): void;
  canSpeak: boolean;
  say(text: string, rate?: number): Promise<void>;
  stop(): void;
}

export function useSpeech(locale: string): SpeechState {
  const [checked, setChecked] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [consent, setConsent] = useState(false);
  useEffect(() => {
    let live = true;
    setChecked(false);
    void loadVoices().then((vs) => { if (live) { setVoice(pickVoice(vs, locale)); setChecked(true); } });
    return () => { live = false; stopSpeech(); };
  }, [locale]);
  const needsConsent = !!voice && !voice.localService;
  const canSpeak = !!voice && (!needsConsent || consent);
  const say = useCallback(async (text: string, rate?: number) => { if (voice && canSpeak) { stopSpeech(); await speak(text, voice, rate); } }, [voice, canSpeak]);
  return { checked, voice, needsConsent, consent, setConsent, canSpeak, say, stop: stopSpeech };
}
