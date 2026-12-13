import type { SpeechState } from '../useSpeech';

/** States honestly whether this device can speak the language, and asks before using an online voice. */
export function AudioStatus({ speech, language }: { speech: SpeechState; language: string }) {
  if (!speech.checked) return <p className="hint">Checking for a {language} voice…</p>;
  if (!speech.voice) {
    return <p className="notice warn" role="status">No {language} text-to-speech voice is installed in this browser, so audio is off. Written readings still work. Installing a {language} voice in your system’s speech settings (or using another browser) may add one.</p>;
  }
  return (
    <div className="audio-status">
      <p className="hint" role="status">Voice: {speech.voice.name} ({speech.voice.localService ? 'on this device' : 'online'}). Synthetic voices can mispronounce; use them as a guide, not a model.</p>
      {speech.needsConsent && (
        <label className="toggle">
          <input type="checkbox" checked={speech.consent} onChange={(e) => speech.setConsent(e.target.checked)} />
          <span>This voice is online: the words it speaks are sent to the browser or system vendor. Allow for this session.</span>
        </label>
      )}
    </div>
  );
}
