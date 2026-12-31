// Optional spoken readings (音読) via the browser's built-in Web Speech
// synthesis — no library, no network asset, nothing to bundle. It adds an
// auditory channel to the drill, and degrades to a silent no-op wherever
// speechSynthesis or a Japanese voice is unavailable rather than erroring.
//
// This module only *speaks*; whether audio is enabled is decided by the
// caller (app.js's audioEnabled(), which reads the SettingsManager
// preference). Keeping the gate out of here mirrors how SimilarityFeatures
// stays free of ProgressManager access — one concern per module.

const AudioPlayer = (() => {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  // The chosen ja voice, resolved lazily: getVoices() is empty on first call
  // in some browsers and only populates after the voiceschanged event, so we
  // re-pick whenever it fires. A null voice is fine — the utterance still
  // carries lang="ja-JP" and the browser picks a default.
  let jaVoice = null;
  function pickVoice() {
    const voices = window.speechSynthesis.getVoices();
    jaVoice =
      voices.find((v) => v.lang === 'ja-JP') ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ja')) ||
      null;
  }
  if (supported) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  // Some engines (a network voice, no audio output) never report an end or an
  // error, which would leave auto-advance waiting forever. No reading takes
  // anywhere near this long to say.
  const MAX_SPEECH_MS = 10000;

  // Speak a string (a reading/word/compound). Cancels anything still playing so
  // rapid question transitions never queue or overlap utterances. `onEnd`, if
  // given, is invoked exactly once when speech finishes (or errors, or can't
  // start) — callers use it to wait for the reading before advancing rather
  // than cutting it off with a fixed timer.
  function speak(text, onEnd) {
    let done = false;
    const finish = () => { if (done) return; done = true; if (onEnd) onEnd(); };
    if (!supported || !text) { finish(); return; }
    if (onEnd) setTimeout(finish, MAX_SPEECH_MS);
    try {
      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = 'ja-JP';
      if (jaVoice) utterance.voice = jaVoice;
      utterance.rate = 0.95;
      utterance.onend = finish;
      utterance.onerror = finish; // cancel() also lands here — the caller guards staleness
      window.speechSynthesis.speak(utterance);
    } catch {
      // Any speech-engine hiccup is non-fatal to the quiz — resolve so an
      // audio-gated auto-advance still proceeds rather than hanging.
      finish();
    }
  }

  // Stop any in-flight utterance. Called when a new question renders so a
  // reveal-triggered reading can't bleed into the next question.
  function stop() {
    if (!supported) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // no-op
    }
  }

  function isSupported() {
    return supported;
  }

  return { speak, stop, isSupported };
})();
