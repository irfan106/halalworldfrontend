// Reads one of our own sentences aloud, with a voice the phone already has.
import { useEffect, useRef, useState } from "react";

const LOCALES = { ja: "ja-JP", ko: "ko-KR" };
// A little slower than normal, so it's clear over a counter.
const RATE = 0.85;
// Some phones never say that they can't speak a language.
const START_WITHIN = 4000;

const canSpeak = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

const languageOf = ({ lang }) => lang.toLowerCase().split(/[-_]/)[0];

// A voice on the phone itself works without internet, so it comes first.
export const findVoice = (voices, lang) => {
  const own = voices.filter((voice) => languageOf(voice) === lang);
  return own.find(({ localService }) => localService) || own[0] || null;
};

// "|" marks where a line may break, and isn't spoken.
export const toSpoken = (phrase) => phrase.replace(/\|/g, "");

// status: "idle", "speaking" or "missing" when the phone has no such voice.
export const useSpeech = (lang) => {
  const [status, setStatus] = useState("idle");
  const current = useRef(null);

  useEffect(() => {
    // Chrome loads its voices after the first time they're asked for.
    if (canSpeak()) window.speechSynthesis.getVoices();
    return () => {
      if (!current.current) return;
      current.current = null;
      window.speechSynthesis.cancel();
    };
  }, []);

  const stop = () => {
    current.current = null;
    setStatus("idle");
    if (canSpeak()) window.speechSynthesis.cancel();
  };

  const speak = (phrase) => {
    if (!canSpeak()) return setStatus("missing");
    const voices = window.speechSynthesis.getVoices();
    const voice = findVoice(voices, lang);
    if (voices.length > 0 && !voice) return setStatus("missing");

    const words = new window.SpeechSynthesisUtterance(toSpoken(phrase));
    words.lang = LOCALES[lang];
    words.rate = RATE;
    if (voice) words.voice = voice;
    const finish = (next) => {
      clearTimeout(timer);
      if (current.current !== words) return;
      current.current = null;
      setStatus(next);
    };
    const timer = setTimeout(() => {
      if (current.current === words) window.speechSynthesis.cancel();
      finish("missing");
    }, START_WITHIN);
    words.onstart = () => clearTimeout(timer);
    words.onend = () => finish("idle");
    // Another sentence took over, or the visitor stopped it: not a failure.
    words.onerror = ({ error }) => finish(error === "canceled" || error === "interrupted" ? "idle" : "missing");
    window.speechSynthesis.cancel();
    current.current = words;
    setStatus("speaking");
    return window.speechSynthesis.speak(words);
  };

  return { status, speak, stop };
};
